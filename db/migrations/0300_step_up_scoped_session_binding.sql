-- 0300 — wave-2B tranche-1c: step-up scoped ceremony functions session-binding conversion.
--
-- Findings repaired (CTO wave-2B composition; arsen definer-pivot census Class B GUC-theater):
--   * step_up_record_attempt_scoped validated organization only against the caller-controlled
--     app.organization_id GUC and pinned the actor against app_current_user_id() — itself a
--     bare read of the caller-asserted app.user_id GUC (0147). At injection depth both GUCs are
--     attacker-controlled, so the consistency checks are theater: a bare management-lane
--     connection can write step-up attempt evidence rows for ANY user in ANY tenant — forging
--     failure series to trigger victim throttle lockouts (control inversion into a DoS
--     primitive) or forging success rows to reset genuine consecutive-failure series.
--   * step_up_recent_failure_count_scoped carries the same theater: cross-tenant/victim
--     throttle-cardinality probing at injection depth.
--
-- Conversion shape copies 0298/0299 (themselves copying the Class C reference
-- auth_select_session_organization): organization is validated against the server-side session
-- binding and the actor is pinned to the session-bound user — never to caller assertion. The
-- GUC consistency checks are retained as belt-and-suspenders app-layer bug detection exactly
-- as in 0299. Both functions are already management-lane-only at the actor-class plane, and
-- the management lane always carries a session in production, so post-validation resolution
-- is total.
--
-- Honest residual: unchanged from 0298 — session token hashes remain lane-readable through
-- direct auth_sessions grants until the visibility-narrowing tranche.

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
  perform public.app_validate_org_session_binding(p_organization_id);
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'step-up attempt organization scope does not match transaction organization context';
  end if;
  if p_user_id is null or public.app_session_bound_user_id() is distinct from p_user_id then
    raise exception 'step-up attempt actor scope does not match the session-bound user';
  end if;
  insert into auth_step_up_attempts(organization_id,user_id,action_class,success,throttled,failure_species)
  values(p_organization_id,p_user_id,p_action_class,coalesce(p_success,false),coalesce(p_throttled,false),p_failure_species)
  returning id into v_id;
  return v_id;
end;
$$;

comment on function public.step_up_record_attempt_scoped(uuid,uuid,text,boolean,boolean,text) is 'Governed step-up attempt evidence insertion (0293, session-binding conversion 0300): management-lane only, actor pinned to the session-bound user, organization validated against the server-side session binding. No direct-insert path exists for runtime lanes.';

drop function if exists public.step_up_recent_failure_count_scoped(uuid,uuid,integer);
-- The 3-param overload was dropped by 0294 when the oracle was re-keyed per action class;
-- an earlier revision of this migration re-created it in error. The drop above re-closes
-- that phantom overload; the conversion below targets the live 4-param 0294 signature.

create or replace function public.step_up_recent_failure_count_scoped(
  p_organization_id uuid,
  p_user_id uuid,
  p_action_class text,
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
  perform public.app_validate_org_session_binding(p_organization_id);
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'step-up failure count organization scope does not match transaction organization context';
  end if;
  if p_user_id is null or public.app_session_bound_user_id() is distinct from p_user_id then
    raise exception 'step-up failure count actor scope does not match the session-bound user';
  end if;
  if p_action_class is null or p_action_class not in ('financial_approval','legal_execution','administrative_configuration') then
    raise exception 'step-up failure count requires a registered privileged action class';
  end if;
  if p_window_minutes is null or p_window_minutes <= 0 or p_window_minutes > 1440 then
    raise exception 'step-up failure count window must be a positive integer of minutes within one day';
  end if;
  select count(*)::integer into v_count
    from auth_step_up_attempts attempt
   where attempt.organization_id=p_organization_id
     and attempt.user_id=p_user_id
     and attempt.action_class=p_action_class
     and attempt.success=false
     and attempt.throttled=false
     and attempt.created_at>now() - make_interval(mins => p_window_minutes)
     and attempt.created_at>coalesce((
       select max(success_attempt.created_at)
         from auth_step_up_attempts success_attempt
        where success_attempt.organization_id=p_organization_id
          and success_attempt.user_id=p_user_id
          and success_attempt.action_class=p_action_class
          and success_attempt.success=true
     ), '-infinity'::timestamptz);
  return v_count;
end;
$$;

comment on function public.step_up_recent_failure_count_scoped(uuid,uuid,text,integer) is 'Governed step-up consecutive-failure cardinality keyed per action class (0294 fairness-of-enforcement repair, session-binding conversion 0300): count-only, actor pinned to the session-bound user, organization validated against the server-side session binding, throttled-excluding.';
