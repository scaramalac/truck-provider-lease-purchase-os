-- 0293 step-up ceremony audit-darkness repair: failure and throttled attempts
-- are recorded without re-anchoring the throttle window (CTO refusal-legibility
-- estate doctrine 2026-12-30, binding — darkness instances at any plane are
-- violations of standing doctrine; SR-SU-1..5 atoms pre-registered by
-- security-reviewer 2026-12-29).
--
-- Defect (byte-verified at lib/actions/step-up.ts pre-repair): the ceremony
-- plane wrote evidence only on success. null-step failures redirected with
-- zero audit row, zero throttle, zero attempt counting; ceremony rejections
-- (including consumed-step replay probes — unambiguous adversarial signal)
-- were swallowed by the catch path evidence-silent. The importance-correlation
-- held exactly as at pre-0288 login: the higher the stakes of the protected
-- action, the darker the attack evidence.
--
-- Repair shape mirrors the ratified 0288 login template at the ceremony plane:
--   (1) every attempt outcome is recorded — success, failure with species
--       discrimination, and throttled refusal — in a dedicated evidence table
--       the runtime lanes cannot write directly;
--   (2) throttled rows are audit evidence only: the consecutive-failure count
--       excludes them, so sustained pressure cannot self-sustain a victim's
--       lockout (no-re-anchoring preservation constraint, lockout-DoS bound
--       byte-identical in kind to 0288);
--   (3) throttled attempts never reach the ceremony — the monotonic OTP step
--       is never consumed by a refused attempt (SR-SU-3 satisfied structurally);
--   (4) writes execute only through governed SECURITY DEFINER functions that
--       derive actor lane from the registered runtime role, pin the actor to
--       the transaction user context, and validate organization scope
--       fail-closed — the audit_insert_scoped / controlled_export_rate_count
--       governance pattern exactly.

create table if not exists auth_step_up_attempts (
  id uuid not null default gen_random_uuid() primary key,
  organization_id uuid not null references organizations(id),
  user_id uuid not null references users(id),
  action_class text not null check (action_class in ('financial_approval','legal_execution','administrative_configuration')),
  success boolean not null,
  throttled boolean not null default false,
  failure_species text check (failure_species is null or failure_species in ('invalid_code','replayed_or_consumed','ceremony_refused')),
  created_at timestamptz not null default now(),
  check (success or failure_species is not null or throttled),
  check ((not success) or failure_species is null)
);

comment on table auth_step_up_attempts is 'Step-up ceremony attempt evidence (0293): every ceremony outcome recorded — success, species-discriminated failure, throttled refusal. Throttled rows never count toward throttle anchoring, so sustained attack pressure cannot extend a victim lockout. Write path is exclusively the governed definer; runtime lanes hold no direct grants.';

create index if not exists auth_step_up_attempts_user_created on auth_step_up_attempts(user_id, created_at);
create index if not exists auth_step_up_attempts_org_created on auth_step_up_attempts(organization_id, created_at);

-- Registry classification: attempt rows are append-only security evidence.
-- Management read_only with organization-scoped RLS — the evidence exists for
-- defenders to read attack pressure against their own organization's privileged
-- plane; write depth serves no legitimate runtime flow (writes are definer-only).
insert into runtime_table_privilege_policy (table_name, actor_class, privilege_mode, rationale, migration_version)
values
  ('auth_step_up_attempts','anonymous','no_access','step-up ceremony attempt evidence is tenant-scoped security evidence; anonymous actors have no access','0293'),
  ('auth_step_up_attempts','contractor','no_access','step-up ceremonies are a management-plane artifact; no legitimate contractor flow reads or writes attempt evidence','0293'),
  ('auth_step_up_attempts','management','read_only','defenders read attack pressure against their own organization''s privileged plane; writes execute exclusively through the governed definer','0293'),
  ('auth_step_up_attempts','system','append_only','attempt rows are append-only security evidence; derivation and enforcement never mutate','0293')
on conflict (table_name, actor_class) do nothing;

alter table auth_step_up_attempts enable row level security;

create policy auth_step_up_attempts_management_org_read on auth_step_up_attempts
  for select
  using (public.app_actor_type() = 'management' and organization_id = public.app_current_organization_id());

-- Append-only discipline: no update/delete grants are ever issued; rows are
-- evidence, immutable by construction exactly as audit_events.

