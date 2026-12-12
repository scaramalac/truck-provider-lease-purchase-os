alter table manual_execution_records
  add column if not exists submitted_by_user_id uuid references users(id);

alter table manual_execution_records
  add constraint manual_execution_independent_review
  check (verification_status <> 'verified' or (submitted_by_user_id is not null and reviewer_user_id is not null and reviewer_user_id <> submitted_by_user_id)) not valid;

create index if not exists manual_execution_records_submitted_by_idx on manual_execution_records(organization_id,submitted_by_user_id,created_at);
