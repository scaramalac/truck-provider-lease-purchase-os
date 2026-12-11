-- Ancillary Revenue & Optional Services Management. All rows are modeling/workflow
-- records only; legal and launch gates still control real activation.

create table ancillary_service_catalog (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  service_key text not null,
  name text not null,
  category text not null check (category in ('tax_registration','insurance','maintenance','equipment_rental','administrative','compliance_permit','other')),
  service_subtype text,
  description text not null,
  responsible_legal_entity_id uuid not null,
  third_party_provider text,
  inclusion_key text,
  required_legal_approval boolean not null default true,
  legal_approval_status text not null default 'pending' check (legal_approval_status in ('not_required','pending','approved','rejected')),
  active boolean not null default false,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, service_key),
  unique (id, organization_id),
  foreign key (responsible_legal_entity_id, organization_id) references legal_entities(id, organization_id)
);

create table ancillary_service_price_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  service_catalog_id uuid not null,
  version integer not null check (version > 0),
  effective_from date not null,
  effective_to date,
  status text not null default 'draft' check (status in ('draft','pending_legal_review','approved_for_modeling','inactive','superseded')),
  actual_cost_cents bigint not null default 0 check (actual_cost_cents >= 0),
  government_fee_cents bigint not null default 0 check (government_fee_cents >= 0),
  contractor_price_cents bigint not null default 0 check (contractor_price_cents >= 0),
  fixed_administration_fee_cents bigint not null default 0 check (fixed_administration_fee_cents >= 0),
  percentage_markup numeric(8,4) not null default 0 check (percentage_markup >= 0),
  target_gross_margin_percent numeric(8,4) not null default 0 check (target_gross_margin_percent between 0 and 100),
  authorized_compensation_percent numeric(8,4) not null default 0 check (authorized_compensation_percent between 0 and 100),
  authorized_referral_compensation_cents bigint not null default 0 check (authorized_referral_compensation_cents >= 0),
  incremental_administration_cost_cents bigint not null default 0 check (incremental_administration_cost_cents >= 0),
  billing_frequency text not null check (billing_frequency in ('per_transaction','weekly','monthly','quarterly','annual','per_mile','usage')),
  participation_rate_percent numeric(8,4) not null default 0 check (participation_rate_percent between 0 and 100),
  discount_credit_cents bigint not null default 0 check (discount_credit_cents >= 0),
  cancellation_proration_method text not null default 'pro_rata_daily' check (cancellation_proration_method in ('pro_rata_daily','pro_rata_monthly','none','manual_review')),
  terms_summary text,
  version_hash text not null,
  approved_by uuid references users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (organization_id, service_catalog_id, version),
  unique (organization_id, version_hash),
  unique (id, organization_id),
  foreign key (service_catalog_id, organization_id) references ancillary_service_catalog(id, organization_id),
  check (effective_to is null or effective_to > effective_from),
  check (status <> 'approved_for_modeling' or (approved_by is not null and approved_at is not null))
);

create table contractor_service_elections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  service_catalog_id uuid not null,
  price_version_id uuid not null,
  inclusion_key text,
  status text not null default 'elected_pending_activation' check (status in ('elected_pending_activation','active','suspended','cancelled','rejected')),
  affirmative_election boolean not null default false,
  elected_at timestamptz not null default now(),
  authorization_document_id uuid,
  provider_policy_number text,
  coverage_details jsonb not null default '{}'::jsonb,
  effective_start date,
  effective_end date,
  cancelled_at timestamptz,
  cancellation_refund_cents bigint not null default 0 check (cancellation_refund_cents >= 0),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (service_catalog_id, organization_id) references ancillary_service_catalog(id, organization_id),
  foreign key (price_version_id, organization_id) references ancillary_service_price_versions(id, organization_id),
  foreign key (authorization_document_id, organization_id) references document_objects(id, organization_id),
  check (status not in ('elected_pending_activation','active') or affirmative_election = true),
  check (effective_end is null or effective_start is null or effective_end > effective_start)
);

create unique index contractor_service_elections_one_active_service
  on contractor_service_elections(organization_id, contractor_id, service_catalog_id)
  where status in ('elected_pending_activation','active');

