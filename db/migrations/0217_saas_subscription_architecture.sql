-- Phase 18 SaaS subscription architecture.
-- Plans are provider-controlled global catalog rows; tenant subscriptions remain organization-scoped.

create table saas_subscription_plans (
  code text primary key check (code ~ '^[a-z][a-z0-9_]{1,80}$'),
  name text not null,
  status text not null default 'draft' check (status in ('draft','available','retired')),
  billing_cadence text not null check (billing_cadence in ('monthly','annual','usage_based','custom')),
  base_price_cents integer not null default 0 check (base_price_cents >= 0),
  currency text not null default 'USD' check (currency = 'USD'),
  trial_days integer not null default 0 check (trial_days between 0 and 365),
  synthetic boolean not null default true,
  commercially_offered boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (nullif(btrim(name), '') is not null),
  check (not commercially_offered or status = 'available')
);

create table saas_plan_entitlements (
  plan_code text not null references saas_subscription_plans(code),
  entitlement_code text not null check (entitlement_code ~ '^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$'),
  entitlement_type text not null check (entitlement_type in ('feature','limit','support')),
  value jsonb not null,
  created_at timestamptz not null default now(),
  primary key (plan_code, entitlement_code)
);

create table organization_subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  plan_code text not null references saas_subscription_plans(code),
  status text not null default 'draft' check (status in ('draft','pending_commercial_review','approved_for_activation','trialing','active','suspended','cancelled','expired')),
  starts_on date not null default current_date,
  trial_ends_on date,
  ends_on date,
  billing_enabled boolean not null default false,
  payment_processor_customer_id text,
  commercial_activation_reference text,
  cancel_reason text,
  notes text,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id),
  unique (organization_id, plan_code, starts_on),
  check (trial_ends_on is null or trial_ends_on >= starts_on),
  check (ends_on is null or ends_on >= starts_on),
  check (commercial_activation_reference is null or (length(commercial_activation_reference) between 8 and 500 and commercial_activation_reference !~ '[[:cntrl:]]')),
  check (payment_processor_customer_id is null or (length(payment_processor_customer_id) between 8 and 255 and payment_processor_customer_id !~ '[[:cntrl:]]')),
  check (status <> 'cancelled' or nullif(btrim(coalesce(cancel_reason, '')), '') is not null)
);

create unique index organization_subscriptions_single_current_idx
  on organization_subscriptions(organization_id)
  where status in ('approved_for_activation','trialing','active','suspended');

create index organization_subscriptions_org_status_idx on organization_subscriptions(organization_id,status,starts_on);

insert into saas_subscription_plans(code,name,status,billing_cadence,base_price_cents,trial_days,synthetic,commercially_offered) values
  ('synthetic_pilot','Synthetic controlled pilot plan','available','monthly',0,30,true,false),
  ('synthetic_growth','Synthetic growth architecture plan','draft','usage_based',0,0,true,false)
on conflict(code) do nothing;

insert into saas_plan_entitlements(plan_code,entitlement_code,entitlement_type,value) values
  ('synthetic_pilot','tenant.feature.contractor_portal','feature','true'::jsonb),
  ('synthetic_pilot','tenant.feature.legal_workspace','feature','true'::jsonb),
  ('synthetic_pilot','tenant.limits.active_contractors','limit','250'::jsonb),
  ('synthetic_pilot','tenant.limits.monthly_usage_events','limit','100000'::jsonb),
  ('synthetic_pilot','tenant.support_tier','support','"standard"'::jsonb),
  ('synthetic_growth','tenant.feature.contractor_portal','feature','true'::jsonb),
  ('synthetic_growth','tenant.feature.legal_workspace','feature','true'::jsonb),
  ('synthetic_growth','tenant.limits.active_contractors','limit','1000'::jsonb),
  ('synthetic_growth','tenant.limits.monthly_usage_events','limit','1000000'::jsonb),
  ('synthetic_growth','tenant.support_tier','support','"priority"'::jsonb)
on conflict do nothing;