create or replace function public.step_up_record_attempt_scoped(
  p_organization_id uuid,
  p_user_id uuid,
  p_action_class text,
  p_success boolean,
  p_throttled boolean,
  p_failure_species text
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor_class text;
  v_id uuid;
begin
  select mapping.actor_class into v_actor_class
    from runtime_actor_role_policy mapping
   where mapping.role_name=session_user
     and mapping.enabled
     and mapping.lane='request_runtime'
     and mapping.actor_class='management'
   limit 1;
  if v_actor_class is null then
    raise exception 'step-up attempt recording requires a registered management request-runtime credential';
  end if;
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'step-up attempt organization scope does not match transaction organization context';
  end if;
  if p_user_id is null or app_current_user_id() is distinct from p_user_id then
    raise exception 'step-up attempt actor scope does not match transaction user context';
  end if;
  insert into auth_step_up_attempts(organization_id,user_id,action_class,success,throttled,failure_species)
  values(p_organization_id,p_user_id,p_action_class,coalesce(p_success,false),coalesce(p_throttled,false),p_failure_species)
  returning id into v_id;
  return v_id;
end;
$$;

comment on function public.step_up_record_attempt_scoped(uuid,uuid,text,boolean,boolean,text) is 'Governed step-up attempt evidence insertion (0293): management-lane only, actor pinned to transaction user context, organization scope validated fail-closed. No direct-insert path exists for runtime lanes.';

create or replace function public.step_up_recent_failure_count_scoped(
  p_organization_id uuid,
  p_user_id uuid,
  p_window_minutes integer
)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor_class text;
  v_count integer;
begin
  select mapping.actor_class into v_actor_class
    from runtime_actor_role_policy mapping
   where mapping.role_name=session_user
     and mapping.enabled
     and mapping.lane='request_runtime'
     and mapping.actor_class='management'
   limit 1;
  if v_actor_class is null then
    raise exception 'step-up failure counting requires a registered management request-runtime credential';
  end if;
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'step-up failure count organization scope does not match transaction organization context';
  end if;
  if p_user_id is null or app_current_user_id() is distinct from p_user_id then
    raise exception 'step-up failure count actor scope does not match transaction user context';
  end if;
  if p_window_minutes is null or p_window_minutes <= 0 or p_window_minutes > 1440 then
    raise exception 'step-up failure count window must be a positive integer of minutes within one day';
  end if;
  -- consecutive non-throttled failures within the window since the latest
  -- success: throttled rows never count (no-re-anchoring), and a successful
  -- ceremony resets the consecutive series exactly as at login.
  select count(*)::integer into v_count
    from auth_step_up_attempts attempt
   where attempt.organization_id=p_organization_id
     and attempt.user_id=p_user_id
     and attempt.success=false
     and attempt.throttled=false
     and attempt.created_at>now() - make_interval(mins => p_window_minutes)
     and attempt.created_at>coalesce((
       select max(success_attempt.created_at)
         from auth_step_up_attempts success_attempt
        where success_attempt.organization_id=p_organization_id
          and success_attempt.user_id=p_user_id
          and success_attempt.success=true
     ), '-infinity'::timestamptz);
  return v_count;
end;
$$;

comment on function public.step_up_recent_failure_count_scoped(uuid,uuid,integer) is 'Governed step-up consecutive-failure cardinality (0293): excludes throttled rows so attack pressure cannot self-sustain a lockout; resets at latest success; cardinality only, no rows or content exposed.';

revoke execute on function public.step_up_record_attempt_scoped(uuid,uuid,text,boolean,boolean,text) from public;
revoke execute on function public.step_up_recent_failure_count_scoped(uuid,uuid,integer) from public;

insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.step_up_record_attempt_scoped(uuid, uuid, text, boolean, boolean, text)',false,true,false,false,false,'step-up ceremony attempt evidence insertion is actor-pinned and organization-scoped for exactly the management lane whose ceremonies are guarded','0293'),
  ('public.step_up_recent_failure_count_scoped(uuid, uuid, integer)',false,true,false,false,false,'step-up throttle cardinality is count-only, actor-pinned, organization-scoped, and throttled-excluding for exactly the management lane whose ceremonies are guarded','0293')
on conflict(function_identity) do nothing;

do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end
$$;

do $$
begin
  if not exists(select 1 from public.runtime_security_definer_function_policy where function_identity='public.step_up_record_attempt_scoped(uuid, uuid, text, boolean, boolean, text)') then
    raise exception 'step-up attempt recorder must be registered in runtime_security_definer_function_policy';
  end if;
  if not exists(select 1 from public.runtime_security_definer_function_policy where function_identity='public.step_up_recent_failure_count_scoped(uuid, uuid, integer)') then
    raise exception 'step-up failure count resolver must be registered in runtime_security_definer_function_policy';
  end if;
end
$$;
