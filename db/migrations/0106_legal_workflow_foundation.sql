-- Phase 11 legal lifecycle and provider-neutral electronic-signature foundation.
-- All execution remains synthetic/blocked until counsel, management, provider and production approvals exist.

create table legal_workflow_definitions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  code text not null,
  name text not null,
  status text not null default 'draft' check (status in ('draft','approved_for_synthetic_modeling','active','superseded','retired','rejected')),
  operational_activation_status text not null default 'blocked_not_approved' check (operational_activation_status in ('blocked_not_approved','production_authorized')),
  current_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, code),
  unique (id, organization_id),
  check (operational_activation_status <> 'production_authorized')
);

create table legal_workflow_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_definition_id uuid not null,
  version_number integer not null check (version_number > 0),
  status text not null default 'draft' check (status in ('draft','approved_for_synthetic_modeling','active','superseded','retired','rejected')),
  lifecycle_stages jsonb not null,
  stage_gate_configuration jsonb not null default '{}'::jsonb,
  config_hash text not null check (config_hash ~ '^[0-9a-f]{64}$'),
  immutable boolean not null default false,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (workflow_definition_id, organization_id) references legal_workflow_definitions(id, organization_id),
  unique (organization_id, workflow_definition_id, version_number),
  unique (id, organization_id),
  check (jsonb_typeof(lifecycle_stages) = 'array')
);

alter table legal_workflow_definitions
  add constraint legal_workflow_definitions_current_version_fk
  foreign key (current_version_id, organization_id) references legal_workflow_versions(id, organization_id);

create or replace function prevent_immutable_legal_workflow_version_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if TG_OP = 'DELETE' and OLD.immutable then
    raise exception 'immutable legal workflow version cannot be deleted';
  end if;
  if TG_OP = 'UPDATE' and OLD.immutable and (
    NEW.lifecycle_stages is distinct from OLD.lifecycle_stages or
    NEW.stage_gate_configuration is distinct from OLD.stage_gate_configuration or
    NEW.config_hash is distinct from OLD.config_hash
  ) then
    raise exception 'immutable legal workflow version configuration cannot be changed';
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create trigger legal_workflow_versions_immutable
before update or delete on legal_workflow_versions
for each row execute function prevent_immutable_legal_workflow_version_mutation();

create table legal_document_manifest_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  manifest_version text not null,
  document_identifier text not null,
  slug text not null,
  title text not null,
  template_id uuid,
  template_version_id uuid,
  current_version text not null,
  category text not null,
  document_type text not null,
  lifecycle_stage text not null,
  signing_stage text not null,
  delivery_stage text not null,
  required_status text not null check (required_status in ('mandatory','conditional','optional','informational','internal_only')),
  applicability_rule jsonb not null,
  applicability_confidence text not null,
  signature_requirement text not null check (signature_requirement in ('required','conditional','not_applicable','pending_counsel_review')),
  required_signatories jsonb not null default '[]'::jsonb,
  electronic_signature_eligibility text not null check (electronic_signature_eligibility in ('provisional_eligible_pending_counsel','restricted_pending_counsel','not_applicable_internal_only')),
  dependencies jsonb not null default '[]'::jsonb,
  blocking_exceptions jsonb not null default '[]'::jsonb,
  execution_blocking_effect text not null,
  approval_status jsonb not null,
  source_manifest_hash text not null check (source_manifest_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (template_id, organization_id) references legal_document_templates(id, organization_id),
  foreign key (template_version_id, organization_id) references legal_document_versions(id, organization_id),
  unique (organization_id, document_identifier, manifest_version),
  unique (organization_id, slug, manifest_version),
  unique (id, organization_id),
  check (jsonb_typeof(applicability_rule) = 'object'),
  check (jsonb_typeof(required_signatories) = 'array'),
  check (jsonb_typeof(dependencies) = 'array'),
  check (jsonb_typeof(blocking_exceptions) = 'array'),
  check (jsonb_typeof(approval_status) = 'object')
);

create table legal_document_dependency_rules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  manifest_entry_id uuid not null,
  depends_on_manifest_entry_id uuid,
  external_reference text,
  dependency_type text not null default 'cross_reference',
  required boolean not null default true,
  blocking_effect text not null default 'execution_blocked_until_dependency_complete',
  created_at timestamptz not null default now(),
  foreign key (manifest_entry_id, organization_id) references legal_document_manifest_entries(id, organization_id),
  foreign key (depends_on_manifest_entry_id, organization_id) references legal_document_manifest_entries(id, organization_id),
  unique (organization_id, manifest_entry_id, depends_on_manifest_entry_id, dependency_type),
  unique (id, organization_id),
  check (depends_on_manifest_entry_id is not null or external_reference is not null),
  check (manifest_entry_id is distinct from depends_on_manifest_entry_id)
);

