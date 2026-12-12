-- Derived metric observations preserve auditable integration output used by deterministic score calculations.

create table performance_metric_observations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid,
  driver_id uuid,
  subject_type text not null check (subject_type in ('driver','contractor')),
  metric_code text not null,
  period_type text not null check (period_type in ('current_week','previous_week','rolling_30','rolling_90','rolling_180','rolling_365','calendar_month','calendar_quarter','year_to_date','lifetime','custom')),
  period_start date not null,
  period_end date not null,
  numerator numeric(18,6),
  denominator numeric(18,6),
  confidence_status text not null check (confidence_status in ('complete','provisional','insufficient_exposure','missing_source_data','not_applicable','under_investigation','disputed','excluded')),
  applicable boolean not null default true,
  exclusion_reason text,
  source_references jsonb not null default '[]'::jsonb,
  derivation_method text not null,
  derivation_hash text not null,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (driver_id, organization_id) references performance_drivers(id, organization_id),
  unique (id, organization_id),
  check (period_end >= period_start),
  check ((subject_type = 'driver' and driver_id is not null) or (subject_type = 'contractor' and contractor_id is not null)),
  check (numerator is null or numerator >= 0),
  check (denominator is null or denominator >= 0)
);

create unique index performance_metric_observations_subject_nullsafe_key
  on performance_metric_observations(
    organization_id,
    subject_type,
    coalesce(contractor_id, '00000000-0000-0000-0000-000000000000'::uuid),
    coalesce(driver_id, '00000000-0000-0000-0000-000000000000'::uuid),
    metric_code,
    period_type,
    period_start,
    period_end,
    derivation_method
  );

create index performance_metric_observations_subject_period_idx
  on performance_metric_observations(organization_id,subject_type,contractor_id,driver_id,period_type,period_end);

alter table performance_metric_observations enable row level security;
alter table performance_metric_observations force row level security;
create policy tenant_contractor_isolation on performance_metric_observations
using ((app_actor_type() = 'system' or organization_id = app_current_organization_id()) and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id()))
with check ((app_actor_type() = 'system' or organization_id = app_current_organization_id()) and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id()));