create unique index contractor_service_elections_one_active_inclusion
  on contractor_service_elections(organization_id, contractor_id, inclusion_key)
  where inclusion_key is not null and status in ('elected_pending_activation','active');

create table ancillary_service_charge_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_service_election_id uuid not null,
  contractor_id uuid not null,
  service_catalog_id uuid not null,
  responsible_legal_entity_id uuid not null,
  invoice_number text not null,
  service_date date not null,
  period_start date,
  period_end date,
  quantity numeric(14,4) not null default 1 check (quantity > 0),
  unit_charge_cents bigint not null default 0 check (unit_charge_cents >= 0),
  contractor_charge_cents bigint not null check (contractor_charge_cents >= 0),
  government_fee_cents bigint not null default 0 check (government_fee_cents >= 0),
  premium_reimbursement_cents bigint not null default 0 check (premium_reimbursement_cents >= 0),
  commercial_revenue_cents bigint not null default 0 check (commercial_revenue_cents >= 0),
  commission_revenue_cents bigint not null default 0 check (commission_revenue_cents >= 0),
  referral_revenue_cents bigint not null default 0 check (referral_revenue_cents >= 0),
  direct_cost_cents bigint not null default 0 check (direct_cost_cents >= 0),
  incremental_administration_cost_cents bigint not null default 0 check (incremental_administration_cost_cents >= 0),
  tax_collected_cents bigint not null default 0 check (tax_collected_cents >= 0),
  discount_credit_cents bigint not null default 0 check (discount_credit_cents >= 0),
  refund_cents bigint not null default 0 check (refund_cents >= 0),
  gross_contribution_cents bigint generated always as (commercial_revenue_cents + commission_revenue_cents + referral_revenue_cents - direct_cost_cents) stored,
  net_contribution_cents bigint generated always as (commercial_revenue_cents + commission_revenue_cents + referral_revenue_cents - direct_cost_cents - incremental_administration_cost_cents) stored,
  status text not null default 'pending_authorization' check (status in ('pending_authorization','authorized','invoiced','settled','paid','refunded','cancelled','disputed','reversed')),
  contractual_basis text,
  supporting_document_id uuid,
  settlement_line_id uuid,
  journal_entry_id uuid,
  source_reference text,
  dispute_reason text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, invoice_number),
  unique (id, organization_id),
  foreign key (contractor_service_election_id, organization_id) references contractor_service_elections(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (service_catalog_id, organization_id) references ancillary_service_catalog(id, organization_id),
  foreign key (responsible_legal_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (supporting_document_id, organization_id) references document_objects(id, organization_id),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  foreign key (journal_entry_id, organization_id) references journal_entries(id, organization_id),
  check (period_end is null or period_start is null or period_end >= period_start),
  check (contractor_charge_cents >= government_fee_cents + premium_reimbursement_cents + commercial_revenue_cents),
  check (status in ('pending_authorization','cancelled','reversed') or nullif(btrim(coalesce(contractual_basis,'')), '') is not null)
);

create unique index ancillary_charge_source_reference_unique
  on ancillary_service_charge_events(organization_id, source_reference)
  where source_reference is not null;

create table ancillary_service_financial_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  charge_event_id uuid not null,
  event_type text not null check (event_type in ('provider_expense','payment_record','commission_receivable','refund','credit','dispute','reversal')),
  amount_cents bigint not null check (amount_cents >= 0),
  responsible_legal_entity_id uuid not null,
  event_date date not null default current_date,
  status text not null default 'recorded' check (status in ('recorded','approved','posted','settled','reversed','cancelled')),
  journal_entry_id uuid,
  notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, organization_id),
  foreign key (charge_event_id, organization_id) references ancillary_service_charge_events(id, organization_id),
  foreign key (responsible_legal_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (journal_entry_id, organization_id) references journal_entries(id, organization_id)
);

