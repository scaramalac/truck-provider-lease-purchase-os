-- Uploaded document records are consequential legal evidence. Browser-hidden
-- request keys are never trusted by themselves: the database enforces one
-- document row per organization-scoped key and the application compares the
-- original payload before treating a retry as an exact duplicate.

alter table document_objects add column if not exists idempotency_key text;

alter table document_objects
  drop constraint if exists document_objects_idempotency_key_format;
alter table document_objects
  add constraint document_objects_idempotency_key_format
  check (idempotency_key is null or idempotency_key ~ '^[A-Za-z0-9_-]{16,128}$');

create unique index if not exists document_objects_idempotency_key_idx
  on document_objects (organization_id, idempotency_key)
  where idempotency_key is not null;
