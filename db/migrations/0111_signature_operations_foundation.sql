alter table signature_envelopes
  add column if not exists workflow_instance_id uuid,
  add column if not exists provider_configuration_id uuid,
  add column if not exists send_reconciled_at timestamptz;

alter table signature_envelope_documents
  add column if not exists workflow_instance_id uuid,
  add column if not exists document_object_id uuid;

alter table signature_fields
  add column if not exists coordinate_unit text not null default 'pdf_point',
  add column if not exists coordinate_origin text not null default 'bottom_left',
  add column if not exists page_width numeric(12,4),
  add column if not exists page_height numeric(12,4),
  add column if not exists page_rotation integer not null default 0,
  add column if not exists provider_conversion_version text not null default 'unconverted',
  add constraint signature_fields_coordinate_unit_check check (coordinate_unit in ('pdf_point','pixel')),
  add constraint signature_fields_coordinate_origin_check check (coordinate_origin in ('bottom_left','top_left')),
  add constraint signature_fields_page_rotation_check check (page_rotation in (0,90,180,270));

alter table executed_legal_documents
  add column if not exists executed_document_object_id uuid,
  add column if not exists completion_certificate_document_object_id uuid,
  add column if not exists independent_validation_status text not null default 'pending_validation',
  add constraint executed_legal_documents_validation_status_check check (independent_validation_status in ('pending_validation','validated','mismatch','quarantined'));

create table signature_provider_configurations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  provider text not null check (provider in ('synthetic','boldsign','dropbox_sign','signnow','pandadoc','docusign','adobe_acrobat_sign')),
  environment text not null check (environment in ('synthetic','sandbox')),
  region_base_url text,
  credential_secret_ref text,
  webhook_secret_ref text,
  webhook_endpoint_identifier text,
  status text not null default 'pending_management_review' check (status in ('pending_management_review','approved_for_sandbox','disabled','rejected')),
  sandbox_approved_by uuid references users(id),
  sandbox_approved_at timestamptz,
  configuration jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, provider, environment),
  unique (id, organization_id),
  check ((status = 'approved_for_sandbox' and sandbox_approved_by is not null and sandbox_approved_at is not null) or status <> 'approved_for_sandbox'),
  check (credential_secret_ref is null or credential_secret_ref like 'secret:%'),
  check (webhook_secret_ref is null or webhook_secret_ref like 'secret:%')
);

create table signature_webhook_intake (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  provider text not null,
  provider_event_identifier text,
  signature_envelope_id uuid,
  headers_redacted jsonb not null default '{}'::jsonb,
  raw_body jsonb not null,
  raw_body_sha256 text not null check (raw_body_sha256 ~ '^[0-9a-f]{64}$'),
  verification_status text not null check (verification_status in ('verified','invalid_signature','invalid_timestamp','replay_rejected','malformed','unverified')),
  processing_status text not null default 'pending' check (processing_status in ('pending','processed','duplicate','quarantined','dead_lettered')),
  dead_letter_reason text,
  retry_count integer not null default 0 check (retry_count >= 0),
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (signature_envelope_id, organization_id) references signature_envelopes(id, organization_id),
  unique (organization_id, provider, provider_event_identifier),
  unique (id, organization_id),
  check (jsonb_typeof(raw_body) = 'object')
);

create trigger signature_webhook_intake_append_only before update or delete on signature_webhook_intake
for each row execute function prevent_update_delete();

create table signature_package_intent_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  signature_request_id uuid,
  signatory_id uuid not null,
  document_instance_ids uuid[] not null,
  intent_text_version text not null,
  action text not null check (action in ('affirmed','withdrawn_before_completion','corrected')),
  typed_name_sha256 text not null check (typed_name_sha256 ~ '^[0-9a-f]{64}$'),
  authentication_method text not null,
  evidence jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  foreign key (signature_request_id, organization_id) references signature_requests(id, organization_id),
  foreign key (signatory_id, organization_id) references legal_signatories(id, organization_id),
  unique (id, organization_id),
  check (array_length(document_instance_ids,1) is not null and array_length(document_instance_ids,1) > 0)
);

create trigger signature_package_intent_records_append_only before update or delete on signature_package_intent_records
for each row execute function prevent_update_delete();