create table rental_equipment_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  item_type text not null check (item_type in ('tarps','chains_binders','straps','dunnage','edge_protectors','coil_racks','lumber_racks','load_securement','other')),
  inventory_tag text not null,
  description text not null,
  acquisition_cost_cents bigint not null default 0 check (acquisition_cost_cents >= 0),
  replacement_value_cents bigint not null default 0 check (replacement_value_cents >= 0),
  condition_rating text not null default 'good' check (condition_rating in ('new','excellent','good','fair','damaged','retired')),
  status text not null default 'available' check (status in ('available','assigned','maintenance','damaged','retired')),
  included_with_required_equipment boolean not null default false,
  owning_legal_entity_id uuid not null,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, inventory_tag),
  unique (id, organization_id),
  foreign key (owning_legal_entity_id, organization_id) references legal_entities(id, organization_id)
);

create table rental_equipment_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  rental_equipment_item_id uuid not null,
  contractor_id uuid not null,
  contractor_service_election_id uuid,
  status text not null default 'active' check (status in ('pending','active','returned','damaged','cancelled')),
  assigned_at timestamptz not null default now(),
  ended_at timestamptz,
  rental_start date not null,
  rental_end date,
  weekly_charge_cents bigint not null default 0 check (weekly_charge_cents >= 0),
  deposit_cents bigint not null default 0 check (deposit_cents >= 0),
  deposit_refunded_cents bigint not null default 0 check (deposit_refunded_cents >= 0),
  return_condition text,
  damage_charge_cents bigint not null default 0 check (damage_charge_cents >= 0),
  utilization_notes text,
  active_range tstzrange generated always as (tstzrange(assigned_at, coalesce(ended_at, timestamptz '9999-12-31'), '[)')) stored,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id),
  foreign key (rental_equipment_item_id, organization_id) references rental_equipment_items(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contractor_service_election_id, organization_id) references contractor_service_elections(id, organization_id),
  check (rental_end is null or rental_end >= rental_start),
  check (deposit_refunded_cents <= deposit_cents)
);

alter table rental_equipment_assignments
  add constraint no_overlapping_rental_equipment_assignments
  exclude using gist (
    organization_id with =,
    rental_equipment_item_id with =,
    active_range with &&
  ) where (status in ('pending','active'));

create table tax_compliance_filings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  contractor_service_election_id uuid,
  service_catalog_id uuid,
  responsible_legal_entity_id uuid not null,
  jurisdiction_code text not null,
  program_type text not null check (program_type in ('form_2290','ifta','irp','ny_hut','kentucky_kyu','new_mexico_weight_distance','oregon_weight_mile','oversize_permit','overweight_permit','other_state_permit','other_registration')),
  period_year integer check (period_year between 2000 and 2200),
  period_quarter integer check (period_quarter between 1 and 4),
  period_start date,
  period_end date,
  filing_frequency text check (filing_frequency in ('per_transaction','monthly','quarterly','annual','one_time','renewal')),
  due_date date,
  renewal_date date,
  miles numeric(14,2) check (miles is null or miles >= 0),
  tax_liability_cents bigint not null default 0 check (tax_liability_cents >= 0),
  government_payment_cents bigint not null default 0 check (government_payment_cents >= 0),
  administration_fee_cents bigint not null default 0 check (administration_fee_cents >= 0),
  applies_to_operations boolean not null default true,
  contractor_allocation_permitted boolean not null default false,
  allocation_legal_review_status text not null default 'pending' check (allocation_legal_review_status in ('not_required','pending','approved','rejected')),
  status text not null default 'not_started' check (status in ('not_applicable','not_started','in_progress','filed','accepted','rejected','overdue','cancelled')),
  filing_evidence_document_id uuid,
  filed_at timestamptz,
  confirmation_number text,
  reconciliation_notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contractor_service_election_id, organization_id) references contractor_service_elections(id, organization_id),
  foreign key (service_catalog_id, organization_id) references ancillary_service_catalog(id, organization_id),
  foreign key (responsible_legal_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (filing_evidence_document_id, organization_id) references document_objects(id, organization_id),
  check (period_end is null or period_start is null or period_end >= period_start)
);

