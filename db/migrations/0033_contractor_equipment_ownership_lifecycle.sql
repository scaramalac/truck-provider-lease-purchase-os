-- Phase 4 lifecycle foundation: contractor applications/onboarding, equipment history,
-- ownership-payment schedules, disputes, and title-transfer tracking.

alter table equipment_units
  add column if not exists acquisition_date date,
  add column if not exists acquisition_cost_cents bigint check (acquisition_cost_cents is null or acquisition_cost_cents >= 0),
  add column if not exists financing_source text,
  add column if not exists mileage numeric(14,1) check (mileage is null or mileage >= 0),
  add column if not exists condition_status text not null default 'unknown' check (condition_status in ('unknown','serviceable','inspection_required','out_of_service','damaged','disposed')),
  add column if not exists warranty_expiration date,
  add column if not exists title_status text not null default 'not_in_process' check (title_status in ('not_in_process','held_by_lessor','documentation_pending','lien_release_pending','transfer_ready','transferred','title_issue'));

create table contractor_applications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  application_number text not null,
  status text not null default 'submitted' check (status in ('submitted','under_review','qualified','rejected','approved','onboarding','withdrawn')),
  business_entity_type text,
  dot_number text,
  mc_number text,
  years_experience numeric(5,1),
  safety_rating text,
  program_interest text,
  agreement_selection text,
  financial_disclosure jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references users(id),
  reviewed_at timestamptz,
  decision_notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (organization_id, application_number),
  unique (id, organization_id)
);

create table contractor_onboarding_tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  contractor_application_id uuid,
  task_type text not null,
  title text not null,
  status text not null default 'open' check (status in ('open','in_progress','waiting_document','completed','blocked','not_applicable')),
  required_document_type text,
  document_object_id uuid,
  due_at timestamptz,
  completed_by uuid references users(id),
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contractor_application_id, organization_id) references contractor_applications(id, organization_id),
  foreign key (document_object_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id)
);

create table contractor_compliance_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  record_type text not null check (record_type in ('insurance','registration','operating_authority','financial_disclosure','tax_form','safety_qualification')),
  status text not null default 'pending' check (status in ('pending','submitted','verified','expired','rejected','not_applicable')),
  identifier text,
  coverage_amount_cents bigint check (coverage_amount_cents is null or coverage_amount_cents >= 0),
  effective_date date,
  expiration_date date,
  evidence_document_id uuid,
  verified_by uuid references users(id),
  verified_at timestamptz,
  notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id),
  check (expiration_date is null or effective_date is null or expiration_date >= effective_date)
);

create table contractor_lifecycle_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  actor_user_id uuid references users(id),
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (id, organization_id)
);

create trigger contractor_lifecycle_events_append_only before update or delete on contractor_lifecycle_events
for each row execute function prevent_update_delete();

create table contractor_disputes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  category text not null check (category in ('settlement','equipment','maintenance','escrow','contract','safety','service','title','other')),
  subject text not null,
  description text not null,
  status text not null default 'open' check (status in ('open','under_review','resolution_proposed','resolved','closed','withdrawn')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  confidential boolean not null default true,
  submitted_by uuid references users(id),
  assigned_to uuid references users(id),
  resolution_summary text,
  resolution_document_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz,
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (resolution_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id)
);

create table equipment_history_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  equipment_unit_id uuid not null,
  contractor_id uuid,
  actor_user_id uuid references users(id),
  event_type text not null check (event_type in ('acquisition','valuation','mileage','condition','inspection','maintenance','tire','warranty','downtime','utilization','lease','payment','repossession','return','reconditioning','remarketing','disposition','title')),
  occurred_at timestamptz not null default now(),
  mileage numeric(14,1) check (mileage is null or mileage >= 0),
  cost_cents bigint check (cost_cents is null or cost_cents >= 0),
  valuation_cents bigint check (valuation_cents is null or valuation_cents >= 0),
  condition_status text,
  document_object_id uuid,
  payload jsonb not null default '{}'::jsonb,
  notes text,
  synthetic boolean not null default true,
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (document_object_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id)
);

create trigger equipment_history_events_append_only before update or delete on equipment_history_events
for each row execute function prevent_update_delete();

alter table purchase_schedules
  add column if not exists initial_payment_cents bigint not null default 0 check (initial_payment_cents >= 0),
  add column if not exists deferred_payment_weeks integer not null default 0 check (deferred_payment_weeks >= 0),
  add column if not exists financing_charge_cents bigint not null default 0 check (financing_charge_cents >= 0),
  add column if not exists residual_obligation_cents bigint not null default 0 check (residual_obligation_cents >= 0),
  add column if not exists transaction_structure text not null default 'counsel_unresolved',
  add column if not exists legal_characterization_status text not null default 'counsel_review_required' check (legal_characterization_status in ('counsel_review_required','true_lease_approved','purchase_option_lease_approved','secured_financing_approved','rejected')),
  add column if not exists contractual_maturity_date date,
  add column if not exists projected_ownership_date date,
  add column if not exists actual_payoff_at timestamptz,
  add column if not exists lien_released_at timestamptz,
  add column if not exists title_transfer_status text not null default 'not_in_process' check (title_transfer_status in ('not_in_process','blocked_legal_review','pending_final_payment','documentation_pending','lien_release_pending','transfer_ready','transferred','title_issue'));

create table purchase_schedule_installments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  purchase_schedule_id uuid not null,
  installment_number integer not null check (installment_number > 0),
  due_date date not null,
  scheduled_amount_cents bigint not null check (scheduled_amount_cents >= 0),
  principal_cents bigint not null default 0 check (principal_cents >= 0),
  financing_charge_cents bigint not null default 0 check (financing_charge_cents >= 0),
  fee_cents bigint not null default 0 check (fee_cents >= 0),
  status text not null default 'scheduled' check (status in ('scheduled','deferred','partially_paid','paid','waived_approved','void')),
  created_at timestamptz not null default now(),
  foreign key (purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id),
  unique (organization_id, purchase_schedule_id, installment_number),
  unique (id, organization_id),
  check (principal_cents + financing_charge_cents + fee_cents = scheduled_amount_cents)
);

create table title_transfer_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  purchase_schedule_id uuid not null,
  event_type text not null check (event_type in ('legal_review','final_payment_confirmed','documentation_started','lien_release','title_submitted','title_transfer_completed','title_issue')),
  status text not null check (status in ('open','completed','blocked','rejected')),
  event_date date not null default current_date,
  evidence_document_id uuid,
  actor_user_id uuid references users(id),
  notes text,
  created_at timestamptz not null default now(),
  foreign key (purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id)
);

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'contractor_applications','contractor_onboarding_tasks','contractor_compliance_records','contractor_lifecycle_events',
    'contractor_disputes','equipment_history_events','purchase_schedule_installments','title_transfer_events'
  ] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or organization_id = app_current_organization_id()) with check (app_actor_type() = ''system'' or organization_id = app_current_organization_id())', table_name);
  end loop;
end $$;

-- Contractor-facing rows must remain scoped to the authenticated contractor in addition to organization scoping.
do $$
declare table_name text;
begin
  foreach table_name in array array['contractor_applications','contractor_onboarding_tasks','contractor_compliance_records','contractor_lifecycle_events','contractor_disputes'] loop
    execute format('drop policy tenant_isolation on %I', table_name);
    execute format('create policy tenant_contractor_isolation on %I using ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and (app_actor_type() <> ''contractor'' or contractor_id = app_current_contractor_id())) with check ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and (app_actor_type() <> ''contractor'' or contractor_id = app_current_contractor_id()))', table_name);
  end loop;
end $$;
