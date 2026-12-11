-- Additional editable insurance economics and effective-dated entity jurisdiction records.

alter table supplemental_insurance_enrollments
  add column if not exists premium_rate_percent numeric(7,4) not null default 0 check (premium_rate_percent between 0 and 100),
  add column if not exists servicing_cost_monthly_cents bigint not null default 0 check (servicing_cost_monthly_cents >= 0),
  add column if not exists gross_monthly_contribution_cents bigint generated always as (contractor_monthly_charge_cents - actual_monthly_premium_cents) stored,
  add column if not exists net_monthly_contribution_cents bigint generated always as (contractor_monthly_charge_cents - actual_monthly_premium_cents - servicing_cost_monthly_cents) stored;

create table entity_jurisdiction_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_entity_id uuid not null,
  jurisdiction_type text not null check (jurisdiction_type in ('formation','principal_operations','registered_agent','garaging','insurance_rating','tax_registration','irp_base','ifta_base','governing_law','dispute_forum')),
  jurisdiction_code text not null check (jurisdiction_code ~ '^[A-Z]{2}$'),
  effective_from date not null,
  effective_to date,
  status text not null default 'pending_verification' check (status in ('draft','pending_verification','active_synthetic','historical','rejected')),
  evidence_document_id uuid,
  notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, legal_entity_id, jurisdiction_type, jurisdiction_code, effective_from),
  unique (id, organization_id),
  check (effective_to is null or effective_to >= effective_from)
);

create unique index entity_jurisdiction_one_active_per_type
  on entity_jurisdiction_records(organization_id, legal_entity_id, jurisdiction_type)
  where status = 'active_synthetic' and effective_to is null;

alter table entity_jurisdiction_records enable row level security;
alter table entity_jurisdiction_records force row level security;
create policy tenant_isolation on entity_jurisdiction_records
  using (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() <> 'contractor'))
  with check (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() <> 'contractor'));