create or replace function validate_saas_subscription_lifecycle()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.billing_enabled or NEW.payment_processor_customer_id is not null then
    raise exception 'SaaS payment processing remains disabled; commercial billing requires a future approved migration';
  end if;

  if TG_OP='INSERT' then
    if app_actor_type()='management' and (NEW.created_by is null or NEW.created_by is distinct from public.app_current_user_id()) then
      raise exception 'subscription creation requires the authenticated user context';
    end if;
    if app_actor_type()<>'system' and NEW.status not in ('draft','pending_commercial_review') then
      raise exception 'tenant actors may only create draft or review-pending subscriptions';
    end if;
    if NEW.status in ('trialing','active') then
      if app_actor_type()<>'system' then
        raise exception 'subscription activation requires controlled system authority';
      end if;
      if nullif(btrim(coalesce(NEW.commercial_activation_reference, '')), '') is null then
        raise exception 'subscription activation requires a commercial activation reference';
      end if;
    end if;
    return NEW;
  end if;

  if NEW.organization_id is distinct from OLD.organization_id then
    raise exception 'subscription organization is immutable';
  end if;
  if NEW.plan_code is distinct from OLD.plan_code then
    raise exception 'subscription plan changes require a replacement subscription lineage';
  end if;
  if NEW.created_by is distinct from OLD.created_by then
    raise exception 'subscription creator is immutable';
  end if;

  if NEW.status is distinct from OLD.status then
    if not (
      (OLD.status='draft' and NEW.status in ('pending_commercial_review','cancelled')) or
      (OLD.status='pending_commercial_review' and NEW.status in ('approved_for_activation','cancelled')) or
      (OLD.status='approved_for_activation' and NEW.status in ('trialing','active','cancelled')) or
      (OLD.status='trialing' and NEW.status in ('active','expired','cancelled')) or
      (OLD.status='active' and NEW.status in ('suspended','cancelled','expired')) or
      (OLD.status='suspended' and NEW.status in ('active','cancelled'))
    ) then
      raise exception 'invalid SaaS subscription status transition from % to %', OLD.status, NEW.status;
    end if;

    if app_actor_type()='management' and not (
      (OLD.status='draft' and NEW.status in ('pending_commercial_review','cancelled')) or
      (OLD.status='pending_commercial_review' and NEW.status='cancelled')
    ) then
      raise exception 'tenant actors may only submit or cancel review-pending subscriptions';
    end if;
    if NEW.status in ('approved_for_activation','trialing','active','suspended') and app_actor_type()<>'system' then
      raise exception 'commercial subscription lifecycle transitions require controlled system authority';
    end if;
    if NEW.status in ('trialing','active') and nullif(btrim(coalesce(NEW.commercial_activation_reference, '')), '') is null then
      raise exception 'subscription activation requires a commercial activation reference';
    end if;
  end if;

  return NEW;
end;
$$;

drop trigger if exists validate_saas_subscription_lifecycle_trigger on organization_subscriptions;
create trigger validate_saas_subscription_lifecycle_trigger
before insert or update on organization_subscriptions
for each row execute function validate_saas_subscription_lifecycle();

alter table saas_subscription_plans enable row level security;
alter table saas_subscription_plans force row level security;
create policy saas_subscription_plans_read on saas_subscription_plans
  for select using (app_actor_type() in ('system','management','contractor'));
create policy saas_subscription_plans_system_write on saas_subscription_plans
  for all using (app_actor_type() = 'system') with check (app_actor_type() = 'system');

alter table saas_plan_entitlements enable row level security;
alter table saas_plan_entitlements force row level security;
create policy saas_plan_entitlements_read on saas_plan_entitlements
  for select using (app_actor_type() in ('system','management','contractor'));
create policy saas_plan_entitlements_system_write on saas_plan_entitlements
  for all using (app_actor_type() = 'system') with check (app_actor_type() = 'system');

alter table organization_subscriptions enable row level security;
alter table organization_subscriptions force row level security;
create policy organization_subscriptions_management_read on organization_subscriptions
  for select using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy organization_subscriptions_management_insert on organization_subscriptions
  for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy organization_subscriptions_management_update on organization_subscriptions
  for update using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
