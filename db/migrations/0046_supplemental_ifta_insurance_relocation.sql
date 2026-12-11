-- Supplemental IFTA administration, optional insurance modeling, and effective-dated
-- Indiana/Illinois relocation foundation. All rows remain synthetic/modeling records
-- until insurer, licensing, counsel, tax, and management activation gates are satisfied.

create table ifta_service_enrollments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  contract_instance_id uuid,
  status text not null default 'counsel_review_required' check (status in ('draft','counsel_review_required','approved_for_modeling','active_synthetic','cancelled','rejected')),
  legal_review_status text not null default 'truth_in_leasing_and_state_review_required',
  effective_date date,
  cancellation_date date,
  monthly_administration_charge_cents bigint not null default 4000 check (monthly_administration_charge_cents >= 0),
  monthly_servicing_cost_cents bigint not null default 1500 check (monthly_servicing_cost_cents >= 0),
  annual_registration_administration_fee_cents bigint not null default 5000 check (annual_registration_administration_fee_cents >= 0),
  replacement_decal_processing_fee_cents bigint not null default 1500 check (replacement_decal_processing_fee_cents >= 0),
  includes_quarterly_returns boolean not null default true,
  includes_mileage_fuel_reconciliation boolean not null default true,
  includes_registration_renewal boolean not null default true,
  includes_decals boolean not null default true,
  includes_additional_permits boolean not null default true,
  contractor_disclosure_text text not null default 'IFTA administration is optional modeling only; government taxes and fees are pass-through amounts and are not carrier profit.',
  cancellation_refund_cents bigint not null default 0 check (cancellation_refund_cents >= 0),
  duplicate_charge_review_status text not null default 'required_before_billing' check (duplicate_charge_review_status in ('required_before_billing','reviewed_no_duplicate','duplicate_corrected')),
  evidence_document_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id),
  check (cancellation_date is null or effective_date is null or cancellation_date >= effective_date)
);

create unique index ifta_one_active_enrollment_per_contractor
  on ifta_service_enrollments(organization_id, contractor_id)
  where status in ('approved_for_modeling','active_synthetic');

create table ifta_compliance_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  ifta_service_enrollment_id uuid not null,
  contractor_id uuid not null,
  event_type text not null check (event_type in ('quarterly_return','mileage_fuel_reconciliation','annual_registration','registration_renewal','decal_replacement','additional_permit','refund','reconciliation')),
  event_subtype text not null default '',
  period_year integer check (period_year between 2000 and 2200),
  period_quarter integer check (period_quarter between 1 and 4),
  due_date date,
  completed_date date,
  status text not null default 'not_started' check (status in ('not_started','pending_contractor_data','in_preparation','ready_for_review','filed_synthetic','completed','overdue','refunded','corrected')),
  government_pass_through_cents bigint not null default 0 check (government_pass_through_cents >= 0),
  administration_revenue_cents bigint not null default 0 check (administration_revenue_cents >= 0),
  servicing_cost_cents bigint not null default 0 check (servicing_cost_cents >= 0),
  refund_cents bigint not null default 0 check (refund_cents >= 0),
  settlement_line_id uuid,
  evidence_document_id uuid,
  reconciliation_notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (ifta_service_enrollment_id, organization_id) references ifta_service_enrollments(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, ifta_service_enrollment_id, event_type, event_subtype, period_year, period_quarter),
  unique (id, organization_id),
  check (completed_date is null or due_date is null or completed_date >= date '2000-01-01')
);

