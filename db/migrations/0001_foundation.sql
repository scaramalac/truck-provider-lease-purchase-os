-- Phase 2 foundation migration: tenant identity, auth, RBAC, configuration,
-- private documents, audit, workflow, launch gates, integration, equipment,
-- double-entry ledger, settlement, escrow, and purchase foundation.
-- Applies to PostgreSQL 14+.

create extension if not exists pgcrypto;
create extension if not exists citext;
create extension if not exists btree_gist;

-- ---------- utility functions ----------
create or replace function app_current_organization_id()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('app.organization_id', true), '')::uuid
$$;

create or replace function app_current_contractor_id()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('app.contractor_id', true), '')::uuid
$$;

create or replace function app_actor_type()
returns text
language sql
stable
as $$
  select coalesce(nullif(current_setting('app.actor_type', true), ''), 'anonymous')
$$;

create or replace function prevent_update_delete()
returns trigger
language plpgsql
as $$
begin
  raise exception '% rows are append-only/immutable and cannot be %', TG_TABLE_NAME, TG_OP;
end;
$$;

-- ---------- organizations, users, memberships ----------
create table organizations (
  id uuid primary key default gen_random_uuid(),
  legal_name text not null,
  organization_type text not null default 'operating_company',
  status text not null default 'active' check (status in ('active','suspended','archived')),
  us_region text not null default 'us',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table legal_entities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_name text not null,
  entity_type text not null,
  ownership_notes text,
  independence_evidence_status text not null default 'unverified' check (independence_evidence_status in ('unverified','pending_review','verified','rejected')),
  status text not null default 'active' check (status in ('active','inactive')),
  created_at timestamptz not null default now(),
  unique (organization_id, legal_name),
  unique (id, organization_id)
);

create table users (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  full_name text not null,
  password_hash text,
  status text not null default 'invited' check (status in ('invited','active','suspended','disabled')),
  mfa_required boolean not null default false,
  mfa_enabled boolean not null default false,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  user_id uuid not null references users(id),
  membership_status text not null default 'active' check (membership_status in ('invited','active','suspended','removed')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id),
  unique (id, organization_id)
);

-- ---------- RBAC ----------
create table roles (
  code text primary key,
  name text not null,
  description text,
  is_system boolean not null default true
);

create table permissions (
  code text primary key,
  description text not null
);

create table role_permissions (
  role_code text not null references roles(code),
  permission_code text not null references permissions(code),
  primary key (role_code, permission_code)
);

create table user_roles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  user_id uuid not null references users(id),
  role_code text not null references roles(code),
  scope_type text not null default 'organization' check (scope_type in ('organization','contractor','equipment','legal_entity')),
  scope_id uuid,
  granted_by uuid references users(id),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (organization_id, user_id, role_code, scope_type, scope_id),
  unique (id, organization_id)
);

-- ---------- authentication lifecycle ----------
create table auth_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  session_token_hash text not null unique,
  mfa_verified boolean not null default false,
  ip_address inet,
  user_agent text,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);

create table auth_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  email citext not null,
  role_code text not null references roles(code),
  token_hash text not null unique,
  invited_by uuid references users(id),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, organization_id)
);

create table password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table mfa_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id),
  secret_ciphertext text not null,
  confirmed_at timestamptz,
  disabled_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- contractors and portal identity ----------
create table contractors (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_name text not null,
  doing_business_as text,
  email citext,
  phone text,
  status text not null default 'prospect' check (status in ('prospect','onboarding','active','suspended','terminated')),
  onboarding_started_at timestamptz,
  activated_at timestamptz,
  terminated_at timestamptz,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, legal_name),
  unique (id, organization_id)
);

create table contractor_users (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  user_id uuid not null references users(id),
  portal_status text not null default 'invited' check (portal_status in ('invited','active','suspended','removed')),
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (organization_id, contractor_id, user_id),
  unique (id, organization_id)
);

-- ---------- immutable business configuration ----------
create table business_config_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  version text not null,
  effective_from date not null,
  effective_to date,
  status text not null default 'draft' check (status in ('draft','pending_management_approval','approved_for_modeling','active','superseded','inactive')),
  terms jsonb not null,
  config_hash text not null,
  management_approved_by uuid references users(id),
  management_approved_at timestamptz,
  legal_approval_reference text,
  legal_approved_at timestamptz,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  superseded_at timestamptz,
  check (effective_to is null or effective_to > effective_from),
  unique (organization_id, version),
  unique (id, organization_id)
);