create table legal_workflow_instances (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  contract_instance_id uuid,
  workflow_version_id uuid not null,
  status text not null default 'awaiting_information' check (status in ('draft','awaiting_information','in_progress','blocked','completed','terminated','archived')),
  current_stage text not null default 'application_initial_disclosures',
  transaction_facts jsonb not null,
  transaction_facts_hash text not null check (transaction_facts_hash ~ '^[0-9a-f]{64}$'),
  activation_blocked boolean not null default true,
  blocking_reason text not null default 'legal execution and production activation are not approved',
  synthetic boolean not null default true,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (workflow_version_id, organization_id) references legal_workflow_versions(id, organization_id),
  unique (organization_id, contractor_id, contract_instance_id, workflow_version_id),
  unique (id, organization_id),
  check (jsonb_typeof(transaction_facts) = 'object'),
  check (activation_blocked = true)
);

create table legal_workflow_stage_instances (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  stage_code text not null,
  status text not null default 'not_started' check (status in ('not_started','awaiting_information','in_progress','blocked','complete','skipped_not_applicable')),
  blocking_reasons jsonb not null default '[]'::jsonb,
  entered_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  unique (organization_id, workflow_instance_id, stage_code),
  unique (id, organization_id),
  check (jsonb_typeof(blocking_reasons) = 'array')
);

create table legal_required_document_instances (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  contractor_id uuid not null,
  manifest_entry_id uuid not null,
  requirement_status text not null check (requirement_status in ('required','conditionally_required','optional','informational','internal_only','not_applicable','awaiting_information')),
  applicability_reason text not null,
  not_applicable_reason text,
  state text not null default 'required' check (state in ('not_yet_applicable','not_applicable','required','awaiting_information','draft_generated','awaiting_internal_approval','approved_for_presentation','ready_for_review','delivered_for_review','ready_for_signature','sent_for_signature','viewed','partially_signed','awaiting_countersignature','awaiting_notarization','awaiting_wet_signature','awaiting_provider_verification','fully_executed','executed_copy_delivered','active','expiring','expired','declined','withdrawn','voided','superseded','disputed','archived')),
  execution_blocked boolean not null default true,
  blocking_exceptions jsonb not null default '[]'::jsonb,
  generated_document_id uuid,
  resolution_hash text not null check (resolution_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (manifest_entry_id, organization_id) references legal_document_manifest_entries(id, organization_id),
  foreign key (generated_document_id, organization_id) references contract_generated_documents(id, organization_id),
  unique (organization_id, workflow_instance_id, manifest_entry_id),
  unique (id, organization_id),
  check ((requirement_status = 'not_applicable' and not_applicable_reason is not null) or requirement_status <> 'not_applicable'),
  check (jsonb_typeof(blocking_exceptions) = 'array')
);

create table legal_document_exceptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid,
  required_document_instance_id uuid,
  exception_code text not null,
  severity text not null default 'blocking' check (severity in ('info','warning','blocking','critical')),
  status text not null default 'open' check (status in ('open','acknowledged','resolved','superseded')),
  description text not null,
  resolution_text text,
  blocking boolean not null default true,
  created_by uuid references users(id),
  resolved_by uuid references users(id),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  foreign key (required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id),
  unique (id, organization_id),
  check ((status = 'resolved' and resolved_at is not null) or status <> 'resolved')
);

create table legal_signatories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  legal_entity_id uuid,
  user_id uuid,
  full_name text not null,
  email text,
  signatory_role text not null,
  authority_status text not null default 'pending_verification' check (authority_status in ('pending_verification','verified','rejected','expired')),
  authority_evidence_document_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (authority_evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id),
  check (contractor_id is not null or legal_entity_id is not null or user_id is not null)
);

create table electronic_consent_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  signatory_id uuid,
  consent_type text not null check (consent_type in ('electronic_transactions','electronic_communications','electronic_signatures','privacy_information_collection','screening_authorization')),
  consent_document_version text not null,
  action text not null check (action in ('granted','withdrawn','expired')),
  consent_method text not null,
  intent_confirmed boolean not null default false,
  evidence jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (signatory_id, organization_id) references legal_signatories(id, organization_id),
  unique (id, organization_id)
);

create trigger electronic_consent_records_append_only
before update or delete on electronic_consent_records
for each row execute function prevent_update_delete();