create unique index tax_filings_null_safe_deduplication
  on tax_compliance_filings(
    organization_id,
    coalesce(contractor_id, '00000000-0000-0000-0000-000000000000'::uuid),
    jurisdiction_code,
    program_type,
    coalesce(period_year, 0),
    coalesce(period_quarter, 0),
    coalesce(period_start, date '0001-01-01'),
    coalesce(period_end, date '0001-01-01')
  );

create table ancillary_insurance_coverage_details (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_service_election_id uuid not null,
  contractor_id uuid not null,
  coverage_type text not null check (coverage_type in ('tractor_physical_damage','trailer_physical_damage','occupational_accident','non_trucking_liability','roadside_assistance','other_supplemental')),
  policy_number text,
  insured_equipment_value_cents bigint check (insured_equipment_value_cents is null or insured_equipment_value_cents >= 0),
  premium_cents bigint not null default 0 check (premium_cents >= 0),
  deductible_cents bigint not null default 0 check (deductible_cents >= 0),
  coverage_limit_cents bigint check (coverage_limit_cents is null or coverage_limit_cents >= 0),
  compensation_scenario_percent numeric(8,4) not null default 0 check (compensation_scenario_percent in (0,5,10,15,20,25)),
  compensation_classification text not null default 'unapproved_modeling' check (compensation_classification in ('unapproved_modeling','premium_reimbursement','licensed_insurance_commission','authorized_referral_compensation','legal_administrative_fee')),
  insurer_approval_status text not null default 'pending' check (insurer_approval_status in ('not_required','pending','approved','rejected')),
  licensing_evidence_document_id uuid,
  effective_from date,
  renewal_date date,
  cancelled_at timestamptz,
  cancellation_refund_cents bigint not null default 0 check (cancellation_refund_cents >= 0),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id),
  unique (organization_id, contractor_service_election_id),
  foreign key (contractor_service_election_id, organization_id) references contractor_service_elections(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (licensing_evidence_document_id, organization_id) references document_objects(id, organization_id)
);

create unique index ancillary_insurance_one_active_coverage
  on ancillary_insurance_coverage_details(organization_id, contractor_id, coverage_type)
  where cancelled_at is null;

create table maintenance_service_orders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  equipment_unit_id uuid,
  contractor_service_election_id uuid,
  service_category text not null check (service_category in ('preventive_maintenance','oil_change','dot_inspection','diagnostics','tire_service','brake_service','electrical_repair','trailer_repair','emergency_roadside_repair','parts_labor','other')),
  service_provider_entity_id uuid not null,
  description text not null,
  invoice_number text not null,
  status text not null default 'estimate' check (status in ('estimate','authorized','in_progress','completed','invoiced','settled','cancelled','disputed')),
  estimated_parts_cost_cents bigint not null default 0 check (estimated_parts_cost_cents >= 0),
  estimated_labor_cost_cents bigint not null default 0 check (estimated_labor_cost_cents >= 0),
  actual_parts_cost_cents bigint not null default 0 check (actual_parts_cost_cents >= 0),
  actual_labor_cost_cents bigint not null default 0 check (actual_labor_cost_cents >= 0),
  vendor_expense_cents bigint not null default 0 check (vendor_expense_cents >= 0),
  selling_price_cents bigint not null default 0 check (selling_price_cents >= 0),
  gross_margin_percent numeric(8,4) generated always as (case when selling_price_cents > 0 then round(((selling_price_cents - actual_parts_cost_cents - actual_labor_cost_cents - vendor_expense_cents) * 100.0 / selling_price_cents)::numeric, 4) else 0 end) stored,
  covered_by_agreement boolean not null default false,
  charge_event_id uuid,
  source_reference text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, invoice_number),
  unique (id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (contractor_service_election_id, organization_id) references contractor_service_elections(id, organization_id),
  foreign key (service_provider_entity_id, organization_id) references legal_entities(id, organization_id),
  foreign key (charge_event_id, organization_id) references ancillary_service_charge_events(id, organization_id),
  check (covered_by_agreement = false or selling_price_cents = 0)
);

create unique index maintenance_order_source_reference_unique
  on maintenance_service_orders(organization_id, source_reference)
  where source_reference is not null;

