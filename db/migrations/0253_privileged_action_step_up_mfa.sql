-- R-4: privileged-action step-up MFA enforcement-point machinery.
-- Enrollment-time MFA alone does not pin WHEN privileged actors must present fresh
-- MFA. This migration implements step-up verification records carrying action-class,
-- timestamp and MFA-method, a policy registry binding freshness windows per action
-- class, and the enforcement oracle consumed before privileged action completion.

create table privileged_action_step_up_policies (
  action_class text primary key,
  freshness_window_seconds integer not null check (freshness_window_seconds > 0),
  description text not null
);

-- Exact window values: product/legal decision bound by probe R4-STALE.
-- financial approval: 10 minutes; legal execution: 5 minutes; administrative configuration: 15 minutes.
insert into privileged_action_step_up_policies(action_class, freshness_window_seconds, description) values
  ('financial_approval', 600, 'Financial approval actions (settlement approval, disbursement approval)'),
  ('legal_execution', 300, 'Legal execution actions (manual execution verification, execution-critical certification)'),
  ('administrative_configuration', 900, 'Administrative configuration actions (user administration, integration configuration)');

create table privileged_step_up_verifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  user_id uuid not null references users(id),
  action_class text not null references privileged_action_step_up_policies(action_class),
  mfa_method text not null check (mfa_method in ('totp')),
  verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index privileged_step_up_verifications_user_class_time
  on privileged_step_up_verifications(organization_id, user_id, action_class, verified_at desc);

-- Append-only: step-up records are evidence, never rewritten.
create or replace function reject_privileged_step_up_mutation()
returns trigger language plpgsql as $$
begin
  raise exception 'privileged step-up verification records are append-only';
end;
$$;
create trigger privileged_step_up_no_update before update on privileged_step_up_verifications
  for each row execute function reject_privileged_step_up_mutation();
create trigger privileged_step_up_no_delete before delete on privileged_step_up_verifications
  for each row execute function reject_privileged_step_up_mutation();

create or replace function record_privileged_step_up(p_organization_id uuid, p_user_id uuid, p_action_class text, p_mfa_method text)
returns uuid language plpgsql as $$
declare v_id uuid;
begin
  insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method)
  values (p_organization_id, p_user_id, p_action_class, p_mfa_method)
  returning id into v_id;
  return v_id;
end;
$$;

-- Enforcement oracle: raises unless a verification exists within the policy window.
create or replace function assert_privileged_step_up(p_organization_id uuid, p_user_id uuid, p_action_class text)
returns void language plpgsql as $$
declare v_window integer;
declare v_fresh timestamptz;
begin
  select freshness_window_seconds into v_window
    from privileged_action_step_up_policies where action_class = p_action_class;
  if v_window is null then
    raise exception 'privileged action step-up required: unknown action class %', p_action_class;
  end if;
  select max(verified_at) into v_fresh
    from privileged_step_up_verifications
   where organization_id = p_organization_id and user_id = p_user_id and action_class = p_action_class;
  if v_fresh is null then
    raise exception 'privileged action step-up required: no % verification recorded', p_action_class;
  end if;
  if v_fresh < now() - make_interval(secs => v_window) then
    raise exception 'privileged action step-up stale: % verification older than % seconds', p_action_class, v_window;
  end if;
end;
$$;

insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,actor_class,privilege_mode,rationale,'0253'
  from (
    values
      ('privileged_action_step_up_policies','management','read_only'),
      ('privileged_action_step_up_policies','contractor','read_only'),
      ('privileged_action_step_up_policies','system','read_only'),
      ('privileged_action_step_up_policies','anonymous','no_access'),
      ('privileged_step_up_verifications','management','append_only'),
      ('privileged_step_up_verifications','contractor','no_access'),
      ('privileged_step_up_verifications','system','append_only'),
      ('privileged_step_up_verifications','anonymous','no_access')
  ) rows(table_name,actor_class,privilege_mode)
  cross join lateral (
    values ('R-4 step-up verification records are append-only MFA evidence; policy registry is migration-maintained read-only metadata')
  ) rationale(rationale)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

grant select on privileged_action_step_up_policies to lpos_runtime_system, lpos_runtime_management, lpos_runtime_anonymous, lpos_runtime_contractor;
grant select, insert on privileged_step_up_verifications to lpos_runtime_system;
grant select on privileged_step_up_verifications to lpos_runtime_management;