create table program_options (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  config_version_id uuid not null,
  code text not null check (code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE')),
  label text not null,
  contractor_percent numeric(7,4) not null,
  gross_pool_percent numeric(7,4) not null,
  weekly_trailer_rent_cents integer not null check (weekly_trailer_rent_cents >= 0),
  ordinary_trailer_tires_included boolean not null,
  tractor_tires_included boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (config_version_id, organization_id) references business_config_versions(id, organization_id),
  unique (organization_id, config_version_id, code),
  check (tractor_tires_included = false),
  check (contractor_percent + gross_pool_percent = 100)
);

create unique index one_active_config_per_organization
  on business_config_versions(organization_id)
  where status = 'active';

create or replace function prevent_config_overlap()
returns trigger
language plpgsql
as $$
begin
  if NEW.status in ('approved_for_modeling','active') and exists (
    select 1 from business_config_versions existing
    where existing.organization_id = NEW.organization_id
      and existing.id <> NEW.id
      and existing.status in ('approved_for_modeling','active')
      and daterange(existing.effective_from, coalesce(existing.effective_to, date '9999-12-31'), '[)') &&
          daterange(NEW.effective_from, coalesce(NEW.effective_to, date '9999-12-31'), '[)')
  ) then
    raise exception 'overlapping approved/active business configuration period';
  end if;
  return NEW;
end;
$$;

create trigger prevent_config_overlap_trigger
before insert or update on business_config_versions
for each row execute function prevent_config_overlap();

create or replace function prevent_config_term_mutation()
returns trigger
language plpgsql
as $$
begin
  if OLD.created_at is not null and (
    NEW.version is distinct from OLD.version or
    NEW.effective_from is distinct from OLD.effective_from or
    NEW.effective_to is distinct from OLD.effective_to or
    NEW.terms is distinct from OLD.terms or
    NEW.config_hash is distinct from OLD.config_hash
  ) then
    raise exception 'business configuration terms are immutable; create a superseding version';
  end if;
  return NEW;
end;
$$;

create trigger prevent_config_term_mutation_trigger
before update on business_config_versions
for each row execute function prevent_config_term_mutation();

-- ---------- contract foundation ----------
create table contract_instances (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  config_version_id uuid not null,
  contract_package_version text not null,
  transaction_type text not null default 'counsel_unresolved',
  status text not null default 'draft' check (status in ('draft','pending_counsel','approved_for_execution','executed','terminated','void')),
  input_hash text,
  rendered_hash text,
  executable boolean not null default false,
  synthetic boolean not null default true,
  counsel_approval_reference text,
  executed_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (config_version_id, organization_id) references business_config_versions(id, organization_id),
  unique (id, organization_id)
);

create or replace function enforce_contract_execution_gate()
returns trigger
language plpgsql
as $$
begin
  if NEW.status = 'executed' and NEW.synthetic = false then
    if NEW.counsel_approval_reference is null or NEW.executable = false then
      raise exception 'production contract execution blocked without counsel approval and executable package';
    end if;
    if not exists (
      select 1 from launch_gate_approvals lga
      join launch_gates lg on lg.id = lga.launch_gate_id and lg.organization_id = lga.organization_id
      where lg.organization_id = NEW.organization_id
        and lg.code = 'contract_execution'
        and lga.status = 'approved'
        and (lga.expires_at is null or lga.expires_at > now())
    ) then
      raise exception 'production contract execution blocked by launch gate';
    end if;
  end if;
  return NEW;
end;
$$;

-- ---------- equipment ----------
create table equipment_units (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  unit_type text not null check (unit_type in ('tractor','trailer')),
  unit_number text not null,
  vin text,
  model_year integer check (model_year between 1980 and 2100),
  make text,
  model text,
  status text not null default 'available' check (status in ('available','assigned','maintenance','inactive','disposed')),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, unit_number),
  unique (organization_id, vin),
  unique (id, organization_id)
);

