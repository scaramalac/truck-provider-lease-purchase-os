-- Phase 18 SaaS organization configuration boundary.
-- Provider-owned configuration definitions constrain which values may vary by tenant.

insert into permissions(code,description) values
  ('saas.configuration.read','read organization SaaS configuration'),
  ('saas.configuration.write','write tenant-editable organization SaaS configuration'),
  ('saas.commercial.manage','manage SaaS commercial onboarding and subscriptions')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code) values
  ('company_owner','saas.configuration.read'),
  ('company_owner','saas.configuration.write'),
  ('company_owner','saas.commercial.manage'),
  ('executive_management','saas.configuration.read'),
  ('executive_management','saas.configuration.write'),
  ('executive_management','saas.commercial.manage')
on conflict do nothing;

create table saas_configuration_definitions (
  code text primary key check (code ~ '^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$'),
  description text not null,
  value_type text not null check (value_type in ('boolean','integer','text','string_array')),
  default_value jsonb not null,
  validation jsonb not null default '{}'::jsonb,
  tenant_editable boolean not null default false,
  status text not null default 'active' check (status in ('active','deprecated')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (jsonb_typeof(validation) = 'object'),
  check (nullif(btrim(description), '') is not null)
);

create table organization_saas_configurations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  configuration_code text not null references saas_configuration_definitions(code),
  value jsonb not null,
  update_reason text not null,
  updated_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, configuration_code),
  unique (id, organization_id),
  check (nullif(btrim(update_reason), '') is not null and length(update_reason) <= 500)
);

insert into saas_configuration_definitions(code,description,value_type,default_value,validation,tenant_editable) values
  ('tenant.feature.contractor_portal','contractor portal availability for the organization','boolean','true'::jsonb,'{}'::jsonb,false),
  ('tenant.feature.legal_workspace','legal workspace availability for the organization','boolean','true'::jsonb,'{}'::jsonb,false),
  ('tenant.feature.self_service_configuration','whether tenant administrators may edit approved self-service configuration','boolean','false'::jsonb,'{}'::jsonb,false),
  ('tenant.commercial_activation_allowed','provider-controlled gate that must be explicitly true before commercial activation','boolean','false'::jsonb,'{}'::jsonb,false),
  ('tenant.limits.active_contractors','maximum active contractor records included in the organization plan','integer','250'::jsonb,'{"minimum":1,"maximum":100000}'::jsonb,false),
  ('tenant.limits.monthly_usage_events','maximum metered usage events accepted per calendar month','integer','100000'::jsonb,'{"minimum":1,"maximum":100000000}'::jsonb,false),
  ('tenant.data_residency','approved data-residency region for the tenant control plane','text','"us"'::jsonb,'{"allowed_values":["us"]}'::jsonb,false),
  ('tenant.support_tier','commercial support tier','text','"standard"'::jsonb,'{"allowed_values":["standard","priority"]}'::jsonb,false),
  ('tenant.notification.operations_email','tenant-editable operations notification email address','text','""'::jsonb,'{"max_length":320}'::jsonb,true)
on conflict(code) do nothing;

create or replace function validate_saas_configuration_override()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  definition record;
  numeric_value numeric;
begin
  select * into definition
    from public.saas_configuration_definitions
   where code=NEW.configuration_code
     and status='active';
  if not found then
    raise exception 'unknown or deprecated SaaS configuration key';
  end if;

  if definition.value_type='boolean' and jsonb_typeof(NEW.value)<>'boolean' then
    raise exception 'SaaS configuration % requires a boolean value', NEW.configuration_code;
  end if;
  if definition.value_type='integer' then
    if jsonb_typeof(NEW.value)<>'number' then
      raise exception 'SaaS configuration % requires an integer value', NEW.configuration_code;
    end if;
    numeric_value := NEW.value::text::numeric;
    if numeric_value <> floor(numeric_value) then
      raise exception 'SaaS configuration % requires an integer value', NEW.configuration_code;
    end if;
    if definition.validation ? 'minimum' and numeric_value < (definition.validation->>'minimum')::numeric then
      raise exception 'SaaS configuration % is below its minimum', NEW.configuration_code;
    end if;
    if definition.validation ? 'maximum' and numeric_value > (definition.validation->>'maximum')::numeric then
      raise exception 'SaaS configuration % exceeds its maximum', NEW.configuration_code;
    end if;
  end if;
  if definition.value_type='text' then
    if jsonb_typeof(NEW.value)<>'string' then
      raise exception 'SaaS configuration % requires a text value', NEW.configuration_code;
    end if;
    if definition.validation ? 'max_length' and length(NEW.value #>> '{}') > (definition.validation->>'max_length')::integer then
      raise exception 'SaaS configuration % exceeds its maximum length', NEW.configuration_code;
    end if;
  end if;
  if definition.value_type='string_array' then
    if jsonb_typeof(NEW.value)<>'array' or exists(
      select 1 from jsonb_array_elements(NEW.value) as item(item_value)
       where jsonb_typeof(item.item_value)<>'string'
    ) then
      raise exception 'SaaS configuration % requires an array of strings', NEW.configuration_code;
    end if;
  end if;
  if definition.validation ? 'allowed_values' and not (definition.validation->'allowed_values' @> NEW.value) then
    raise exception 'SaaS configuration % value is outside the allowed set', NEW.configuration_code;
  end if;

  if app_actor_type()='contractor' or app_actor_type()='anonymous' then
    raise exception 'SaaS configuration cannot be written by contractor or anonymous actors';
  end if;
  if app_actor_type()='management' then
    if not definition.tenant_editable then
      raise exception 'SaaS configuration % is provider-controlled', NEW.configuration_code;
    end if;
    if NEW.updated_by is null or NEW.updated_by is distinct from public.app_current_user_id() then
      raise exception 'tenant SaaS configuration updates require the authenticated user context';
    end if;
  end if;
  if app_actor_type()='system' and TG_OP='UPDATE' and NEW.organization_id is distinct from OLD.organization_id then
    raise exception 'SaaS configuration organization is immutable';
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_saas_configuration_override_trigger on organization_saas_configurations;
create trigger validate_saas_configuration_override_trigger
before insert or update on organization_saas_configurations
for each row execute function validate_saas_configuration_override();

alter table saas_configuration_definitions enable row level security;
alter table saas_configuration_definitions force row level security;
create policy saas_configuration_definitions_read on saas_configuration_definitions
  for select using (app_actor_type() in ('system','management','contractor'));
create policy saas_configuration_definitions_system_write on saas_configuration_definitions
  for all using (app_actor_type() = 'system') with check (app_actor_type() = 'system');

alter table organization_saas_configurations enable row level security;
alter table organization_saas_configurations force row level security;
create policy organization_saas_configurations_management_read on organization_saas_configurations
  for select using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy organization_saas_configurations_management_insert on organization_saas_configurations
  for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy organization_saas_configurations_management_update on organization_saas_configurations
  for update using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));

create index organization_saas_configurations_org_idx on organization_saas_configurations(organization_id,configuration_code);
