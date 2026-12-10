-- Phase 6 operating KPI, governance, workflow, and notification foundation.
-- All enforcement remains organization-scoped, synthetic-data compatible, and audit-oriented.

alter table workflow_definitions
  add column if not exists workflow_domain text not null default 'general',
  add column if not exists trigger_type text not null default 'manual',
  add column if not exists default_deadline_hours integer check (default_deadline_hours is null or default_deadline_hours > 0),
  add column if not exists escalation_rules jsonb not null default '{}'::jsonb,
  add column if not exists requires_evidence boolean not null default false;

alter table workflow_instances
  add column if not exists trigger_description text,
  add column if not exists evidence_document_id uuid,
  add column if not exists escalation_level integer not null default 0 check (escalation_level >= 0),
  add column if not exists approved_by_user_id uuid references users(id),
  add column if not exists approved_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='workflow_instances_evidence_document_fk') then
    alter table workflow_instances
      add constraint workflow_instances_evidence_document_fk
      foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id);
  end if;
end $$;

create table governance_controls (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  control_type text not null check (control_type in ('legal_compliance_matrix','compliance_control','independent_attorney_approval','annual_independent_audit','quarterly_regulatory_review','regulatory_change','risk_management','corrective_action','contractor_complaints','non_retaliation','deduction_documentation','escrow_compliance','ownership_outcome_tracking','repeated_failed_lease_monitoring','equipment_repossession_tracking','conflict_of_interest','recruiting_integrity','management_incentive_safeguards','record_retention','litigation_hold','evidence_export','production_launch_readiness')),
  title text not null,
  applicable_requirement text not null,
  responsible_owner_user_id uuid references users(id),
  responsible_role_code text references roles(code),
  implementation_status text not null default 'not_started' check (implementation_status in ('not_started','documented_policy','software_implemented','operational_control','independently_verified','not_applicable')),
  verification_status text not null default 'unverified' check (verification_status in ('unverified','pending_evidence','verified','deficient','not_applicable')),
  evidence_document_id uuid,
  verification_date date,
  review_deadline date,
  outstanding_deficiency text,
  corrective_action_summary text,
  independent_approval_status text not null default 'not_required' check (independent_approval_status in ('not_required','pending','approved','rejected')),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, control_type, title),
  unique (id, organization_id),
  check (verification_date is null or verification_status in ('verified','not_applicable')),
  check (verification_status <> 'verified' or evidence_document_id is not null)
);

create table governance_control_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  governance_control_id uuid not null,
  actor_user_id uuid references users(id),
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (governance_control_id, organization_id) references governance_controls(id, organization_id),
  unique (id, organization_id)
);
create trigger governance_control_events_append_only before update or delete on governance_control_events
for each row execute function prevent_update_delete();

create table risk_register (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  category text not null check (category in ('legal','financial','operational','safety','data_security','privacy','contractor_relations','insurance','compliance','reputational','integration')),
  title text not null,
  description text not null,
  likelihood text not null default 'medium' check (likelihood in ('low','medium','high')),
  impact text not null default 'medium' check (impact in ('low','medium','high','critical')),
  status text not null default 'open' check (status in ('open','mitigating','monitoring','accepted','closed')),
  owner_user_id uuid references users(id),
  owner_role_code text references roles(code),
  mitigation_summary text,
  residual_risk text check (residual_risk is null or residual_risk in ('low','medium','high','critical')),
  review_deadline date,
  evidence_document_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, category, title),
  unique (id, organization_id)
);

create table corrective_actions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  governance_control_id uuid,
  risk_id uuid,
  contractor_dispute_id uuid,
  title text not null,
  deficiency_description text not null,
  corrective_plan text not null,
  owner_user_id uuid references users(id),
  owner_role_code text references roles(code),
  due_date date,
  status text not null default 'open' check (status in ('open','in_progress','ready_for_verification','verified_effective','closed','overdue')),
  evidence_document_id uuid,
  effectiveness_notes text,
  completed_at timestamptz,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (governance_control_id, organization_id) references governance_controls(id, organization_id),
  foreign key (risk_id, organization_id) references risk_register(id, organization_id),
  foreign key (contractor_dispute_id, organization_id) references contractor_disputes(id, organization_id),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id),
  check (status <> 'verified_effective' or evidence_document_id is not null)
);

