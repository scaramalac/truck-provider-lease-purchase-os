-- Phase 18 SaaS usage-metering foundation.
-- Usage events are append-only and idempotent; daily rollups are the scalable read path.

create table saas_usage_metric_definitions (
  code text primary key check (code ~ '^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$'),
  name text not null,
  unit text not null check (unit in ('event','request','active_user','contractor','byte','document','workflow','compute_minute')),
  aggregation_method text not null check (aggregation_method in ('sum','max')),
  billable boolean not null default false,
  status text not null default 'active' check (status in ('active','deprecated')),
  created_at timestamptz not null default now(),
  check (nullif(btrim(name), '') is not null)
);

insert into saas_usage_metric_definitions(code,name,unit,aggregation_method,billable) values
  ('api.request.count','API request count','request','sum',true),
  ('application.event.count','application event count','event','sum',true),
  ('contractor.active.count','active contractor count','contractor','max',true),
  ('document.storage.bytes','document storage bytes','byte','max',true),
  ('workflow.execution.count','workflow execution count','workflow','sum',true)
on conflict(code) do nothing;

create table saas_usage_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  metric_code text not null references saas_usage_metric_definitions(code),
  quantity numeric(18,4) not null,
  usage_date date not null,
  occurred_at timestamptz not null default now(),
  source_type text not null check (source_type in ('application','background_job','integration','manual_reconciliation')),
  source_reference text,
  idempotency_key text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (organization_id, metric_code, idempotency_key),
  unique (id, organization_id),
  check (quantity > 0),
  check (jsonb_typeof(metadata) = 'object'),
  check (idempotency_key ~ '^[A-Za-z0-9_-]{16,128}$'),
  check (source_reference is null or (btrim(source_reference) <> '' and length(source_reference) <= 500 and source_reference !~ '[[:cntrl:]]')),
  check (occurred_at <= now() + interval '5 minutes')
);

create index saas_usage_events_org_metric_date_idx on saas_usage_events(organization_id,metric_code,usage_date);
create index saas_usage_events_date_idx on saas_usage_events(usage_date,metric_code);

create table saas_usage_daily_rollups (
  organization_id uuid not null references organizations(id),
  metric_code text not null references saas_usage_metric_definitions(code),
  usage_date date not null,
  quantity numeric(20,4) not null default 0,
  event_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (organization_id, metric_code, usage_date),
  check (quantity >= 0),
  check (event_count >= 0)
);

create index saas_usage_daily_rollups_date_idx on saas_usage_daily_rollups(usage_date,metric_code);

create or replace function validate_saas_usage_event()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if not exists(
    select 1 from public.saas_usage_metric_definitions
     where code=NEW.metric_code
       and status='active'
  ) then
    raise exception 'unknown or deprecated SaaS usage metric';
  end if;
  if NEW.quantity <= 0 then
    raise exception 'SaaS usage quantity must be positive';
  end if;
  if NEW.usage_date > current_date + 1 then
    raise exception 'SaaS usage date cannot be in the future';
  end if;
  if app_actor_type()<>'system' then
    raise exception 'SaaS usage events require controlled system authority';
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_saas_usage_event_trigger on saas_usage_events;
create trigger validate_saas_usage_event_trigger
before insert on saas_usage_events
for each row execute function validate_saas_usage_event();

drop trigger if exists saas_usage_events_append_only on saas_usage_events;
create trigger saas_usage_events_append_only
before update or delete on saas_usage_events
for each row execute function prevent_update_delete();

alter table saas_usage_metric_definitions enable row level security;
alter table saas_usage_metric_definitions force row level security;
create policy saas_usage_metric_definitions_read on saas_usage_metric_definitions
  for select using (app_actor_type() in ('system','management','contractor'));
create policy saas_usage_metric_definitions_system_write on saas_usage_metric_definitions
  for all using (app_actor_type() = 'system') with check (app_actor_type() = 'system');

alter table saas_usage_events enable row level security;
alter table saas_usage_events force row level security;
create policy saas_usage_events_management_read on saas_usage_events
  for select using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy saas_usage_events_system_insert on saas_usage_events
  for insert with check (app_actor_type() = 'system');

alter table saas_usage_daily_rollups enable row level security;
alter table saas_usage_daily_rollups force row level security;
create policy saas_usage_daily_rollups_management_read on saas_usage_daily_rollups
  for select using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy saas_usage_daily_rollups_system_insert on saas_usage_daily_rollups
  for insert with check (app_actor_type() = 'system');
create policy saas_usage_daily_rollups_system_update on saas_usage_daily_rollups
  for update using (app_actor_type() = 'system') with check (app_actor_type() = 'system');
