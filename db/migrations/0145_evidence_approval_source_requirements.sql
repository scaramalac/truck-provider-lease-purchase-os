-- Evidence and approval mutations require an explicit retry/source lineage mechanism.

alter table evidence_references
  drop constraint if exists evidence_references_idempotency_or_source;
alter table evidence_references
  add constraint evidence_references_idempotency_or_source
  check (idempotency_key is not null or nullif(btrim(coalesce(external_reference, '')), '') is not null);

alter table approval_events
  drop constraint if exists approval_events_idempotency_or_source;
alter table approval_events
  add constraint approval_events_idempotency_or_source
  check (idempotency_key is not null or nullif(btrim(coalesce(source_reference, '')), '') is not null);