create table equipment_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  equipment_unit_id uuid not null,
  contractor_id uuid,
  status text not null default 'active' check (status in ('pending','active','ended','cancelled')),
  assigned_at timestamptz not null default now(),
  ended_at timestamptz,
  substitution_of_id uuid,
  assignment_reason text,
  created_at timestamptz not null default now(),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (substitution_of_id, organization_id) references equipment_assignments(id, organization_id),
  unique (id, organization_id),
  check (ended_at is null or ended_at >= assigned_at)
);

create index equipment_assignments_equipment_dates on equipment_assignments(equipment_unit_id, assigned_at, ended_at);

create or replace function prevent_equipment_assignment_overlap()
returns trigger
language plpgsql
as $$
begin
  if NEW.status in ('pending','active') and exists (
    select 1 from equipment_assignments existing
    where existing.organization_id = NEW.organization_id
      and existing.equipment_unit_id = NEW.equipment_unit_id
      and existing.id <> coalesce(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
      and existing.status in ('pending','active')
      and tstzrange(existing.assigned_at, coalesce(existing.ended_at, timestamptz '9999-12-31'), '[)') &&
          tstzrange(NEW.assigned_at, coalesce(NEW.ended_at, timestamptz '9999-12-31'), '[)')
  ) then
    raise exception 'conflicting active equipment assignment';
  end if;
  return NEW;
end;
$$;

create trigger prevent_equipment_assignment_overlap_trigger
before insert or update on equipment_assignments
for each row execute function prevent_equipment_assignment_overlap();

-- ---------- private document metadata ----------
create table document_objects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  contract_instance_id uuid,
  owner_type text not null,
  owner_id uuid,
  storage_key text not null,
  original_filename text not null,
  content_type text not null,
  size_bytes bigint not null check (size_bytes >= 0 and size_bytes <= 52428800),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  classification text not null default 'restricted' check (classification in ('public','internal','confidential','restricted','legal_hold')),
  retention_class text not null default 'business_record',
  legal_hold boolean not null default false,
  immutable_executed boolean not null default false,
  version integer not null default 1 check (version > 0),
  uploaded_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  unique (organization_id, storage_key),
  unique (id, organization_id)
);

create or replace function prevent_protected_document_mutation()
returns trigger
language plpgsql
as $$
begin
  if TG_OP = 'DELETE' and (OLD.immutable_executed or OLD.legal_hold) then
    raise exception 'protected document cannot be deleted while immutable or under legal hold';
  end if;
  if TG_OP = 'UPDATE' and (OLD.immutable_executed or OLD.legal_hold) and (
    NEW.storage_key is distinct from OLD.storage_key or
    NEW.sha256 is distinct from OLD.sha256 or
    NEW.size_bytes is distinct from OLD.size_bytes or
    NEW.content_type is distinct from OLD.content_type
  ) then
    raise exception 'protected document content metadata cannot be overwritten';
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create trigger prevent_protected_document_mutation_trigger
before update or delete on document_objects
for each row execute function prevent_protected_document_mutation();

create table document_download_tokens (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  document_object_id uuid not null,
  token_hash text not null unique,
  issued_to_user_id uuid references users(id),
  expires_at timestamptz not null,
  used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (document_object_id, organization_id) references document_objects(id, organization_id)
);

-- ---------- launch gates ----------
create table launch_gates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  code text not null,
  name text not null,
  status text not null default 'blocked_not_started' check (status in ('blocked_not_started','in_progress','evidence_submitted','approved','approved_with_conditions','rejected','expired_requires_reapproval','not_applicable_documented')),
  required boolean not null default true,
  evidence_requirements text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, code),
  unique (id, organization_id)
);

create table launch_gate_approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  launch_gate_id uuid not null,
  approver_user_id uuid references users(id),
  approver_role text not null,
  status text not null check (status in ('approved','approved_with_conditions','rejected')),
  evidence_document_id uuid,
  artifact_hash text,
  conditions text,
  approved_at timestamptz not null default now(),
  expires_at timestamptz,
  foreign key (launch_gate_id, organization_id) references launch_gates(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id)
);

create trigger enforce_contract_execution_gate_trigger
before insert or update on contract_instances
for each row execute function enforce_contract_execution_gate();

