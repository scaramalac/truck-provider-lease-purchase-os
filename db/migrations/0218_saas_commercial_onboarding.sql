-- Phase 18 SaaS commercial onboarding workflow state.
-- The workflow is evidence-oriented and does not itself activate commercial service.

create table organization_commercial_onboarding (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  state text not null default 'tenant_created' check (state in ('tenant_created','configuration_in_progress','commercial_review','security_review','ready_for_activation','activated','suspended','abandoned')),
  commercial_model text not null default 'controlled_pilot' check (commercial_model in ('controlled_pilot','direct_sales','self_service','partner')),
  synthetic boolean not null default true,
  owner_user_id uuid references users(id),
  company_profile jsonb not null default '{}'::jsonb,
  commercial_activation_reference text,
  state_reason text,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id),
  check (jsonb_typeof(company_profile) = 'object'),
  check (commercial_activation_reference is null or (length(commercial_activation_reference) between 8 and 500 and commercial_activation_reference !~ '[[:cntrl:]]')),
  check (state <> 'activated' or closed_at is not null),
  check (state not in ('suspended','abandoned','activated') or nullif(btrim(coalesce(state_reason, '')), '') is not null)
);

create unique index organization_commercial_onboarding_single_open_idx
  on organization_commercial_onboarding(organization_id)
  where state not in ('activated','abandoned');

create index organization_commercial_onboarding_org_state_idx on organization_commercial_onboarding(organization_id,state,opened_at);

create table organization_commercial_onboarding_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  onboarding_id uuid not null,
  event_type text not null check (event_type in ('opened','state_changed','note_added','activation_blocked','activation_completed','abandoned')),
  actor_user_id uuid references users(id),
  event_payload_hash text not null check (event_payload_hash ~ '^[0-9a-f]{64}$'),
  event_reason text,
  created_at timestamptz not null default now(),
  foreign key (onboarding_id, organization_id) references organization_commercial_onboarding(id, organization_id),
  unique (id, organization_id),
  check (event_reason is null or length(event_reason) <= 500)
);

create index organization_commercial_onboarding_events_idx on organization_commercial_onboarding_events(organization_id,onboarding_id,created_at);

create or replace function validate_saas_commercial_onboarding()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if jsonb_typeof(NEW.company_profile)<>'object' then
    raise exception 'commercial onboarding company profile must be an object';
  end if;

  if TG_OP='INSERT' then
    if app_actor_type()='management' and (NEW.owner_user_id is null or NEW.owner_user_id is distinct from public.app_current_user_id()) then
      raise exception 'commercial onboarding creation requires the authenticated user context';
    end if;
    if app_actor_type()<>'system' and NEW.state<>'tenant_created' then
      raise exception 'tenant actors may only open onboarding in tenant_created state';
    end if;
    return NEW;
  end if;

  if NEW.organization_id is distinct from OLD.organization_id then
    raise exception 'commercial onboarding organization is immutable';
  end if;
  if NEW.owner_user_id is distinct from OLD.owner_user_id then
    raise exception 'commercial onboarding owner is immutable once opened';
  end if;

  if NEW.state is distinct from OLD.state then
    if OLD.state in ('activated','abandoned') then
      raise exception 'terminal commercial onboarding states cannot transition';
    end if;
    if not (
      (OLD.state='tenant_created' and NEW.state in ('configuration_in_progress','commercial_review','abandoned')) or
      (OLD.state='configuration_in_progress' and NEW.state in ('commercial_review','security_review','abandoned')) or
      (OLD.state='commercial_review' and NEW.state in ('security_review','ready_for_activation','suspended','abandoned')) or
      (OLD.state='security_review' and NEW.state in ('ready_for_activation','suspended','abandoned')) or
      (OLD.state='ready_for_activation' and NEW.state in ('activated','suspended','abandoned')) or
      (OLD.state='suspended' and NEW.state in ('commercial_review','abandoned'))
    ) then
      raise exception 'invalid commercial onboarding transition from % to %', OLD.state, NEW.state;
    end if;

    if app_actor_type()='management' and not (
      NEW.state='abandoned'
      or (OLD.state='tenant_created' and NEW.state in ('configuration_in_progress','commercial_review'))
      or (OLD.state='configuration_in_progress' and NEW.state='commercial_review')
    ) then
      raise exception 'tenant actors may only progress early onboarding states or abandon onboarding';
    end if;
    if NEW.state in ('security_review','ready_for_activation','activated','suspended') and app_actor_type()<>'system' then
      raise exception 'commercial activation workflow transitions require controlled system authority';
    end if;
    if NEW.state='activated' then
      if app_actor_type()<>'system' then
        raise exception 'commercial onboarding activation requires controlled system authority';
      end if;
      if nullif(btrim(coalesce(NEW.commercial_activation_reference, '')), '') is null then
        raise exception 'commercial onboarding activation requires a commercial activation reference';
      end if;
      if NEW.closed_at is null then
        raise exception 'commercial onboarding activation requires closure timestamp';
      end if;
    end if;
  end if;

  return NEW;
end;
$$;

drop trigger if exists validate_saas_commercial_onboarding_trigger on organization_commercial_onboarding;
create trigger validate_saas_commercial_onboarding_trigger
before insert or update on organization_commercial_onboarding
for each row execute function validate_saas_commercial_onboarding();

create or replace function validate_saas_onboarding_event_actor()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if app_actor_type()='management' and (NEW.actor_user_id is null or NEW.actor_user_id is distinct from public.app_current_user_id()) then
    raise exception 'commercial onboarding event actor must match the authenticated user context';
  end if;
  if app_actor_type() in ('contractor','anonymous') then
    raise exception 'commercial onboarding events require controlled management or system authority';
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_saas_onboarding_event_actor_trigger on organization_commercial_onboarding_events;
create trigger validate_saas_onboarding_event_actor_trigger
before insert on organization_commercial_onboarding_events
for each row execute function validate_saas_onboarding_event_actor();

drop trigger if exists organization_commercial_onboarding_events_append_only on organization_commercial_onboarding_events;
create trigger organization_commercial_onboarding_events_append_only
before update or delete on organization_commercial_onboarding_events
for each row execute function prevent_update_delete();

alter table organization_commercial_onboarding enable row level security;
alter table organization_commercial_onboarding force row level security;
create policy organization_commercial_onboarding_management_read on organization_commercial_onboarding
  for select using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy organization_commercial_onboarding_management_insert on organization_commercial_onboarding
  for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy organization_commercial_onboarding_management_update on organization_commercial_onboarding
  for update using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));

alter table organization_commercial_onboarding_events enable row level security;
alter table organization_commercial_onboarding_events force row level security;
create policy organization_commercial_onboarding_events_management_read on organization_commercial_onboarding_events
  for select using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy organization_commercial_onboarding_events_actor_insert on organization_commercial_onboarding_events
  for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
