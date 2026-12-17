-- Purchase payments are append-only financial evidence. Every payment must be
-- traceable to either an external source reference or an explicit idempotency
-- key, and exact retries must not create downstream accounting effects twice.
-- This migration preserves before/after hashes for the narrow normalization it
-- performs. Production execution still requires separate dual-control approval;
-- the stored approval reference explicitly is not such an approval.

alter table purchase_payment_events add column if not exists idempotency_key text;

create table if not exists financial_migration_evidence (
  id uuid primary key default gen_random_uuid(),
  migration_name text not null,
  table_name text not null,
  operation text not null,
  affected_row_count bigint not null,
  before_hash text,
  after_hash text,
  approval_reference text not null,
  created_at timestamptz not null default now()
);

alter table financial_migration_evidence enable row level security;
drop policy if exists financial_migration_evidence_system_insert on financial_migration_evidence;
create policy financial_migration_evidence_system_insert on financial_migration_evidence
for insert with check (current_setting('app.actor_type',true)='system');
drop policy if exists financial_migration_evidence_system_read on financial_migration_evidence;
create policy financial_migration_evidence_system_read on financial_migration_evidence
for select using (current_setting('app.actor_type',true)='system');

drop trigger if exists financial_migration_evidence_append_only on financial_migration_evidence;
create trigger financial_migration_evidence_append_only before update or delete on financial_migration_evidence
for each row execute function prevent_update_delete();

-- Fail before mutating financial evidence if canonicalizing whitespace would
-- merge operational references or if control characters need manual accounting
-- reconciliation. Production operators must reconcile these rows deliberately.
do $$
begin
  if exists (
    select 1
      from (
        select organization_id,purchase_schedule_id,regexp_replace(source_reference,'^[[:space:]]+|[[:space:]]+$','','g') normalized_reference
          from purchase_payment_events
         where source_reference is not null
           and regexp_replace(source_reference,'^[[:space:]]+|[[:space:]]+$','','g')<>''
      ) normalized
     group by organization_id,purchase_schedule_id,normalized_reference
    having count(*)>1
  ) then
    raise exception 'purchase payment source references require manual duplicate reconciliation before migration 0139';
  end if;

  if exists (
    select 1 from purchase_payment_events
     where source_reference is not null
       and source_reference ~ '[[:cntrl:]]'
  ) then
    raise exception 'purchase payment source references contain control characters requiring manual reconciliation before migration 0139';
  end if;
end $$;

create temporary table purchase_payment_idempotency_migration_rows as
select id,
       source_reference,
       idempotency_key
  from purchase_payment_events
 where (source_reference is not null and (regexp_replace(source_reference,'^[[:space:]]+|[[:space:]]+$','','g')='' or source_reference<>regexp_replace(source_reference,'^[[:space:]]+|[[:space:]]+$','','g')))
    or (idempotency_key is null and source_reference is null);

insert into financial_migration_evidence(migration_name,table_name,operation,affected_row_count,before_hash,approval_reference)
select '0139_purchase_payment_idempotency',
       'purchase_payment_events',
       'canonicalize_source_reference_and_backfill_idempotency:before',
       count(*),
       encode(digest(coalesce(string_agg(md5(id::text || '|' || coalesce(source_reference,'<null>') || '|' || coalesce(idempotency_key,'<null>')),' ' order by id),''),'sha256'),'hex'),
       'synthetic-automated-migration-not-production-approval'
  from purchase_payment_idempotency_migration_rows;

alter table purchase_payment_events disable trigger purchase_payment_events_append_only;

update purchase_payment_events
   set source_reference=null
 where id in (select id from purchase_payment_idempotency_migration_rows)
   and source_reference is not null
   and regexp_replace(source_reference,'^[[:space:]]+|[[:space:]]+$','','g')='';

update purchase_payment_events
   set source_reference=regexp_replace(source_reference,'^[[:space:]]+|[[:space:]]+$','','g')
 where id in (select id from purchase_payment_idempotency_migration_rows)
   and source_reference is not null
   and regexp_replace(source_reference,'^[[:space:]]+|[[:space:]]+$','','g')<>'';

update purchase_payment_events
   set idempotency_key='legacy-migration-' || id::text
 where id in (select id from purchase_payment_idempotency_migration_rows)
   and idempotency_key is null
   and source_reference is null;

alter table purchase_payment_events enable trigger purchase_payment_events_append_only;

insert into financial_migration_evidence(migration_name,table_name,operation,affected_row_count,after_hash,approval_reference)
select '0139_purchase_payment_idempotency',
       'purchase_payment_events',
       'canonicalize_source_reference_and_backfill_idempotency:after',
       count(*),
       encode(digest(coalesce(string_agg(md5(ppe.id::text || '|' || coalesce(ppe.source_reference,'<null>') || '|' || coalesce(ppe.idempotency_key,'<null>')),' ' order by ppe.id),''),'sha256'),'hex'),
       'synthetic-automated-migration-not-production-approval'
  from purchase_payment_idempotency_migration_rows affected
  join purchase_payment_events ppe on ppe.id=affected.id;

drop table purchase_payment_idempotency_migration_rows;

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_idempotency_or_source;

alter table purchase_payment_events
  add constraint purchase_payment_events_idempotency_or_source
  check (idempotency_key is not null or nullif(btrim(source_reference),'') is not null);

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_idempotency_key_format;

alter table purchase_payment_events
  add constraint purchase_payment_events_idempotency_key_format
  check (idempotency_key is null or (char_length(idempotency_key) between 16 and 128 and idempotency_key ~ '^[A-Za-z0-9_-]+$'));

alter table purchase_payment_events
  drop constraint if exists purchase_payment_events_source_reference_format;

alter table purchase_payment_events
  add constraint purchase_payment_events_source_reference_format
  check (source_reference is null or (char_length(source_reference) between 1 and 120 and source_reference !~ '^[[:space:]]|[[:space:]]$' and source_reference !~ '[[:cntrl:]]'));

create unique index if not exists purchase_payment_events_idempotency_key_idx
  on purchase_payment_events (organization_id, purchase_schedule_id, idempotency_key)
  where idempotency_key is not null;

create unique index if not exists purchase_payment_events_source_reference_idx
  on purchase_payment_events (organization_id, purchase_schedule_id, source_reference)
  where source_reference is not null;