create table signature_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  request_type text not null default 'synthetic_preview' check (request_type in ('synthetic_preview','sandbox','production')),
  status text not null default 'draft' check (status in ('draft','pending_internal_approval','ready_to_send','sent','in_progress','completed','declined','voided','expired','failed','cancelled')),
  nonbinding_synthetic boolean not null default true,
  idempotency_key text not null,
  blocked_reason text not null default 'production execution is not authorized',
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  unique (organization_id, idempotency_key),
  unique (id, organization_id),
  check (request_type <> 'production'),
  check (nonbinding_synthetic = true)
);

create table signature_envelopes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  signature_request_id uuid not null,
  provider text not null default 'unconfigured',
  provider_envelope_id text,
  status text not null default 'draft' check (status in ('draft','created','sent','delivered','partially_signed','completed','declined','voided','expired','failed','cancelled')),
  signing_order_mode text not null default 'parallel' check (signing_order_mode in ('parallel','sequential','conditional')),
  provider_status_payload jsonb not null default '{}'::jsonb,
  completion_certificate_hash text check (completion_certificate_hash is null or completion_certificate_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (signature_request_id, organization_id) references signature_requests(id, organization_id),
  unique (organization_id, provider, provider_envelope_id),
  unique (id, organization_id)
);

create table signature_envelope_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  signature_envelope_id uuid not null,
  required_document_instance_id uuid not null,
  generated_document_id uuid,
  provider_document_id text,
  document_hash text not null check (document_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  foreign key (signature_envelope_id, organization_id) references signature_envelopes(id, organization_id),
  foreign key (required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id),
  foreign key (generated_document_id, organization_id) references contract_generated_documents(id, organization_id),
  unique (organization_id, signature_envelope_id, required_document_instance_id),
  unique (id, organization_id)
);

create table signature_envelope_recipients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  signature_envelope_id uuid not null,
  signatory_id uuid,
  recipient_role text not null,
  full_name text not null,
  email text not null,
  signing_order integer not null default 1 check (signing_order > 0),
  authentication_level text not null default 'standard' check (authentication_level in ('standard','enhanced','high')),
  status text not null default 'created' check (status in ('created','invited','viewed','signed','declined','expired','failed')),
  provider_recipient_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (signature_envelope_id, organization_id) references signature_envelopes(id, organization_id),
  foreign key (signatory_id, organization_id) references legal_signatories(id, organization_id),
  unique (organization_id, signature_envelope_id, recipient_role, email),
  unique (id, organization_id)
);

create table signature_fields (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  signature_envelope_document_id uuid not null,
  signature_envelope_recipient_id uuid not null,
  field_type text not null check (field_type in ('signature','initials','date','printed_name','title','checkbox','optional_election','witness_signature','notary_acknowledgment')),
  page_number integer not null check (page_number > 0),
  x_position numeric(10,4) not null,
  y_position numeric(10,4) not null,
  width numeric(10,4) not null,
  height numeric(10,4) not null,
  required boolean not null default true,
  validation_status text not null default 'pending_render_validation' check (validation_status in ('pending_render_validation','validated','invalid','overlaps_operative_text')),
  created_at timestamptz not null default now(),
  foreign key (signature_envelope_document_id, organization_id) references signature_envelope_documents(id, organization_id),
  foreign key (signature_envelope_recipient_id, organization_id) references signature_envelope_recipients(id, organization_id),
  unique (id, organization_id),
  check (width > 0 and height > 0)
);

create table signature_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  signature_envelope_id uuid,
  signature_envelope_recipient_id uuid,
  provider text not null default 'unconfigured',
  event_type text not null,
  actor_type text not null,
  actor_identifier text,
  provider_event_identifier text,
  payload_hash text not null check (payload_hash ~ '^[0-9a-f]{64}$'),
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (signature_envelope_id, organization_id) references signature_envelopes(id, organization_id),
  foreign key (signature_envelope_recipient_id, organization_id) references signature_envelope_recipients(id, organization_id),
  unique (organization_id, provider, event_type, provider_event_identifier),
  unique (id, organization_id)
);

create trigger signature_events_append_only
before update or delete on signature_events
for each row execute function prevent_update_delete();

create table executed_legal_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  required_document_instance_id uuid not null,
  signature_envelope_document_id uuid,
  execution_method text not null check (execution_method in ('electronic','wet_signature','notarized','government_form','synthetic_simulation')),
  executed_pdf_sha256 text not null check (executed_pdf_sha256 ~ '^[0-9a-f]{64}$'),
  completion_certificate_sha256 text check (completion_certificate_sha256 is null or completion_certificate_sha256 ~ '^[0-9a-f]{64}$'),
  execution_evidence jsonb not null,
  fully_executed_at timestamptz not null,
  nonbinding_synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  foreign key (required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id),
  foreign key (signature_envelope_document_id, organization_id) references signature_envelope_documents(id, organization_id),
  unique (organization_id, required_document_instance_id, executed_pdf_sha256),
  unique (id, organization_id),
  check (nonbinding_synthetic = true)
);