-- ---------- workflow foundation ----------
create table workflow_definitions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  code text not null,
  name text not null,
  module text not null,
  active boolean not null default true,
  definition jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (organization_id, code),
  unique (id, organization_id)
);

create table workflow_instances (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_definition_id uuid not null,
  owner_user_id uuid references users(id),
  contractor_id uuid,
  status text not null default 'open' check (status in ('open','in_progress','blocked','completed','cancelled')),
  deadline_at timestamptz,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  foreign key (workflow_definition_id, organization_id) references workflow_definitions(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (id, organization_id)
);

create table workflow_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  workflow_instance_id uuid not null,
  actor_user_id uuid references users(id),
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references workflow_instances(id, organization_id)
);

create trigger workflow_events_append_only before update or delete on workflow_events
for each row execute function prevent_update_delete();

-- ---------- integration foundation ----------
create table integration_connections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  provider text not null,
  environment text not null default 'development',
  status text not null default 'disabled' check (status in ('disabled','configured','failed','active')),
  credentials_reference text,
  capabilities jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, provider, environment),
  unique (id, organization_id),
  check (credentials_reference is null or credentials_reference !~* '(password|secret|token)\s*[:=]')
);

create table integration_import_batches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  integration_connection_id uuid,
  provider text not null,
  environment text not null,
  source_type text not null check (source_type in ('csv','api','manual')),
  batch_reference text not null,
  file_sha256 text,
  status text not null default 'received' check (status in ('received','validated','needs_review','approved','imported','rejected','failed')),
  row_count integer not null default 0 check (row_count >= 0),
  control_totals jsonb not null default '{}'::jsonb,
  validation_errors jsonb not null default '[]'::jsonb,
  approved_by uuid references users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (integration_connection_id, organization_id) references integration_connections(id, organization_id),
  unique (organization_id, provider, environment, batch_reference),
  unique (id, organization_id)
);

create table integration_import_rows (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  batch_id uuid not null,
  provider text not null,
  environment text not null,
  entity_type text not null,
  external_record_id text not null,
  revision_identifier text not null default 'original',
  correction_of_row_id uuid,
  voided boolean not null default false,
  raw_payload jsonb not null,
  payload_hash text not null,
  validation_status text not null default 'pending' check (validation_status in ('pending','imported_linked','imported_needs_review','rejected_validation','duplicate_detected','correction_candidate','unmapped_entity','failed_provider_payload')),
  validation_errors jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (batch_id, organization_id) references integration_import_batches(id, organization_id),
  foreign key (correction_of_row_id, organization_id) references integration_import_rows(id, organization_id),
  unique (organization_id, provider, environment, entity_type, external_record_id, revision_identifier),
  unique (id, organization_id)
);

-- ---------- accounting foundation ----------
create table chart_of_accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_entity_id uuid not null,
  code text not null,
  name text not null,
  account_type text not null check (account_type in ('asset','liability','equity','revenue','expense','clearing','control')),
  normal_balance text not null check (normal_balance in ('debit','credit')),
  status text not null default 'active' check (status in ('active','inactive')),
  created_at timestamptz not null default now(),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  unique (organization_id, legal_entity_id, code),
  unique (id, organization_id)
);

create table ledger_accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  chart_account_id uuid not null,
  legal_entity_id uuid not null,
  name text not null,
  status text not null default 'active' check (status in ('active','inactive')),
  external_gl_reference text,
  created_at timestamptz not null default now(),
  foreign key (chart_account_id, organization_id) references chart_of_accounts(id, organization_id),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  unique (organization_id, legal_entity_id, name),
  unique (id, organization_id)
);

create table accounting_periods (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_entity_id uuid not null,
  period_start date not null,
  period_end date not null,
  status text not null default 'open' check (status in ('open','closing','closed')),
  closed_at timestamptz,
  closed_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  unique (organization_id, legal_entity_id, period_start, period_end),
  unique (id, organization_id),
  check (period_end >= period_start)
);

create table posting_batches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_entity_id uuid not null,
  source_type text not null,
  source_reference text,
  status text not null default 'draft' check (status in ('draft','prepared','approved','posted','rejected')),
  prepared_by uuid references users(id),
  approved_by uuid references users(id),
  posted_at timestamptz,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  unique (organization_id, legal_entity_id, source_type, source_reference),
  unique (id, organization_id),
  check (approved_by is null or approved_by is distinct from prepared_by)
);

