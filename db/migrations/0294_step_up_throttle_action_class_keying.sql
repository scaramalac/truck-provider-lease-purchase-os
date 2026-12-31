-- 0294 step-up throttle pool-keying fairness repair: the consecutive-failure
-- count is keyed per action class, not per user across all classes.
--
-- Defect (arman pool-keying refinement 2026-12-30, endorsed by compliance as a
-- fairness-of-enforcement requirement): 0293's throttle counted failures per
-- user regardless of action class. Cross-class pooling lets grinding one
-- ceremony class (e.g. financial_approval) burn the budget of unrelated senior
-- acts (legal_execution, administrative_configuration) — an availability
-- self-attack converting the security control into a denial-of-service
-- instrument against the operator's own governance cadence. Enforcement must
-- be attributable to the attack's actual target, or the control redistributes
-- the attack's cost onto innocent ceremonies.
--
-- Repair: the count function gains the action-class parameter and filters the
-- consecutive series to the class under attack. The evidence table already
-- carries action_class occurrence-exactly (0293) — no schema change, no
-- evidence-shape change, no re-anchoring semantics change (throttled rows
-- remain excluded; success in the SAME class resets that class's series —
-- success in another class does not, because it evidences nothing about the
-- class under attack).
--
-- Signature change discipline: the superseded three-parameter function is
-- dropped and its policy registration withdrawn in the same migration; the
-- four-parameter replacement is registered, revoked from public, aligned, and
-- guard-verified. 0293 is unmerged chain-adjacent texture — the replacement
-- lands in insertion-only sequence exactly as the estate's function-evolution
-- pattern requires.

drop function if exists public.step_up_recent_failure_count_scoped(uuid,uuid,integer);

delete from runtime_security_definer_function_policy
 where function_identity='public.step_up_recent_failure_count_scoped(uuid, uuid, integer)';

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
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'step-up failure count organization scope does not match transaction organization context';
  end if;
  if p_user_id is null or app_current_user_id() is distinct from p_user_id then
    raise exception 'step-up failure count actor scope does not match transaction user context';
  end if;
  if p_action_class is null or p_action_class not in ('financial_approval','legal_execution','administrative_configuration') then
    raise exception 'step-up failure count requires a registered privileged action class';
  end if;
  if p_window_minutes is null or p_window_minutes <= 0 or p_window_minutes > 1440 then
    raise exception 'step-up failure count window must be a positive integer of minutes within one day';
  end if;
  -- consecutive non-throttled failures IN THE SAME ACTION CLASS within the
  -- window since the latest success IN THAT CLASS: throttled rows never count
  -- (no-re-anchoring), and a success resets exactly the series it evidences.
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

comment on function public.step_up_recent_failure_count_scoped(uuid,uuid,text,integer) is 'Governed step-up consecutive-failure cardinality keyed per action class (0294 fairness-of-enforcement repair): grinding one ceremony class cannot burn the budget of unrelated senior acts; throttled rows excluded; success resets exactly the class series it evidences; cardinality only, actor-pinned, organization-scoped.';

revoke execute on function public.step_up_recent_failure_count_scoped(uuid,uuid,text,integer) from public;

insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.step_up_recent_failure_count_scoped(uuid, uuid, text, integer)',false,true,false,false,false,'step-up throttle cardinality is keyed per action class (fairness-of-enforcement: enforcement attributable to the attack target), count-only, actor-pinned, organization-scoped for exactly the management lane whose ceremonies are guarded','0294')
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
  if not exists(select 1 from public.runtime_security_definer_function_policy where function_identity='public.step_up_recent_failure_count_scoped(uuid, uuid, text, integer)') then
    raise exception 'per-class step-up failure count resolver must be registered in runtime_security_definer_function_policy';
  end if;
  if exists(select 1 from public.runtime_security_definer_function_policy where function_identity='public.step_up_recent_failure_count_scoped(uuid, uuid, integer)') then
    raise exception 'superseded cross-class failure count resolver registration must be withdrawn';
  end if;
end
$$;