create table regulatory_change_register (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  jurisdiction text not null,
  topic text not null,
  source_title text not null,
  source_url text,
  change_summary text not null,
  impact_assessment text,
  status text not null default 'identified' check (status in ('identified','counsel_review','impact_assessment','implementation_required','implemented','not_applicable','rejected')),
  owner_user_id uuid references users(id),
  owner_role_code text references roles(code),
  effective_date date,
  review_deadline date,
  evidence_document_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, jurisdiction, topic, source_title),
  unique (id, organization_id)
);

create table conflict_of_interest_register (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  person_name text not null,
  role_description text not null,
  relationship_type text not null,
  related_party text not null,
  disclosure_summary text not null,
  status text not null default 'disclosed' check (status in ('disclosed','under_review','mitigated','approved_with_controls','rejected','closed')),
  mitigation_controls text,
  review_deadline date,
  evidence_document_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (evidence_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, person_name, relationship_type, related_party),
  unique (id, organization_id)
);

alter table contractor_disputes
  add column if not exists non_retaliation_status text not null default 'monitoring_required' check (non_retaliation_status in ('monitoring_required','monitoring','no_adverse_pattern_observed','potential_concern','substantiated_concern','not_applicable')),
  add column if not exists retaliation_review_due_date date,
  add column if not exists outcome_tracking_notes text;

create table kpi_metric_definitions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  metric_key text not null,
  name text not null,
  category text not null check (category in ('contractor_success','operations','equipment','financial','compliance','ownership','disputes','escrow')),
  target_text text not null,
  methodology text not null,
  alert_operator text check (alert_operator is null or alert_operator in ('lt','lte','gt','gte','eq')),
  alert_threshold numeric(18,6),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, metric_key),
  unique (id, organization_id)
);

create table kpi_snapshots (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  metric_definition_id uuid not null,
  period_start date not null,
  period_end date not null,
  cohort_key text not null default 'all',
  numerator numeric(24,6),
  denominator numeric(24,6),
  value_numeric numeric(24,6),
  value_text text,
  data_quality_status text not null check (data_quality_status in ('insufficient_data','partial_synthetic','complete_synthetic','actual_verified')),
  source_summary jsonb not null default '{}'::jsonb,
  computed_by uuid references users(id),
  computed_at timestamptz not null default now(),
  foreign key (metric_definition_id, organization_id) references kpi_metric_definitions(id, organization_id),
  unique (organization_id, metric_definition_id, period_start, period_end, cohort_key),
  unique (id, organization_id),
  check (period_end >= period_start)
);

create table kpi_alert_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  kpi_snapshot_id uuid not null,
  severity text not null default 'warning' check (severity in ('info','warning','critical')),
  title text not null,
  message text not null,
  status text not null default 'open' check (status in ('open','acknowledged','resolved','not_applicable')),
  created_at timestamptz not null default now(),
  acknowledged_by uuid references users(id),
  acknowledged_at timestamptz,
  foreign key (kpi_snapshot_id, organization_id) references kpi_snapshots(id, organization_id),
  unique (organization_id, kpi_snapshot_id),
  unique (id, organization_id)
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  recipient_user_id uuid not null references users(id),
  workflow_instance_id uuid,
  kpi_alert_event_id uuid,
  severity text not null default 'info' check (severity in ('info','warning','critical')),
  title text not null,
  body text not null,
  action_url text,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (workflow_instance_id, organization_id) references workflow_instances(id, organization_id),
  foreign key (kpi_alert_event_id, organization_id) references kpi_alert_events(id, organization_id),
  unique (id, organization_id)
);

create index notifications_recipient_unread on notifications(organization_id, recipient_user_id, created_at desc) where read_at is null;

create or replace function prevent_notification_owner_mutation()
returns trigger
language plpgsql
as $$
begin
  if OLD.organization_id is distinct from NEW.organization_id or OLD.recipient_user_id is distinct from NEW.recipient_user_id then
    raise exception 'notification ownership cannot be changed';
  end if;
  return NEW;
end;
$$;
create trigger prevent_notification_owner_mutation_trigger before update on notifications
for each row execute function prevent_notification_owner_mutation();

do $$
declare table_name text;
begin
  foreach table_name in array array['governance_controls','governance_control_events','risk_register','corrective_actions','regulatory_change_register','conflict_of_interest_register','kpi_metric_definitions','kpi_snapshots','kpi_alert_events','notifications'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or (organization_id = app_current_organization_id() and app_actor_type() <> ''contractor'')) with check (app_actor_type() = ''system'' or (organization_id = app_current_organization_id() and app_actor_type() <> ''contractor''))', table_name);
  end loop;
end $$;
