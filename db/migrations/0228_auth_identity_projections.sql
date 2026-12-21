-- Auth identity projections for residual non-auth business read paths.
--
-- This migration is intentionally additive extraction only: it does not narrow current
-- transitional table privileges or change application runtime behavior. It provides the two
-- consolidated governed projection surfaces required for the later CUT/AUTH-B lanes. The
-- display projection returns only non-secret id/name/email/status identity fields. The
-- authority projection computes active organization membership, active user state,
-- organization-scoped unrevoked roles, and role-permission authority inside the database so
-- callers cannot weaken those predicates. Management callers must present a valid session
-- token hash for the same organization; controlled-system callers must be explicitly scoped
-- to the same organization. Anonymous and contractor execution remains unnecessary and is
-- not granted.

create or replace function auth_identity_user_projection(
  p_session_token_hash text,
  p_organization_id uuid,
  p_user_ids uuid[] default null,
  p_active_members_only boolean default true,
  p_active_users_only boolean default true
)
returns table(
  user_id uuid,
  email text,
  full_name text,
  status text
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
  if p_organization_id is null then
    return;
  end if;

  select mapping.actor_class,mapping.lane
    into v_actor_class,v_lane
    from runtime_actor_role_policy mapping
   where mapping.role_name=session_user
     and mapping.enabled
     and mapping.lane in ('request_runtime','controlled_system')
   limit 1;

  if v_actor_class='management' and v_lane='request_runtime' then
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
        join user_roles caller_role on caller_role.user_id=caller_membership.user_id
       where caller_membership.organization_id=p_organization_id
         and caller_membership.user_id=v_session_user_id
         and caller_membership.membership_status='active'
         and caller_role.organization_id=p_organization_id
         and caller_role.revoked_at is null
         and caller_role.scope_type='organization'
         and (caller_role.scope_id is null or caller_role.scope_id=p_organization_id)
         and caller_role.role_code<>'contractor'
    ) then
      return;
    end if;
  elsif v_actor_class='system' and v_lane='controlled_system' then
    if nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
      return;
    end if;
  else
    return;
  end if;

  return query
    select user_row.id,
                    user_row.email::text,
                    user_row.full_name,
                    user_row.status
      from users user_row
      join organization_memberships membership
        on membership.user_id=user_row.id
       and membership.organization_id=p_organization_id
     where (p_user_ids is null or user_row.id=any(p_user_ids))
       and (not p_active_members_only or membership.membership_status='active')
       and (not p_active_users_only or user_row.status='active')
     order by lower(user_row.full_name),user_row.id;
end;
$$;

create or replace function auth_identity_authority_projection(
  p_session_token_hash text,
  p_organization_id uuid,
  p_user_ids uuid[] default null,
  p_permission_code text default null,
  p_role_codes text[] default null,
  p_excluded_user_ids uuid[] default null
)
returns table(
  user_id uuid,
  email text,
  full_name text,
  status text,
  created_at timestamptz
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
  if p_organization_id is null then
    return;
  end if;

  select mapping.actor_class,mapping.lane
    into v_actor_class,v_lane
    from runtime_actor_role_policy mapping
   where mapping.role_name=session_user
     and mapping.enabled
     and mapping.lane in ('request_runtime','controlled_system')
   limit 1;

  if v_actor_class='management' and v_lane='request_runtime' then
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
        join user_roles caller_role on caller_role.user_id=caller_membership.user_id
       where caller_membership.organization_id=p_organization_id
         and caller_membership.user_id=v_session_user_id
         and caller_membership.membership_status='active'
         and caller_role.organization_id=p_organization_id
         and caller_role.revoked_at is null
         and caller_role.scope_type='organization'
         and (caller_role.scope_id is null or caller_role.scope_id=p_organization_id)
         and caller_role.role_code<>'contractor'
    ) then
      return;
    end if;
  elsif v_actor_class='system' and v_lane='controlled_system' then
    if nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
      return;
    end if;
  else
    return;
  end if;

  return query
    select user_row.id,
                    user_row.email::text,
                    user_row.full_name,
                    user_row.status,
                    user_row.created_at
      from users user_row
      join organization_memberships membership
        on membership.user_id=user_row.id
       and membership.organization_id=p_organization_id
       and membership.membership_status='active'
     where user_row.status='active'
       and (p_user_ids is null or user_row.id=any(p_user_ids))
       and (p_excluded_user_ids is null or not (user_row.id=any(p_excluded_user_ids)))
       and (
         p_role_codes is null
         or exists(
           select 1
             from user_roles role_row
            where role_row.organization_id=p_organization_id
              and role_row.user_id=user_row.id
              and role_row.revoked_at is null
              and role_row.scope_type='organization'
              and (role_row.scope_id is null or role_row.scope_id=p_organization_id)
              and role_row.role_code=any(p_role_codes)
         )
       )
       and (
         p_permission_code is null
         or exists(
           select 1
             from user_roles authority_role
             join role_permissions authority_permission
               on authority_permission.role_code=authority_role.role_code
            where authority_role.organization_id=p_organization_id
              and authority_role.user_id=user_row.id
              and authority_role.revoked_at is null
              and authority_role.scope_type='organization'
              and (authority_role.scope_id is null or authority_role.scope_id=p_organization_id)
              and authority_permission.permission_code=p_permission_code
         )
       )
     order by user_row.created_at,user_row.id;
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
  ('public.auth_identity_user_projection(text, uuid, uuid[], boolean, boolean)',false,true,false,true,false,'management and explicitly scoped controlled-system lanes may read only redacted nonsecret user identity projection rows','0228'),
  ('public.auth_identity_authority_projection(text, uuid, uuid[], text, text[], uuid[])',false,true,false,true,false,'management and explicitly scoped controlled-system lanes may resolve active organization authority without direct users/membership/role table reads','0228')
on conflict(function_identity) do nothing;