create table supplemental_insurance_enrollments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  equipment_unit_id uuid,
  coverage_type text not null check (coverage_type in ('tractor_physical_damage','trailer_physical_damage','occupational_accident','cargo_supplement','other_lawful_supplemental')),
  status text not null default 'insurer_counsel_licensing_review_required' check (status in ('draft','insurer_counsel_licensing_review_required','approved_for_modeling','active_synthetic','cancelled','rejected')),
  participation_voluntary boolean not null default true,
  insurer_name text,
  policy_or_program_reference text,
  insured_value_cents bigint check (insured_value_cents is null or insured_value_cents >= 0),
  deductible_cents bigint not null default 0 check (deductible_cents >= 0),
  actual_monthly_premium_cents bigint not null default 0 check (actual_monthly_premium_cents >= 0),
  contractor_monthly_charge_cents bigint not null default 0 check (contractor_monthly_charge_cents >= 0),
  markup_percent numeric(6,3) not null default 0 check (markup_percent between 0 and 25),
  commission_or_service_fee_cents bigint not null default 0 check (commission_or_service_fee_cents >= 0),
  compensation_model text not null default 'unapproved' check (compensation_model in ('unapproved','premium_markup','licensed_commission','referral_fee','administration_fee','no_compensation')),
  effective_date date,
  cancellation_date date,
  cancellation_refund_cents bigint not null default 0 check (cancellation_refund_cents >= 0),
  prorated_refund_method text,
  contractor_choice_disclosure text not null default 'Contractor insurance choice is preserved where legally required; duplicate coverage and duplicate charges must be prevented.',
  approval_evidence_document_id uuid,
  settlement_line_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (approval_evidence_document_id, organization_id) references document_objects(id, organization_id),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  unique (id, organization_id),
  check (cancellation_date is null or effective_date is null or cancellation_date >= effective_date),
  check (contractor_monthly_charge_cents >= actual_monthly_premium_cents or compensation_model = 'no_compensation')
);

create unique index supplemental_insurance_one_active_coverage
  on supplemental_insurance_enrollments(organization_id, contractor_id, coverage_type, coalesce(equipment_unit_id, '00000000-0000-0000-0000-000000000000'::uuid))
  where status in ('approved_for_modeling','active_synthetic');

create table company_location_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_entity_id uuid not null,
  location_type text not null check (location_type in ('principal','registered_agent','garaging','operations','mailing','insurance_rating','tax_registration')),
  state_code text not null check (state_code ~ '^[A-Z]{2}$'),
  address_line_1 text not null,
  address_line_2 text,
  city text not null,
  postal_code text not null,
  effective_from date not null,
  effective_to date,
  status text not null default 'draft' check (status in ('draft','pending_verification','active_synthetic','historical','rejected')),
  verification_document_id uuid,
  notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (verification_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id),
  check (effective_to is null or effective_to >= effective_from)
);

create unique index company_location_one_active_per_type
  on company_location_records(organization_id, legal_entity_id, location_type)
  where status = 'active_synthetic' and effective_to is null;

create table business_relocation_tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  legal_entity_id uuid,
  category text not null check (category in ('entity_registration','fmcsa_usdot','operating_authority','irp_ifta','insurance_filings','garaging_operations','titles_liens','tax_registration','contractor_classification','governing_law','escrow_interest','financing_ucc','data_migration','counsel_review')),
  jurisdiction text not null check (jurisdiction in ('Illinois','Indiana','Federal','Multi-state')),
  title text not null,
  status text not null default 'not_started' check (status in ('not_started','blocked','in_progress','evidence_required','ready_for_review','approved_for_modeling','completed','not_applicable')),
  required_evidence text,
  due_date date,
  effective_date date,
  owner_role_code text,
  evidence_document_id uuid,
  completion_notes text,
  blocks_activation boolean not null default true,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (legal_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, category, jurisdiction, title),
  unique (id, organization_id)
);

do $$
declare table_name text;
begin
  foreach table_name in array array['ifta_service_enrollments','supplemental_insurance_enrollments'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_contractor_isolation on %I using ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and (app_actor_type() <> ''contractor'' or contractor_id = app_current_contractor_id())) with check ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and app_actor_type() <> ''contractor'')', table_name);
  end loop;

  alter table ifta_compliance_events enable row level security;
  alter table ifta_compliance_events force row level security;
  create policy tenant_contractor_isolation on ifta_compliance_events
    using ((app_actor_type() = 'system' or organization_id = app_current_organization_id()) and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id()))
    with check ((app_actor_type() = 'system' or organization_id = app_current_organization_id()) and app_actor_type() <> 'contractor');

  foreach table_name in array array['company_location_records','business_relocation_tasks'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or (organization_id = app_current_organization_id() and app_actor_type() <> ''contractor'')) with check (app_actor_type() = ''system'' or (organization_id = app_current_organization_id() and app_actor_type() <> ''contractor''))', table_name);
  end loop;
end $$;
