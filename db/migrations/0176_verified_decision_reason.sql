-- Verification is the decisive event that authorizes reliance on custodial evidence.
-- It therefore requires the same explicit decision reason as review and approval.

alter table approval_events
  drop constraint if exists approval_events_verified_decision_reason;
alter table approval_events
  add constraint approval_events_verified_decision_reason
  check (event_type <> 'verified' or nullif(btrim(coalesce(decision_reason, '')), '') is not null) not valid;
-- Intentionally left NOT VALID: append-only historical rows cannot be retroactively repaired;
-- PostgreSQL enforces the constraint for new and updated rows.
