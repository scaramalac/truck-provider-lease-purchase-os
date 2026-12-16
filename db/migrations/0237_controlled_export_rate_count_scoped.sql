-- Controlled-export rate counting as a governed SECURITY DEFINER function.
--
-- Fleet operations verified (heavy CI run 49708252453) that counting
-- controlled_export evidence through the raw systemDb context is
-- runtime-incompatible with the credential trust-lane boundary: production-like
-- request serving deliberately carries no DATABASE_URL_SYSTEM credential, so
-- every guarded export failed closed to 500. The adjudicated remediation is a
-- governed least-privilege SECURITY DEFINER function executable only by the
-- registered management/contractor request-runtime roles, following the
-- audit_insert_scoped precedent (0225/0226):
--
--   (1) actor class is derived only from the registered request-runtime
--       database role — callers cannot pass or forge an actor type;
--   (2) the counted actor is pinned to the transaction user context
--       (app.user_id), so a caller can count only its own cardinality;
--   (3) organization scope is validated against the transaction organization
--       context fail-closed;
--   (4) the window is bounded to a positive integer of minutes within one day;
--   (5) output is cardinality only — no rows, event content, or chain
--       material of any actor is exposed;
--   (6) EXECUTE is registered in runtime_security_definer_function_policy and
--       aligned atomically for exactly the management and contractor
--       request-runtime lanes.

create or replace function public.controlled_export_rate_count_scoped(
  p_organization_id uuid,
  p_actor_user_id uuid,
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
     and mapping.actor_class in ('management','contractor')
   limit 1;
  if v_actor_class is null then
    raise exception 'controlled export rate counting requires a registered management or contractor request-runtime credential';
  end if;
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'controlled export rate count organization scope does not match transaction organization context';
  end if;
  if p_actor_user_id is null or app_current_user_id() is distinct from p_actor_user_id then
    raise exception 'controlled export rate count actor scope does not match transaction user context';
  end if;
  if p_window_minutes is null or p_window_minutes <= 0 or p_window_minutes > 1440 then
    raise exception 'controlled export rate count window must be a positive integer of minutes within one day';
  end if;
  select count(*)::integer into v_count
    from audit_events
   where organization_id=p_organization_id
     and actor_user_id=p_actor_user_id
     and actor_type=v_actor_class
     and entity_type='controlled_export'
     and created_at > now() - make_interval(mins => p_window_minutes);
  return v_count;
end;
$$;

comment on function public.controlled_export_rate_count_scoped(uuid, uuid, integer)
  is 'Management/contractor scoped controlled-export rate counting. Derives actor class from the registered request-runtime database credential, pins the counted actor to the transaction user context and the organization to the transaction organization context, bounds the window, and returns cardinality only — no rows, event content, or chain material.';

revoke execute on function public.controlled_export_rate_count_scoped(uuid, uuid, integer) from public;

insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.controlled_export_rate_count_scoped(uuid, uuid, integer)',false,true,true,false,false,'controlled-export anti-exfiltration rate counting is cardinality-only, actor-pinned, and organization-scoped for exactly the lanes whose exports are guarded','0237')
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
end;
$$;

do $$
declare
  v_owner text := current_user;
begin
  if exists(
    select 1
      from pg_proc procedure_row
      join pg_namespace schema_row on schema_row.oid=procedure_row.pronamespace
      join pg_roles owner_role on owner_role.oid=procedure_row.proowner
     where schema_row.nspname='public'
       and procedure_row.proname='controlled_export_rate_count_scoped'
       and (not procedure_row.prosecdef or owner_role.rolname is distinct from v_owner)
  ) then
    raise exception 'controlled export rate count resolver must be a security-definer function owned by migration owner %', v_owner;
  end if;
  if not exists(
    select 1
      from public.runtime_security_definer_function_policy function_policy
     where function_policy.function_identity='public.controlled_export_rate_count_scoped(uuid, uuid, integer)'
  ) then
    raise exception 'controlled export rate count resolver must be registered in runtime_security_definer_function_policy';
  end if;
end;
$$;
