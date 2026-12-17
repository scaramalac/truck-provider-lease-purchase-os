-- Legal generation evidence must be immutable and naturally retry-safe.
-- A locked transaction input is immutable in every column, immutable legal
-- versions cannot regress or have any artifact hash/content mutated, approval
-- and assembly history are append-only, and a package assembly is bound to the
-- transaction input claimed by the generation transaction. Legacy backfill is
-- preflighted and preserves aggregate before/after evidence; production use
-- still requires separate dual-control migration approval.

create table if not exists migration_data_evidence (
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

alter table migration_data_evidence enable row level security;
drop policy if exists migration_data_evidence_system_insert on migration_data_evidence;
create policy migration_data_evidence_system_insert on migration_data_evidence
for insert with check (current_setting('app.actor_type',true)='system');
drop policy if exists migration_data_evidence_system_read on migration_data_evidence;
create policy migration_data_evidence_system_read on migration_data_evidence
for select using (current_setting('app.actor_type',true)='system');

drop trigger if exists migration_data_evidence_append_only on migration_data_evidence;
create trigger migration_data_evidence_append_only before update or delete on migration_data_evidence
for each row execute function prevent_update_delete();

alter table contract_package_assemblies add column if not exists transaction_input_id uuid;

do $$
begin
  if exists (
    select 1
      from contract_package_assemblies
     where manifest->>'package_type'='transaction_specific_synthetic_contract_package'
       and (
         not (manifest ? 'transaction_input_id') or
         manifest->>'transaction_input_id' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
       )
  ) then
    raise exception 'transaction-specific package assemblies require manual transaction-input reconciliation before migration 0140';
  end if;

  if exists (
    select 1
      from (
        select organization_id,contract_instance_id,(manifest->>'transaction_input_id')::uuid transaction_input_id
          from contract_package_assemblies
         where manifest ? 'transaction_input_id'
           and manifest->>'transaction_input_id' ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
      ) legacy
     group by organization_id,contract_instance_id,transaction_input_id
    having count(*)>1
  ) then
    raise exception 'duplicate legacy package assemblies require manual reconciliation before migration 0140';
  end if;
end $$;

create temporary table legal_generation_migration_before on commit drop as
select count(*)::bigint affected_row_count,
       encode(sha256(coalesce(string_agg(id::text || ':' || coalesce(transaction_input_id::text,'null') || ':' || coalesce(manifest_sha256,'null') || ':' || coalesce(package_document_id::text,'null'), ',' order by id), '')::bytea),'hex') before_hash
  from contract_package_assemblies
 where manifest ? 'transaction_input_id'
   and manifest->>'transaction_input_id' ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';

update contract_package_assemblies
   set transaction_input_id=(manifest->>'transaction_input_id')::uuid
 where transaction_input_id is null
   and manifest ? 'transaction_input_id'
   and manifest->>'transaction_input_id' ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';

insert into migration_data_evidence(migration_name,table_name,operation,affected_row_count,before_hash,after_hash,approval_reference)
select '0140_legal_generation_immutability','contract_package_assemblies','backfill_transaction_input_id',before_state.affected_row_count,before_state.before_hash,
       (
         select encode(sha256(coalesce(string_agg(cpa.id::text || ':' || coalesce(cpa.transaction_input_id::text,'null') || ':' || coalesce(cpa.manifest_sha256,'null') || ':' || coalesce(cpa.package_document_id::text,'null'), ',' order by cpa.id), '')::bytea),'hex')
           from contract_package_assemblies cpa
          where cpa.manifest ? 'transaction_input_id'
            and cpa.manifest->>'transaction_input_id' ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
       ),
       'synthetic-automated-migration-not-production-approval'
  from legal_generation_migration_before before_state;

alter table contract_package_assemblies
  drop constraint if exists contract_package_assemblies_transaction_input_fk;
alter table contract_package_assemblies
  add constraint contract_package_assemblies_transaction_input_fk
  foreign key (transaction_input_id, organization_id) references contract_transaction_inputs(id, organization_id);

create unique index if not exists contract_package_assemblies_one_per_transaction_input_idx
  on contract_package_assemblies (organization_id, contract_instance_id, transaction_input_id)
  where transaction_input_id is not null;

drop trigger if exists contract_package_assemblies_append_only on contract_package_assemblies;
create trigger contract_package_assemblies_append_only before update or delete on contract_package_assemblies
for each row execute function prevent_update_delete();

create or replace function prevent_locked_contract_transaction_input_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if TG_OP = 'DELETE' and OLD.locked_at is not null then
    raise exception 'locked transaction input cannot be deleted';
  end if;
  if TG_OP = 'UPDATE' and OLD.locked_at is not null then
    raise exception 'locked transaction input is immutable';
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create or replace function prevent_immutable_legal_version_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if TG_OP = 'DELETE' and OLD.immutable then
    raise exception 'immutable legal document version cannot be deleted';
  end if;
  if TG_OP = 'UPDATE' and OLD.immutable and (
    NEW.immutable is distinct from OLD.immutable or
    NEW.version is distinct from OLD.version or
    NEW.html_content is distinct from OLD.html_content or
    NEW.docx_bytes is distinct from OLD.docx_bytes or
    NEW.pdf_bytes is distinct from OLD.pdf_bytes or
    NEW.source_sections is distinct from OLD.source_sections or
    NEW.html_sha256 is distinct from OLD.html_sha256 or
    NEW.docx_sha256 is distinct from OLD.docx_sha256 or
    NEW.pdf_sha256 is distinct from OLD.pdf_sha256 or
    NEW.source_hash is distinct from OLD.source_hash
  ) then
    raise exception 'immutable legal document version content cannot be changed; create a superseding version';
  end if;
  return coalesce(NEW, OLD);
end;
$$;

drop trigger if exists legal_document_approvals_append_only on legal_document_approvals;
create trigger legal_document_approvals_append_only before update or delete on legal_document_approvals
for each row execute function prevent_update_delete();