create table journal_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_entity_id uuid not null,
  posting_batch_id uuid not null,
  accounting_period_id uuid not null,
  entry_date date not null,
  status text not null default 'draft' check (status in ('draft','posted','reversed')),
  memo text not null,
  reversal_of_id uuid,
  posted_at timestamptz,
  posted_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (posting_batch_id, organization_id) references posting_batches(id, organization_id),
  foreign key (accounting_period_id, organization_id) references accounting_periods(id, organization_id),
  foreign key (reversal_of_id, organization_id) references journal_entries(id, organization_id),
  unique (id, organization_id)
);

create table journal_lines (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  journal_entry_id uuid not null,
  ledger_account_id uuid not null,
  contractor_id uuid,
  debit_cents bigint not null default 0 check (debit_cents >= 0),
  credit_cents bigint not null default 0 check (credit_cents >= 0),
  memo text,
  created_at timestamptz not null default now(),
  foreign key (journal_entry_id, organization_id) references journal_entries(id, organization_id),
  foreign key (ledger_account_id, organization_id) references ledger_accounts(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (id, organization_id),
  check ((debit_cents > 0) <> (credit_cents > 0))
);

create table ledger_transaction_references (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  provider text not null,
  entity_type text not null,
  external_record_id text not null,
  revision_identifier text not null default 'original',
  journal_entry_id uuid,
  created_at timestamptz not null default now(),
  foreign key (journal_entry_id, organization_id) references journal_entries(id, organization_id),
  unique (organization_id, provider, entity_type, external_record_id, revision_identifier)
);

create table reconciliation_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_entity_id uuid not null,
  reconciliation_type text not null,
  period_start date not null,
  period_end date not null,
  source_control_total_cents bigint,
  ledger_control_total_cents bigint,
  variance_cents bigint generated always as (coalesce(ledger_control_total_cents,0) - coalesce(source_control_total_cents,0)) stored,
  status text not null default 'open' check (status in ('open','matched','exception','approved_exception')),
  evidence_document_id uuid,
  approved_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id),
  check (period_end >= period_start)
);

create or replace function enforce_journal_period_open()
returns trigger
language plpgsql
as $$
declare period_status text;
begin
  select status into period_status from accounting_periods where id = NEW.accounting_period_id and organization_id = NEW.organization_id;
  if period_status is null then
    raise exception 'accounting period not found for organization';
  end if;
  if period_status = 'closed' and NEW.status = 'posted' then
    raise exception 'cannot post journal entry into closed accounting period without approved correction workflow';
  end if;
  return NEW;
end;
$$;

create trigger enforce_journal_period_open_trigger
before insert or update on journal_entries
for each row execute function enforce_journal_period_open();

create or replace function enforce_journal_balance()
returns trigger
language plpgsql
as $$
declare
  target_entry uuid;
  target_org uuid;
  debit_total bigint;
  credit_total bigint;
  entry_status text;
begin
  target_entry := coalesce(NEW.journal_entry_id, OLD.journal_entry_id);
  target_org := coalesce(NEW.organization_id, OLD.organization_id);
  select status into entry_status from journal_entries where id = target_entry and organization_id = target_org;
  if entry_status = 'posted' then
    select coalesce(sum(debit_cents),0), coalesce(sum(credit_cents),0)
      into debit_total, credit_total
      from journal_lines
      where journal_entry_id = target_entry and organization_id = target_org;
    if debit_total <> credit_total or debit_total = 0 then
      raise exception 'posted journal entry must balance with nonzero equal debits and credits (debits %, credits %)', debit_total, credit_total;
    end if;
  end if;
  return null;
end;
$$;

create constraint trigger enforce_journal_balance_trigger
after insert or update or delete on journal_lines
deferrable initially deferred
for each row execute function enforce_journal_balance();

create or replace function prevent_posted_journal_entry_mutation()
returns trigger
language plpgsql
as $$
begin
  if OLD.status = 'posted' then
    if TG_OP = 'DELETE' then
      raise exception 'posted journal entries cannot be deleted; create a reversal';
    end if;
    if NEW.status = 'reversed' and OLD.status = 'posted' then
      return NEW;
    end if;
    raise exception 'posted journal entries cannot be changed; create a reversal';
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create trigger prevent_posted_journal_entry_mutation_trigger
before update or delete on journal_entries
for each row execute function prevent_posted_journal_entry_mutation();