create table embedded_signing_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  signature_envelope_id uuid not null,
  signature_envelope_recipient_id uuid not null,
  signatory_id uuid not null,
  authenticated_user_id uuid references users(id),
  contractor_id uuid,
  provider_session_identifier text,
  provider_embedded_url_hash text check (provider_embedded_url_hash is null or provider_embedded_url_hash ~ '^[0-9a-f]{64}$'),
  status text not null default 'created' check (status in ('created','opened','expired','completed','cancelled','revoked')),
  expires_at timestamptz not null,
  generated_at timestamptz not null default now(),
  first_used_at timestamptz,
  cancelled_at timestamptz,
  evidence jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (signature_envelope_id, organization_id) references signature_envelopes(id, organization_id),
  foreign key (signature_envelope_recipient_id, organization_id) references signature_envelope_recipients(id, organization_id),
  foreign key (signatory_id, organization_id) references legal_signatories(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (id, organization_id),
  check (expires_at > generated_at)
);

create table signature_reconciliation_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  signature_envelope_id uuid,
  run_type text not null check (run_type in ('scheduled_polling','webhook_confirmation','manual_review','ambiguity_resolution')),
  status text not null default 'running' check (status in ('running','matched','mismatch','quarantined','provider_error','completed')),
  mismatch_type text,
  provider_payload jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (signature_envelope_id, organization_id) references signature_envelopes(id, organization_id),
  unique (id, organization_id)
);

create table manual_execution_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  required_document_instance_id uuid not null,
  execution_method text not null check (execution_method in ('wet_signature','notarized','government_form')),
  received_document_object_id uuid,
  reviewer_user_id uuid references users(id),
  verification_status text not null default 'pending_review' check (verification_status in ('pending_review','verified','rejected','quarantined')),
  verification_notes text,
  evidence jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  foreign key (required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id),
  foreign key (received_document_object_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id),
  check ((verification_status = 'verified' and reviewer_user_id is not null and verified_at is not null) or verification_status <> 'verified')
);

create table signature_amendment_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  original_required_document_instance_id uuid not null,
  replacement_required_document_instance_id uuid,
  amendment_reason text not null,
  approval_status text not null default 'pending_internal_review' check (approval_status in ('pending_internal_review','approved_for_synthetic_modeling','rejected')),
  effective_date date,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  foreign key (original_required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id),
  foreign key (replacement_required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id),
  unique (id, organization_id)
);

create or replace function enforce_signature_envelope_workflow_consistency()
returns trigger
language plpgsql
set search_path = public
as $$
declare envelope_workflow uuid;
begin
  if TG_TABLE_NAME = 'signature_envelopes' then
    select sr.workflow_instance_id into envelope_workflow from signature_requests sr where sr.id = NEW.signature_request_id and sr.organization_id = NEW.organization_id;
    if envelope_workflow is null then raise exception 'signature request not found for envelope'; end if;
    NEW.workflow_instance_id := envelope_workflow;
  elsif TG_TABLE_NAME = 'signature_envelope_documents' then
    select se.workflow_instance_id into envelope_workflow from signature_envelopes se where se.id = NEW.signature_envelope_id and se.organization_id = NEW.organization_id;
    if envelope_workflow is null then raise exception 'signature envelope workflow is unresolved'; end if;
    NEW.workflow_instance_id := envelope_workflow;
    if not exists(select 1 from legal_required_document_instances rdi where rdi.id = NEW.required_document_instance_id and rdi.organization_id = NEW.organization_id and rdi.workflow_instance_id = envelope_workflow) then
      raise exception 'signature document does not belong to the envelope workflow';
    end if;
  end if;
  return NEW;
end;
$$;

create trigger signature_envelopes_workflow_consistency before insert or update on signature_envelopes
for each row execute function enforce_signature_envelope_workflow_consistency();
create trigger signature_envelope_documents_workflow_consistency before insert or update on signature_envelope_documents
for each row execute function enforce_signature_envelope_workflow_consistency();

do $$
declare table_name text;
begin
  foreach table_name in array array['signature_provider_configurations','signature_webhook_intake','signature_package_intent_records','embedded_signing_sessions','signature_reconciliation_runs','manual_execution_records','signature_amendment_records'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy signature_operations_management_all on %I using (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id())) with check (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()))', table_name);
  end loop;
end $$;

create policy embedded_sessions_contractor_read on embedded_signing_sessions
  for select using (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id());
create policy signature_intent_contractor_read on signature_package_intent_records
  for select using (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and exists(select 1 from legal_workflow_instances wi where wi.id = signature_package_intent_records.workflow_instance_id and wi.organization_id = signature_package_intent_records.organization_id and wi.contractor_id = app_current_contractor_id()));

create index signature_webhook_intake_processing_idx on signature_webhook_intake(organization_id,processing_status,received_at);
create index embedded_signing_sessions_expiry_idx on embedded_signing_sessions(organization_id,status,expires_at);
create index signature_reconciliation_runs_envelope_idx on signature_reconciliation_runs(organization_id,signature_envelope_id,started_at);