create trigger executed_legal_documents_append_only
before update or delete on executed_legal_documents
for each row execute function prevent_update_delete();

create table legal_document_delivery_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  executed_legal_document_id uuid not null,
  recipient_type text not null,
  recipient_identifier text not null,
  delivery_method text not null,
  status text not null default 'pending' check (status in ('pending','delivered','failed','bounced','cancelled')),
  delivered_at timestamptz,
  evidence jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (executed_legal_document_id, organization_id) references executed_legal_documents(id, organization_id),
  unique (id, organization_id)
);

create table legal_deadlines (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  required_document_instance_id uuid,
  deadline_type text not null,
  due_at timestamptz not null,
  status text not null default 'open' check (status in ('open','met','overdue','waived_not_permitted','cancelled')),
  blocking boolean not null default false,
  evidence jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  foreign key (required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id),
  unique (id, organization_id)
);

create table legal_workflow_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid,
  required_document_instance_id uuid,
  event_type text not null,
  actor_user_id uuid references users(id),
  actor_type text not null,
  event_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references legal_workflow_instances(id, organization_id),
  foreign key (required_document_instance_id, organization_id) references legal_required_document_instances(id, organization_id),
  unique (id, organization_id)
);

create trigger legal_workflow_events_append_only
before update or delete on legal_workflow_events
for each row execute function prevent_update_delete();

create index legal_manifest_entries_org_doc_idx on legal_document_manifest_entries(organization_id,document_identifier);
create index legal_workflow_instances_org_contractor_idx on legal_workflow_instances(organization_id,contractor_id,status);
create index legal_required_document_instances_org_contractor_idx on legal_required_document_instances(organization_id,contractor_id,state);
create index legal_required_document_instances_workflow_idx on legal_required_document_instances(organization_id,workflow_instance_id,requirement_status);
create index signature_envelopes_org_status_idx on signature_envelopes(organization_id,status);
create index legal_deadlines_org_due_idx on legal_deadlines(organization_id,due_at,status);

-- RLS: management/system control authoritative workflow state; contractors read only
-- portal-visible records for their own contractor id and cannot mutate evidence.
do $$
declare table_name text;
begin
  foreach table_name in array array[
    'legal_workflow_definitions','legal_workflow_versions','legal_document_manifest_entries','legal_document_dependency_rules',
    'legal_document_exceptions','legal_signatories','electronic_consent_records','signature_requests','signature_envelopes',
    'signature_envelope_documents','signature_envelope_recipients','signature_fields','signature_events','executed_legal_documents',
    'legal_document_delivery_records','legal_deadlines','legal_workflow_events'
  ] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy legal_management_all on %I using (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id())) with check (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()))', table_name);
  end loop;

  foreach table_name in array array['legal_workflow_instances','legal_workflow_stage_instances','legal_required_document_instances'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy legal_management_all on %I using (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id())) with check (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()))', table_name);
  end loop;
end $$;

create policy legal_instances_contractor_read on legal_workflow_instances
  for select using (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id());
create policy legal_stage_instances_contractor_read on legal_workflow_stage_instances
  for select using (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and exists(select 1 from legal_workflow_instances wi where wi.id = legal_workflow_stage_instances.workflow_instance_id and wi.organization_id = legal_workflow_stage_instances.organization_id and wi.contractor_id = app_current_contractor_id()));
create policy legal_required_documents_contractor_read on legal_required_document_instances
  for select using (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id() and requirement_status <> 'internal_only');

create policy legal_consent_contractor_read on electronic_consent_records
  for select using (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id());
create policy legal_signature_requests_contractor_read on signature_requests
  for select using (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and exists(select 1 from legal_workflow_instances wi where wi.id = signature_requests.workflow_instance_id and wi.organization_id = signature_requests.organization_id and wi.contractor_id = app_current_contractor_id()));
create policy legal_envelopes_contractor_read on signature_envelopes
  for select using (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and exists(select 1 from signature_requests sr join legal_workflow_instances wi on wi.id = sr.workflow_instance_id and wi.organization_id = sr.organization_id where sr.id = signature_envelopes.signature_request_id and wi.contractor_id = app_current_contractor_id()));
create policy legal_executed_documents_contractor_read on executed_legal_documents
  for select using (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and exists(select 1 from legal_workflow_instances wi where wi.id = executed_legal_documents.workflow_instance_id and wi.organization_id = executed_legal_documents.organization_id and wi.contractor_id = app_current_contractor_id()));