create or replace function prevent_posted_journal_line_mutation()
returns trigger
language plpgsql
as $$
declare entry_status text;
begin
  if TG_OP = 'INSERT' then
    select status into entry_status from journal_entries where id = NEW.journal_entry_id and organization_id = NEW.organization_id;
  else
    select status into entry_status from journal_entries where id = OLD.journal_entry_id and organization_id = OLD.organization_id;
  end if;
  if entry_status = 'posted' then
    raise exception 'posted journal lines cannot be changed; create a reversal entry';
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create trigger prevent_posted_journal_line_insert_trigger
before insert on journal_lines
for each row execute function prevent_posted_journal_line_mutation();
create trigger prevent_posted_journal_line_update_delete_trigger
before update or delete on journal_lines
for each row execute function prevent_posted_journal_line_mutation();

-- ---------- settlement foundation ----------
create table settlement_statements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  contract_instance_id uuid,
  period_start date not null,
  period_end date not null,
  status text not null default 'draft' check (status in ('draft','pending_review','approved','posted','corrected','void')),
  gross_linehaul_cents bigint,
  accessorial_pass_through_cents bigint,
  contractor_compensation_cents bigint,
  total_deductions_cents bigint,
  net_settlement_cents bigint,
  source_type text,
  source_reference text,
  corrected_statement_id uuid,
  approved_by uuid references users(id),
  approved_at timestamptz,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (corrected_statement_id, organization_id) references settlement_statements(id, organization_id),
  unique (organization_id, contractor_id, period_start, period_end, source_reference),
  unique (id, organization_id),
  check (period_end >= period_start)
);

create table settlement_lines (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  settlement_statement_id uuid not null,
  line_type text not null,
  description text,
  amount_cents bigint not null,
  quantity numeric(14,4),
  unit_rate_cents bigint,
  source_reference text,
  supporting_document_id uuid,
  authorization_document_id uuid,
  created_at timestamptz not null default now(),
  foreign key (settlement_statement_id, organization_id) references settlement_statements(id, organization_id),
  foreign key (supporting_document_id, organization_id) references document_objects(id, organization_id),
  foreign key (authorization_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id)
);

create or replace function enforce_settlement_posting_gate()
returns trigger
language plpgsql
as $$
begin
  if NEW.status = 'posted' and NEW.synthetic = false and not exists (
    select 1 from launch_gate_approvals lga
    join launch_gates lg on lg.id = lga.launch_gate_id and lg.organization_id = lga.organization_id
    where lg.organization_id = NEW.organization_id
      and lg.code = 'settlement_posting'
      and lga.status = 'approved'
      and (lga.expires_at is null or lga.expires_at > now())
  ) then
    raise exception 'production settlement posting blocked by launch gate';
  end if;
  return NEW;
end;
$$;

create trigger enforce_settlement_posting_gate_trigger
before insert or update on settlement_statements
for each row execute function enforce_settlement_posting_gate();

-- ---------- escrow foundation ----------
create table escrow_accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  account_type text not null check (account_type in ('security_escrow','maintenance_reserve','tire_reserve')),
  status text not null default 'open' check (status in ('open','closing','closed')),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  synthetic boolean not null default true,
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (organization_id, contractor_id, account_type),
  unique (id, organization_id)
);

create table escrow_transactions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  escrow_account_id uuid not null,
  transaction_date date not null,
  sequence_number bigint not null,
  transaction_type text not null check (transaction_type in ('contribution','deposit','authorized_deduction','maintenance_disbursement','refund','withdrawal','interest_accrual','interest_payment','interest_accrual_reversal','interest_payment_reversal','correction')),
  amount_cents bigint not null check (amount_cents >= 0),
  principal_effect_cents bigint not null,
  interest_effect_cents bigint not null default 0,
  description text,
  supporting_document_id uuid,
  settlement_line_id uuid,
  authorized_by uuid references users(id),
  approved_by uuid references users(id),
  reversal_of_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (escrow_account_id, organization_id) references escrow_accounts(id, organization_id),
  foreign key (supporting_document_id, organization_id) references document_objects(id, organization_id),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  foreign key (reversal_of_id, organization_id) references escrow_transactions(id, organization_id),
  unique (escrow_account_id, sequence_number),
  unique (id, organization_id),
  check (principal_effect_cents <> 0 or interest_effect_cents <> 0),
  check (approved_by is null or authorized_by is null or approved_by is distinct from authorized_by)
);

