-- Phase 18 cross-object SaaS activation and metering guardrails.
-- Commercial activation remains explicitly gated and unaudited payment processing remains disabled.

create or replace function validate_saas_activation_boundary()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  activation_allowed jsonb;
begin
  if NEW.status not in ('trialing','active') then
    return NEW;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('saas-activation:' || NEW.organization_id::text, 7919));

  select coalesce(cfg.value, definition.default_value) into activation_allowed
    from public.saas_configuration_definitions definition
    left join public.organization_saas_configurations cfg
      on cfg.configuration_code=definition.code
     and cfg.organization_id=NEW.organization_id
   where definition.code='tenant.commercial_activation_allowed';

  if activation_allowed is distinct from 'true'::jsonb then
    raise exception 'SaaS commercial activation requires provider-controlled tenant.commercial_activation_allowed=true';
  end if;

  if not exists(
    select 1 from public.organization_commercial_onboarding onboarding
     where onboarding.organization_id=NEW.organization_id
       and onboarding.state in ('ready_for_activation','activated')
  ) then
    raise exception 'SaaS subscription activation requires commercial onboarding ready_for_activation lineage';
  end if;

  if not exists(
    select 1 from public.saas_subscription_plans plan
     where plan.code=NEW.plan_code
       and plan.status='available'
  ) then
    raise exception 'SaaS subscription activation requires an available plan';
  end if;

  return NEW;
end;
$$;

drop trigger if exists validate_saas_activation_boundary_trigger on organization_subscriptions;
create trigger validate_saas_activation_boundary_trigger
before insert or update on organization_subscriptions
for each row execute function validate_saas_activation_boundary();

create or replace function validate_saas_onboarding_activation_boundary()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.state<>'activated' then
    return NEW;
  end if;

  if not exists(
    select 1 from public.organization_subscriptions subscription
     where subscription.organization_id=NEW.organization_id
       and subscription.status in ('trialing','active')
       and subscription.commercial_activation_reference=NEW.commercial_activation_reference
  ) then
    raise exception 'commercial onboarding activation requires a matching active or trialing SaaS subscription';
  end if;

  return NEW;
end;
$$;

drop trigger if exists validate_saas_onboarding_activation_boundary_trigger on organization_commercial_onboarding;
create trigger validate_saas_onboarding_activation_boundary_trigger
before insert or update on organization_commercial_onboarding
for each row execute function validate_saas_onboarding_activation_boundary();

create or replace function validate_saas_activation_configuration_boundary()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.configuration_code='tenant.commercial_activation_allowed'
    and NEW.value is distinct from 'true'::jsonb
  then
    perform pg_advisory_xact_lock(hashtextextended('saas-activation:' || NEW.organization_id::text, 7919));
    if exists(
      select 1 from public.organization_subscriptions subscription
       where subscription.organization_id=NEW.organization_id
         and subscription.status in ('trialing','active')
    ) then
      raise exception 'commercial activation cannot be disabled while a tenant subscription is active or trialing';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_saas_activation_configuration_boundary_trigger on organization_saas_configurations;
create trigger validate_saas_activation_configuration_boundary_trigger
before insert or update on organization_saas_configurations
for each row execute function validate_saas_activation_configuration_boundary();

create or replace function validate_saas_usage_volume_boundary()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  configured_limit jsonb;
  monthly_limit integer;
  existing_events integer;
  month_start date;
begin
  select coalesce(cfg.value, definition.default_value) into configured_limit
    from public.saas_configuration_definitions definition
    left join public.organization_saas_configurations cfg
      on cfg.configuration_code=definition.code
     and cfg.organization_id=NEW.organization_id
   where definition.code='tenant.limits.monthly_usage_events';

  monthly_limit := coalesce(configured_limit::text::integer, 0);
  month_start := date_trunc('month', NEW.usage_date)::date;

  perform pg_advisory_xact_lock(hashtextextended(NEW.organization_id::text || ':' || month_start::text, 7919));

  if exists(
    select 1 from public.saas_usage_events events
     where events.organization_id=NEW.organization_id
       and events.metric_code=NEW.metric_code
       and events.idempotency_key=NEW.idempotency_key
  ) then
    return NEW;
  end if;

  select count(*) into existing_events
    from public.saas_usage_events events
   where events.organization_id=NEW.organization_id
     and events.usage_date >= month_start
     and events.usage_date < month_start + interval '1 month';

  if monthly_limit > 0 and existing_events >= monthly_limit then
    raise exception 'SaaS monthly usage-event limit exhausted for organization';
  end if;

  return NEW;
end;
$$;

drop trigger if exists validate_saas_usage_volume_boundary_trigger on saas_usage_events;
create trigger validate_saas_usage_volume_boundary_trigger
before insert on saas_usage_events
for each row execute function validate_saas_usage_volume_boundary();

create or replace function saas_effective_configuration(p_organization_id uuid)
returns table(
  configuration_code text,
  effective_value jsonb,
  is_organization_override boolean,
  tenant_editable boolean,
  value_type text
)
language plpgsql
stable
security invoker
set search_path = pg_catalog, public
as $$
begin
  if not (
    app_actor_type()='system'
    or (app_actor_type()='management' and p_organization_id = app_current_organization_id())
  ) then
    raise exception 'SaaS effective configuration requires system authority or the authenticated organization context';
  end if;

  return query
  select definition.code,
         coalesce(cfg.value, definition.default_value),
         cfg.value is not null,
         definition.tenant_editable,
         definition.value_type
    from public.saas_configuration_definitions definition
    left join public.organization_saas_configurations cfg
      on cfg.configuration_code=definition.code
     and cfg.organization_id=p_organization_id
   where definition.status='active'
   order by definition.code;
end;
$$;

revoke all on function saas_effective_configuration(uuid) from public;
grant execute on function saas_effective_configuration(uuid) to public;
