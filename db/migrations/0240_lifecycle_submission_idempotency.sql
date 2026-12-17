alter table contractor_applications
  add column if not exists submission_key text,
  add column if not exists submission_hash text;

alter table contractor_applications
  drop constraint if exists contractor_applications_submission_key_format;
alter table contractor_applications
  add constraint contractor_applications_submission_key_format
  check (submission_key is null or submission_key ~ '^[A-Za-z0-9_-]{16,128}$');

alter table contractor_applications
  drop constraint if exists contractor_applications_submission_hash_format;
alter table contractor_applications
  add constraint contractor_applications_submission_hash_format
  check (submission_hash is null or submission_hash ~ '^[0-9a-f]{64}$');

create unique index if not exists contractor_applications_submission_key_idx
  on contractor_applications (organization_id, submission_key)
  where submission_key is not null;

alter table title_transfer_events
  add column if not exists request_key text,
  add column if not exists payload_hash text;

alter table title_transfer_events
  drop constraint if exists title_transfer_events_request_key_format;
alter table title_transfer_events
  add constraint title_transfer_events_request_key_format
  check (request_key is null or request_key ~ '^[A-Za-z0-9_-]{16,128}$');

alter table title_transfer_events
  drop constraint if exists title_transfer_events_payload_hash_format;
alter table title_transfer_events
  add constraint title_transfer_events_payload_hash_format
  check (payload_hash is null or payload_hash ~ '^[0-9a-f]{64}$');

create unique index if not exists title_transfer_events_request_key_idx
  on title_transfer_events (organization_id, request_key)
  where request_key is not null;
