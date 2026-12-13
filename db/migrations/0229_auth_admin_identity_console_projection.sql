-- Administration identity-console projection.
--
-- This additive extraction lane supplies exactly one governed read interface for the
-- administration console's remaining user/membership/role projection. It does not replace
-- admin_session_inventory, narrow table privileges, or change unrelated CUT lanes. The
-- function validates the presented management session with the same fail-closed posture as
-- the 0228 identity projections and independently requires users.manage in the requested
-- organization before returning redacted console rows.

create or replace function admin_identity_console_projection(
  p_session_token_hash text,
  p_organization_id uuid
)
returns table(
  user_id uuid,
  email text,
  full_name text,
  status text,
  mfa_required boolean,
  mfa_enabled boolean,
  membership_status text,
  role_codes text,
  role_rows jsonb
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor_class text;
  v_lane text;
  v_session_user_id uuid;
begin
  if p_organization_id is null or p_session_token_hash is null or p_session_token_hash !~ '^[0-9a-f]{64}$' then
    return;
  end if;

  select mapping.actor_class,mapping.lane
    into v_actor_class,v_lane
    from runtime_actor_role_policy mapping
   where mapping.role_name=session_user
     and mapping.enabled
     and mapping.lane in ('request_runtime','controlled_system')
   limit 1;

  if v_actor_class<>'management' or v_lane<>'request_runtime' then
    return;
  end if;

  select session_user_row.id
    into v_session_user_id
    from auth_sessions session_row
    join users session_user_row on session_user_row.id=session_row.user_id
   where session_row.session_token_hash=p_session_token_hash
     and session_row.revoked_at is null
     and session_row.expires_at>now()
     and session_user_row.status='active'
     and (not (session_user_row.mfa_required or session_user_row.mfa_enabled) or session_row.mfa_verified)
   limit 1;

  if v_session_user_id is null or not exists(
    select 1
      from organization_memberships caller_membership
      join user_roles caller_role
        on caller_role.user_id=caller_membership.user_id
       and caller_role.organization_id=caller_membership.organization_id
      join role_permissions caller_permission
        on caller_permission.role_code=caller_role.role_code
       and caller_permission.permission_code='users.manage'
     where caller_membership.organization_id=p_organization_id
       and caller_membership.user_id=v_session_user_id
       and caller_membership.membership_status='active'
       and caller_role.revoked_at is null
       and caller_role.scope_type='organization'
       and (caller_role.scope_id is null or caller_role.scope_id=p_organization_id)
       and caller_role.role_code<>'contractor'
  ) then
    return;
  end if;

  return query
    select user_row.id,
           user_row.email::text,
           user_row.full_name,
           user_row.status,
           user_row.mfa_required,
           user_row.mfa_enabled,
           membership.membership_status,
           role_summary.role_codes,
           role_summary.role_rows
      from organization_memberships membership
      join users user_row on user_row.id=membership.user_id
      left join lateral (
        select string_agg(role_row.role_code,', ' order by role_row.role_code) filter(where role_row.revoked_at is null) role_codes,
               coalesce(
                 jsonb_agg(
                   jsonb_build_object(
                     'role_row_id',role_row.id,
                     'role_code',role_row.role_code,
                     'is_revoked',role_row.revoked_at is not null
                   )
                   order by role_row.granted_at desc,role_row.id
                 ),
                 '[]'::jsonb
               ) role_rows
          from user_roles role_row
         where role_row.user_id=user_row.id
           and role_row.organization_id=p_organization_id
           and role_row.scope_type='organization'
           and (role_row.scope_id is null or role_row.scope_id=p_organization_id)
      ) role_summary on true
     where membership.organization_id=p_organization_id
     order by user_row.email,user_row.id;
end;
$$;

insert into runtime_security_definer_function_policy(
  function_identity,
  allow_runtime_execute,
  allow_management_execute,
  allow_contractor_execute,
  allow_system_execute,
  allow_anonymous_execute,
  rationale,
  migration_version
) values
  ('public.admin_identity_console_projection(text, uuid)',false,true,false,false,false,'management may read the redacted administration identity-console projection only after organization-scoped users.manage authorization','0229')
on conflict(function_identity) do nothing;