create trigger escrow_transactions_append_only before update or delete on escrow_transactions
for each row execute function prevent_update_delete();

create or replace function enforce_escrow_transaction_rules()
returns trigger
language plpgsql
as $$
begin
  if NEW.transaction_type in ('contribution','deposit') and (NEW.principal_effect_cents <> NEW.amount_cents or NEW.interest_effect_cents <> 0) then
    raise exception 'deposit/contribution must increase principal only';
  end if;
  if NEW.transaction_type in ('authorized_deduction','maintenance_disbursement','refund','withdrawal') and (NEW.principal_effect_cents <> -NEW.amount_cents or NEW.interest_effect_cents <> 0) then
    raise exception 'principal disbursement/deduction must decrease principal only';
  end if;
  if NEW.transaction_type = 'interest_accrual' and (NEW.interest_effect_cents <> NEW.amount_cents or NEW.principal_effect_cents <> 0) then
    raise exception 'interest accrual must increase interest payable only';
  end if;
  if NEW.transaction_type = 'interest_payment' and (NEW.interest_effect_cents <> -NEW.amount_cents or NEW.principal_effect_cents <> 0) then
    raise exception 'interest payment must decrease interest payable only and never principal';
  end if;
  if NEW.transaction_type in ('authorized_deduction','maintenance_disbursement') and NEW.supporting_document_id is null then
    raise exception 'deduction/disbursement requires supporting document reference';
  end if;
  return NEW;
end;
$$;

create trigger enforce_escrow_transaction_rules_trigger
before insert or update on escrow_transactions
for each row execute function enforce_escrow_transaction_rules();

create table escrow_interest_periods (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  escrow_account_id uuid not null,
  period_start date not null,
  period_end date not null,
  treasury_auction_date date,
  treasury_security_term text,
  treasury_rate_percent numeric(10,6),
  applicable_rate_percent numeric(10,6),
  day_count_convention text,
  interest_convention text check (interest_convention is null or interest_convention in ('simple','compound')),
  methodology_status text not null default 'provisional' check (methodology_status in ('provisional','production_authorized','fail_closed')),
  verified_by uuid references users(id),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (escrow_account_id, organization_id) references escrow_accounts(id, organization_id),
  unique (id, organization_id),
  check (period_end >= period_start)
);

create index escrow_interest_periods_account_dates on escrow_interest_periods(escrow_account_id, period_start, period_end);

create or replace function prevent_escrow_period_overlap()
returns trigger
language plpgsql
as $$
begin
  if exists (
    select 1 from escrow_interest_periods existing
    where existing.organization_id = NEW.organization_id
      and existing.escrow_account_id = NEW.escrow_account_id
      and existing.id <> coalesce(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
      and daterange(existing.period_start, existing.period_end, '[]') && daterange(NEW.period_start, NEW.period_end, '[]')
  ) then
    raise exception 'overlapping escrow interest period';
  end if;
  return NEW;
end;
$$;

create trigger prevent_escrow_period_overlap_trigger
before insert or update on escrow_interest_periods
for each row execute function prevent_escrow_period_overlap();

create table escrow_interest_postings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  escrow_interest_period_id uuid not null,
  escrow_transaction_id uuid not null,
  posting_type text not null check (posting_type in ('accrual','payment','reversal')),
  amount_cents bigint not null check (amount_cents >= 0),
  created_at timestamptz not null default now(),
  foreign key (escrow_interest_period_id, organization_id) references escrow_interest_periods(id, organization_id),
  foreign key (escrow_transaction_id, organization_id) references escrow_transactions(id, organization_id),
  unique (organization_id, escrow_interest_period_id, escrow_transaction_id, posting_type),
  unique (id, organization_id)
);

create trigger escrow_interest_postings_append_only before update or delete on escrow_interest_postings
for each row execute function prevent_update_delete();

