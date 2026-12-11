select set_config('app.actor_type','system',true);

alter table purchase_schedules
  add column if not exists original_purchase_schedule_id uuid,
  add column if not exists contract_outcome_type text check (contract_outcome_type is null or contract_outcome_type in ('voluntary_exit','default_exit','repossession','carrier_initiated_termination','refinancing','administrative_void','equipment_substitution')),
  add column if not exists outcome_recorded_at date;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='purchase_schedules_original_schedule_fk') then
    alter table purchase_schedules
      add constraint purchase_schedules_original_schedule_fk
      foreign key (original_purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id);
  end if;
end $$;

create table if not exists contractor_weekly_operating_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  settlement_statement_id uuid,
  week_start date not null,
  week_end date not null,
  active boolean not null,
  settlement_cash_cents bigint,
  outside_business_expense_cents bigint,
  financing_principal_cents bigint not null default 0 check (financing_principal_cents >= 0),
  refundable_reserve_contribution_cents bigint not null default 0 check (refundable_reserve_contribution_cents >= 0),
  qualified_miles numeric(12,2),
  loaded_miles numeric(12,2) not null default 0 check (loaded_miles >= 0),
  empty_miles numeric(12,2) not null default 0 check (empty_miles >= 0),
  expense_record_complete boolean not null default false,
  source_quality text not null default 'synthetic_validated' check (source_quality in ('synthetic_validated','synthetic_incomplete','import_validated')),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (settlement_statement_id, organization_id) references settlement_statements(id, organization_id),
  unique (organization_id, contractor_id, week_start),
  unique (id, organization_id),
  check (week_end = week_start + 6),
  check (settlement_cash_cents is null or outside_business_expense_cents is not null or expense_record_complete = false),
  check (qualified_miles is null or qualified_miles >= 0)
);

create table if not exists freight_offer_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  offer_key text not null,
  offer_date date not null,
  outcome text not null check (outcome in ('accepted','declined','no_response')),
  validity_status text not null default 'valid' check (validity_status in ('valid','duplicate','withdrawn','unavailable')),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  unique (organization_id, contractor_id, offer_key),
  unique (id, organization_id)
);

create table if not exists maintenance_projected_obligations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  equipment_unit_id uuid,
  obligation_key text not null,
  projected_date date not null,
  projected_amount_cents bigint not null check (projected_amount_cents >= 0),
  status text not null default 'projected' check (status in ('projected','cancelled','completed')),
  description text not null,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  unique (organization_id, contractor_id, obligation_key),
  unique (id, organization_id)
);

do $$
declare table_name text;
begin
  foreach table_name in array array['contractor_weekly_operating_records','freight_offer_records','maintenance_projected_obligations'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('drop policy if exists tenant_isolation on %I', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or organization_id = app_current_organization_id()) with check (app_actor_type() = ''system'' or organization_id = app_current_organization_id())', table_name);
  end loop;
end $$;

insert into kpi_metric_definitions(organization_id,metric_key,name,category,target_text,methodology,alert_operator,alert_threshold)
select o.id,'time_to_ownership_months','Time to ownership','ownership','Median months from original lease commencement to verified title transfer','Median months from original lease commencement to verified title transfer for completed ownership outcomes',null,null
from organizations o
on conflict(organization_id,metric_key) do nothing;
update kpi_metric_definitions set active=false where metric_key='time_to_ownership_days';
