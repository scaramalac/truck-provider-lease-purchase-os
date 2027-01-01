-- 0301 — wave-2B tranche-1d: controlled_export_rate_count_scoped session-binding conversion.
--
-- Same GUC-theater genus as the tranche-1/1b/1c conversions: the anti-exfiltration rate
-- oracle validated organization only against the caller-controlled app.organization_id GUC
-- and pinned the counted actor against app_current_user_id() — itself a bare read of the
-- caller-asserted app.user_id GUC (0147). At injection depth a bare management or contractor
-- lane connection could count arbitrary users' controlled-export cardinality in any tenant:
-- the anti-exfiltration control itself becomes a cross-tenant reconnaissance oracle
-- (measuring victim export activity cardinality) and the self-pinning texture is theater.
--
-- Conversion copies the 0298/0299/0300 shape: organization validated against the server-side
-- session binding, actor pinned to the session-bound user, GUC checks retained as
-- belt-and-suspenders app-layer bug detection. Both request lanes carry sessions in
-- production, so post-validation resolution is total. Honest residual unchanged from 0298.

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
  perform public.app_validate_org_session_binding(p_organization_id);
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'controlled export rate count organization scope does not match transaction organization context';
  end if;
  if p_actor_user_id is null or public.app_session_bound_user_id() is distinct from p_actor_user_id then
    raise exception 'controlled export rate count actor scope does not match the session-bound user';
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
  is 'Management/contractor scoped controlled-export rate counting (0237, session-binding conversion 0301): cardinality-only, actor pinned to the session-bound user, organization validated against the server-side session binding, window bounded.';
