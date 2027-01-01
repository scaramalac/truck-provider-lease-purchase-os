-- 0298 — wave-2B tranche 1: definer session-binding conversion for the execution-proven pivot surfaces.
--
-- Findings repaired (CTO wave-2B composition adjudication 2026-12-31, PAT deltas 733/734/735/738):
--   * settlement_negative_balance_outstanding trusted caller-asserted p_organization_id with zero
--     validation — a bare contractor-lane connection with no context read cross-tenant recovery
--     posture (execution-proven, 59102 cents measured in-estate; 64102 cents re-measured on the
--     tranche scratch chain).
--   * record_enforcement_flash trusted caller-asserted organization AND derived actor attribution
--     from the self-asserted app.user_id GUC — fully synthetic authorship execution-proven: a forged
--     enforcement-flash row naming ANY user was committed in a victim tenant through a bare
--     contractor-lane connection.
--
-- Conversion shape copies the in-estate Class C reference (auth_select_session_organization,
-- 0225/0287): identity and organization context are derived from the server-side session binding —
-- the session token hash resolves the session row, and the caller-asserted organization must match
-- the session's selected organization. The validation is extension-not-invention: the estate
-- already carries the correct shape in the auth control plane; this migration extends it into the
-- governed definer plane.
--
-- Actor-class policy:
--   * system lane (incl. migration owner) — server-internal machinery; lane containment is the
--     boundary and no session exists, so validation passes without a session. Posting chains,
--     sweeps and migration fixtures are unaffected.
--   * management / contractor request lanes — require a session token hash GUC resolving to an
--     unexpired, unrevoked session of an active user, and the asserted organization must match the
--     session-bound organization. Anything else refuses.
--   * anonymous lane — no authenticated session can ever exist, so every org-scoped validation
--     refuses by construction.
--
-- Honest residual (registered, later-tranche dependency): session token hashes remain readable to
-- runtime lanes through direct auth_sessions grants today (the anonymous-lane login flow inserts
-- sessions through direct SQL). An injection-depth adversary could therefore read a victim's token
-- hash and assert it. Full strength arrives when auth_sessions visibility is narrowed behind
-- governed definers in a later tranche; this tranche already closes the zero-context pivot and
-- binds attribution to the session rather than to caller assertion.
--
-- Paired-plane census (measurement-order doctrine: registry first): enforcement_flashes,
-- settlement_negative_balances and settlement_negative_balance_write_offs already carry narrowed
-- registry rows (read_only / append_only / mutable_no_delete per lane, no_access for anonymous) —
-- the bare-table plane of these surfaces is NOT exposed. The definer pivot was the sole surviving
-- exposure on these surfaces, so the definer conversion IS the paired repair for them.

-- Session-binding resolution helpers. Both are safe to expose to every runtime lane: they resolve
-- only the caller's OWN asserted token hash against the server-side session table, and knowledge
-- of a valid token hash is the authentication secret itself. They never accept an organization or
-- user parameter, so they cannot be steered cross-tenant.

create or replace function public.app_session_bound_organization_id()
returns uuid
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
declare
  v_token text := nullif(current_setting('app.session_token_hash', true), '');
  v_organization_id uuid;
begin
  if v_token is null then
    return null;
  end if;
  select s.selected_organization_id into v_organization_id
    from auth_sessions s
    join users u on u.id = s.user_id
   where s.session_token_hash = v_token
     and s.revoked_at is null
     and s.expires_at > now()
     and u.status = 'active'
   limit 1;
  return v_organization_id;
end;
$$;

comment on function public.app_session_bound_organization_id() is
  'Resolves the organization selected inside the server-side session identified by the app.session_token_hash transaction GUC; null when no valid session binding exists. Never trusts caller-asserted organization context.';

create or replace function public.app_session_bound_user_id()
returns uuid
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
declare
  v_token text := nullif(current_setting('app.session_token_hash', true), '');
  v_user_id uuid;
begin
  if v_token is null then
    return null;
  end if;
  select s.user_id into v_user_id
    from auth_sessions s
    join users u on u.id = s.user_id
   where s.session_token_hash = v_token
     and s.revoked_at is null
     and s.expires_at > now()
     and u.status = 'active'
   limit 1;
  return v_user_id;
end;
$$;

comment on function public.app_session_bound_user_id() is
  'Resolves the user identity inside the server-side session identified by the app.session_token_hash transaction GUC; null when no valid session binding exists. Replaces self-asserted app.user_id attribution inside governed definers.';

create or replace function public.app_validate_org_session_binding(p_organization_id uuid)
returns void
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor text := public.app_session_actor_type();
  v_bound uuid;
