create table performance_alert_rules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  code text not null,
  name text not null,
  rule_type text not null check (rule_type in ('score_deterioration','safety_gate','open_dispute_deadline','ingestion_failure','compliance_missed','equipment_repeat','overdue_obligation','data_quality')),
  threshold numeric(12,4) not null default 0,
  comparison text not null default 'gte' check (comparison in ('gte','lte')),
  severity text not null default 'warning' check (severity in ('info','warning','critical')),
  enabled boolean not null default true,
  population_type text not null default 'independent_contractor' check (population_type in ('independent_contractor','company_driver','mixed')),
  configuration jsonb not null default '{}'::jsonb,
  synthetic boolean not null default true,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, code),
  unique (id, organization_id)
);

create table performance_alert_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  alert_rule_id uuid,
  contractor_id uuid,
  driver_id uuid,
  dedupe_key text not null,
  severity text not null check (severity in ('info','warning','critical')),
  title text not null,
  detail text not null,
  status text not null default 'open' check (status in ('open','acknowledged','resolved','dismissed')),
  first_detected_at timestamptz not null default now(),
  last_detected_at timestamptz not null default now(),
  acknowledged_by uuid references users(id),
  acknowledged_at timestamptz,
  resolution_note text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (alert_rule_id, organization_id) references performance_alert_rules(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  unique (organization_id, alert_rule_id, dedupe_key),
  unique (id, organization_id)
);

create index performance_alert_events_status_idx on performance_alert_events(organization_id,status,severity,last_detected_at);

alter table performance_alert_rules enable row level security;
alter table performance_alert_rules force row level security;
create policy tenant_isolation on performance_alert_rules
  using (app_actor_type() = 'system' or organization_id = app_current_organization_id())
  with check (app_actor_type() = 'system' or organization_id = app_current_organization_id());

alter table performance_alert_events enable row level security;
alter table performance_alert_events force row level security;
create policy tenant_contractor_isolation on performance_alert_events
  using ((app_actor_type() = 'system' or organization_id = app_current_organization_id()) and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id()))
  with check ((app_actor_type() = 'system' or organization_id = app_current_organization_id()) and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id()));


insert into permissions(code,description) values
  ('performance.analytics.read','read performance profitability correlation analytics')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code) values
  ('company_owner','performance.analytics.read'),
  ('executive_management','performance.analytics.read'),
  ('financial_controller','performance.analytics.read'),
  ('compliance','performance.analytics.read'),
  ('independent_auditor','performance.analytics.read')
on conflict do nothing;


create unique index if not exists settlement_performance_fixture_source_unique
  on settlement_statements(organization_id,source_reference)
  where source_type='synthetic_performance_fixture';