-- ---------- purchase foundation ----------
create table purchase_schedules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contract_instance_id uuid not null,
  equipment_unit_id uuid not null,
  agreed_equipment_value_cents bigint not null check (agreed_equipment_value_cents >= 0),
  weekly_payment_cents bigint not null check (weekly_payment_cents >= 0),
  term_weeks integer not null check (term_weeks > 0),
  purchase_option_cents bigint not null default 0 check (purchase_option_cents >= 0),
  prepayment_penalty_cents bigint not null default 0 check (prepayment_penalty_cents = 0),
  status text not null default 'draft' check (status in ('draft','active','completed','terminated','void')),
  created_at timestamptz not null default now(),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  unique (organization_id, contract_instance_id, equipment_unit_id),
  unique (id, organization_id)
);

create table purchase_payment_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  purchase_schedule_id uuid not null,
  payment_date date not null,
  amount_cents bigint not null,
  principal_cents bigint not null default 0,
  interest_cents bigint not null default 0,
  fee_cents bigint not null default 0,
  source_reference text,
  reversal_of_id uuid,
  created_at timestamptz not null default now(),
  foreign key (purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id),
  foreign key (reversal_of_id, organization_id) references purchase_payment_events(id, organization_id),
  unique (id, organization_id),
  check (principal_cents + interest_cents + fee_cents = amount_cents)
);

create trigger purchase_payment_events_append_only before update or delete on purchase_payment_events
for each row execute function prevent_update_delete();

-- ---------- audit logging ----------
create table audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid,
  contractor_id uuid,
  actor_user_id uuid references users(id),
  actor_type text not null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_hash text,
  after_hash text,
  before_reference jsonb,
  after_reference jsonb,
  request_id text,
  approval_reference text,
  application_version text,
  business_config_version_id uuid,
  contract_instance_id uuid,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now(),
  check (before_hash is null or before_hash ~ '^[0-9a-f]{64}$'),
  check (after_hash is null or after_hash ~ '^[0-9a-f]{64}$')
);

create trigger audit_events_append_only before update or delete on audit_events
for each row execute function prevent_update_delete();

create index audit_events_org_time on audit_events(organization_id, created_at);
create index audit_events_entity on audit_events(entity_type, entity_id);
create index audit_events_actor on audit_events(actor_user_id, created_at);

-- ---------- RLS ----------
alter table organizations enable row level security;
alter table organizations force row level security;
create policy organizations_tenant_isolation on organizations
  using (app_actor_type() = 'system' or id = app_current_organization_id())
  with check (app_actor_type() = 'system' or id = app_current_organization_id());

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'legal_entities','organization_memberships','user_roles','auth_invitations','contractors','contractor_users',
    'business_config_versions','program_options','contract_instances','equipment_units','equipment_assignments',
    'document_objects','document_download_tokens','launch_gates','launch_gate_approvals','workflow_definitions',
    'workflow_instances','workflow_events','integration_connections','integration_import_batches','integration_import_rows',
    'chart_of_accounts','ledger_accounts','accounting_periods','posting_batches','journal_entries','journal_lines',
    'ledger_transaction_references','reconciliation_records','settlement_statements','settlement_lines',
    'escrow_accounts','escrow_transactions','escrow_interest_periods','escrow_interest_postings',
    'purchase_schedules','purchase_payment_events'
  ] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or organization_id = app_current_organization_id()) with check (app_actor_type() = ''system'' or organization_id = app_current_organization_id())', table_name);
  end loop;
end $$;

alter table audit_events enable row level security;
alter table audit_events force row level security;
create policy audit_events_tenant_isolation on audit_events
  using (app_actor_type() = 'system' or organization_id = app_current_organization_id())
  with check (app_actor_type() = 'system' or organization_id = app_current_organization_id());

-- Additional contractor-facing defense for contractor-owned operational tables.
drop policy tenant_isolation on document_objects;
create policy document_objects_tenant_contractor_isolation on document_objects
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  );

drop policy tenant_isolation on settlement_statements;
create policy settlement_statements_tenant_contractor_isolation on settlement_statements
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  );

drop policy tenant_isolation on escrow_accounts;
create policy escrow_accounts_tenant_contractor_isolation on escrow_accounts
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  );
