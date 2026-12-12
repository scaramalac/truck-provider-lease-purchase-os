-- Purchase payments are append-only financial evidence. Every payment must be
-- traceable to either an external source reference or an explicit idempotency
-- key, and exact retries must not create downstream accounting effects twice.

alter table purchase_payment_events add column if not exists idempotency_key text;

alter table purchase_payment_events disable trigger purchase_payment_events_append_only;

update purchase_payment_events
   set source_reference=null
 where source_reference is not null
   and btrim(source_reference)='';

update purchase_payment_events
   set idempotency_key='legacy-migration-' || id::text
 where idempotency_key is null
   and source_reference is null;

alter table purchase_payment_events enable trigger purchase_payment_events_append_only;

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
  check (source_reference is null or (char_length(source_reference) between 1 and 120));

create unique index if not exists purchase_payment_events_idempotency_key_idx
  on purchase_payment_events (organization_id, purchase_schedule_id, idempotency_key)
  where idempotency_key is not null;

create unique index if not exists purchase_payment_events_source_reference_idx
  on purchase_payment_events (organization_id, purchase_schedule_id, source_reference)
  where source_reference is not null;