begin
  if v_actor = 'system' then
    return;
  end if;
  v_bound := public.app_session_bound_organization_id();
  if v_bound is null then
    raise exception 'organization-scoped governed function requires a session-bound organization context';
  end if;
  if p_organization_id is distinct from v_bound then
    raise exception 'organization context does not match the session-bound organization';
  end if;
end;
$$;

comment on function public.app_validate_org_session_binding(p_organization_id uuid) is
  'Wave-2B session-binding validation: runtime request lanes must prove the caller-asserted organization matches the server-side session binding; the system lane passes because lane containment is its boundary.';

revoke execute on function public.app_session_bound_organization_id() from public;
revoke execute on function public.app_session_bound_user_id() from public;
revoke execute on function public.app_validate_org_session_binding(uuid) from public;
grant execute on function public.app_session_bound_organization_id() to lpos_runtime_anonymous, lpos_runtime_management, lpos_runtime_contractor, lpos_runtime_system;
grant execute on function public.app_session_bound_user_id() to lpos_runtime_anonymous, lpos_runtime_management, lpos_runtime_contractor, lpos_runtime_system;
grant execute on function public.app_validate_org_session_binding(uuid) to lpos_runtime_anonymous, lpos_runtime_management, lpos_runtime_contractor, lpos_runtime_system;

-- Conversion 1: outstanding derivation validates the asserted organization against the session
-- binding before any arithmetic runs. Body arithmetic is byte-identical to 0292.
create or replace function public.settlement_negative_balance_outstanding(p_organization_id uuid, p_balance_id uuid)
returns integer
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
begin
  perform public.app_validate_org_session_binding(p_organization_id);
  return greatest(0,
    (select case when origin_ss.status = 'posted' then b.original_amount_cents else 0 end
       from settlement_negative_balances b
       join settlement_statements origin_ss
         on origin_ss.organization_id = b.organization_id
        and origin_ss.id = b.origin_settlement_statement_id
      where b.organization_id = p_organization_id and b.id = p_balance_id)
    -
    coalesce((select sum(-sl.amount_cents)
       from settlement_lines sl
       join settlement_statements ss on ss.id = sl.settlement_statement_id and ss.organization_id = sl.organization_id
      where sl.organization_id = p_organization_id
        and sl.negative_balance_id = p_balance_id
        and sl.line_type = 'negative_balance_recovery'
        and ss.status = 'posted'), 0)::integer
    -
    coalesce((select sum(w.amount_cents)
       from settlement_negative_balance_write_offs w
      where w.organization_id = p_organization_id
        and w.negative_balance_id = p_balance_id
        and w.status = 'completed'), 0)::integer
  );
end;
$$;

-- Conversion 2: enforcement flash validates the asserted organization against the session binding
-- and derives attribution from the session for request lanes. The self-asserted app.user_id GUC
-- remains the attribution source only inside the system lane, where lane containment is the
-- boundary and controlled machinery asserts context on behalf of verified request-plane actors.
create or replace function public.record_enforcement_flash(p_organization_id uuid, p_surface text, p_control_message text)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor uuid;
  v_id uuid;
begin
  perform public.app_validate_org_session_binding(p_organization_id);
  if public.app_session_actor_type() = 'system' then
    v_actor := app_current_user_id();
  else
    v_actor := public.app_session_bound_user_id();
  end if;
  if v_actor is null then
    raise exception 'enforcement flash requires an authenticated actor context';
  end if;
  insert into enforcement_flashes(organization_id, actor_user_id, surface, control_message, synthetic)
  values (
    p_organization_id,
    v_actor,
    left(p_surface, 200),
    case
      when char_length(p_control_message) > 2000 then left(p_control_message, 1980) || '…[truncated]'
      else p_control_message
    end,
    true
  )
  returning id into v_id;
  return v_id;
end;
$$;

-- Registry rows for the new helpers: executable by every runtime lane because they resolve only
-- the caller's own session binding and accept no steering parameters. The validation helper is
-- invoked inside governed definers whose execute privilege is already registry-narrowed.
insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.app_session_bound_organization_id()',true,true,true,true,true,'session-binding resolution reads only the caller own asserted token hash against the server-side session table and accepts no steering parameters; exposure of the own-binding oracle is the authentication secret itself','0298'),
  ('public.app_session_bound_user_id()',true,true,true,true,true,'session-binding user resolution reads only the caller own asserted token hash; replaces self-asserted attribution inside governed definers','0298'),
  ('public.app_validate_org_session_binding(uuid)',true,true,true,true,true,'validation oracle refuses unless caller-asserted organization matches the server-side session binding; invoked inside governed definers and safe to expose because it writes nothing and reveals nothing','0298')
on conflict(function_identity) do nothing;

-- Realignment atomic with the registry rows.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;
