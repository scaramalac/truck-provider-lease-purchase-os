-- Saved financial modeling scenarios. These are modeling assumptions, not contractual terms.

create table financial_scenarios (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  name text not null,
  version integer not null default 1 check (version > 0),
  scenario_type text not null default 'custom' check (scenario_type in ('base','conservative','optimistic','stress','custom')),
  inputs jsonb not null,
  fleet_counts jsonb not null,
  scenario_hash text not null check (scenario_hash ~ '^[0-9a-f]{64}$'),
  status text not null default 'active' check (status in ('active','archived','superseded')),
  based_on_scenario_id uuid,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  superseded_at timestamptz,
  foreign key (based_on_scenario_id, organization_id) references financial_scenarios(id, organization_id),
  unique (organization_id, name, version),
  unique (id, organization_id)
);

create table financial_scenario_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  financial_scenario_id uuid not null,
  actor_user_id uuid references users(id),
  event_type text not null,
  event_payload jsonb,
  created_at timestamptz not null default now(),
  foreign key (financial_scenario_id, organization_id) references financial_scenarios(id, organization_id),
  unique (id, organization_id)
);

create trigger financial_scenario_events_append_only before update or delete on financial_scenario_events
for each row execute function prevent_update_delete();

do $$
declare table_name text;
begin
  foreach table_name in array array['financial_scenarios','financial_scenario_events'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_management_isolation on %I using ((public.app_actor_type() = ''system'' or organization_id = public.app_current_organization_id()) and public.app_actor_type() <> ''contractor'') with check ((public.app_actor_type() = ''system'' or organization_id = public.app_current_organization_id()) and public.app_actor_type() <> ''contractor'')', table_name);
  end loop;
end $$;