-- Settlement line type and accounting integration.
alter table settlement_lines drop constraint if exists settlement_lines_type_check;
alter table settlement_lines
  add constraint settlement_lines_type_check
  check (line_type in (
    'linehaul_revenue','accessorial_pass_through','contractor_compensation',
    'tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge',
    'ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge',
    'authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution',
    'adjustment_credit','adjustment_debit','reversal_credit','reversal_debit','final_settlement_adjustment'
  ));

alter table settlement_lines
  add column if not exists ancillary_service_charge_event_id uuid;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='settlement_lines_ancillary_charge_fk') then
    alter table settlement_lines
      add constraint settlement_lines_ancillary_charge_fk
      foreign key (ancillary_service_charge_event_id, organization_id) references ancillary_service_charge_events(id, organization_id);
  end if;
end $$;

create or replace function enforce_settlement_line_basis()
returns trigger
language plpgsql
as $$
begin
  if NEW.line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution') then
    if NEW.amount_cents >= 0 then
      raise exception 'deduction and reserve contribution lines must be negative amounts';
    end if;
    if nullif(btrim(coalesce(NEW.contractual_basis,'')), '') is null then
      raise exception 'deduction and reserve contribution lines require documented contractual or legal basis';
    end if;
  end if;
  if NEW.line_type = 'ancillary_service_charge' and NEW.ancillary_service_charge_event_id is null then
    raise exception 'ancillary service settlement lines require a linked charge event';
  end if;
  if NEW.line_type in ('linehaul_revenue','accessorial_pass_through','contractor_compensation','adjustment_credit','reversal_credit') and NEW.amount_cents < 0 then
    raise exception 'credit and revenue lines must not be negative';
  end if;
  if NEW.line_type in ('adjustment_debit','reversal_debit') and NEW.amount_cents > 0 then
    raise exception 'debit adjustment lines must not be positive';
  end if;
  return NEW;
end;
$$;

do $$
declare
  entity record;
  account record;
begin
  for entity in select organization_id,id from legal_entities loop
    for account in select * from (values
      ('1200','Intercompany ancillary receivable','asset','debit'),
      ('2230','Ancillary collections and intercompany clearing','liability','credit'),
      ('4200','Ancillary optional service revenue','revenue','credit'),
      ('4210','Ancillary commission and referral revenue','revenue','credit'),
      ('6100','Ancillary direct service costs','expense','debit'),
      ('1150','Ancillary commissions receivable','asset','debit')
    ) as rows(code,name,account_type,normal_balance) loop
      insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance)
      values(entity.organization_id,entity.id,account.code,account.name,account.account_type,account.normal_balance)
      on conflict(organization_id,legal_entity_id,code) do nothing;
      insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name)
      select entity.organization_id,ca.id,entity.id,account.name
        from chart_of_accounts ca
       where ca.organization_id=entity.organization_id and ca.legal_entity_id=entity.id and ca.code=account.code
      on conflict do nothing;
    end loop;
  end loop;
end $$;

-- Tenant isolation. Contractor-facing rows are additionally contractor scoped.
do $$
declare table_name text;
begin
  foreach table_name in array array[
    'ancillary_service_catalog','ancillary_service_price_versions','contractor_service_elections','ancillary_service_charge_events',
    'ancillary_service_financial_events','rental_equipment_items','rental_equipment_assignments','tax_compliance_filings',
    'ancillary_insurance_coverage_details','maintenance_service_orders'
  ] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or organization_id = app_current_organization_id()) with check (app_actor_type() = ''system'' or organization_id = app_current_organization_id())', table_name);
  end loop;
end $$;

do $$
declare table_name text;
begin
  foreach table_name in array array['contractor_service_elections','ancillary_service_charge_events','rental_equipment_assignments','tax_compliance_filings','ancillary_insurance_coverage_details','maintenance_service_orders'] loop
    execute format('drop policy tenant_isolation on %I', table_name);
    execute format('create policy tenant_contractor_isolation on %I using ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and (app_actor_type() <> ''contractor'' or contractor_id = app_current_contractor_id())) with check ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and (app_actor_type() <> ''contractor'' or contractor_id = app_current_contractor_id()))', table_name);
  end loop;
end $$;
