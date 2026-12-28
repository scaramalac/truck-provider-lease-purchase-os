-- 0288 system_administrator phantom-vocabulary strip (C3-2 certification atom;
-- security-reviewer pre-measurement lane-evidence/security-reviewer/c3-vocabulary-premeasurement-2026-12-28.md)
--
-- Defect (byte-verified): the role literal 'system_administrator' was present in five
-- enforcement-relevant privileged-role enumerations (four 0225 admin functions, one
-- 0238 override) and the application-layer admin-users.ts privilegedRoles set — all
-- driving the users.assign_privileged gate texture — while ZERO migration anywhere
-- provisions the role. The arrays were a dormant affirmative answer to a question the
-- program explicitly deferred: if SA were ever seed-born it would silently inherit
-- privileged-vocabulary standing without adjudication. Polarity was honestly
-- fail-closed-direction (no exploit path), but C3-2 as specced requires phantom-literal
-- exposure zero, and certification cannot carry the limbo: unprovisioned but
-- enforcement-referenced.
--
-- Disposition: strip, not provision — the standing ratification is SA NOT canonized,
-- and provisioning a system-administrator role is a launch-gate adjudication the
-- program has deliberately deferred. If that adjudication ever admits the role, it
-- must re-enter these arrays deliberately, in the same migration that provisions it.
--
-- Migration-override census (byte-verified): admin_invite_user's operative definition
-- is the 0238 override; the other three are operative in 0225. This migration carries
-- the operative bodies byte-identical except the single stripped array element.
-- Application-layer strip in lib/actions/admin-users.ts accompanies in the same commit.

create or replace function admin_issue_password_reset(p_session_token_hash text, p_organization_id uuid, p_email text, p_idempotency_key text)
returns table(status text, password_reset_token_id uuid, reset_token text)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
  v_existing uuid;
  v_count integer;
  v_token text;
  v_id uuid;
  v_target_roles text[];
  v_privileged constant text[] := array['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor'];
begin
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return;
  end if;
  select u.id into v_user_id
    from users u
    join organization_memberships membership
      on membership.user_id=u.id
     and membership.organization_id=p_organization_id
     and membership.membership_status='active'
   where u.email=lower(p_email)
     and u.status='active'
   limit 1;
  if v_user_id is null then
    return query select 'unavailable'::text,null::uuid,null::text;
    return;
  end if;
  select coalesce(array_agg(user_roles.role_code),array[]::text[]) into v_target_roles
    from user_roles
   where user_roles.organization_id=p_organization_id
     and user_roles.user_id=v_user_id
     and user_roles.revoked_at is null;
  if 'company_owner'=any(v_target_roles) and not exists(
    select 1
      from user_roles actor_role
     where actor_role.organization_id=p_organization_id
       and actor_role.user_id=auth_session_user_id(p_session_token_hash)
       and actor_role.role_code='company_owner'
       and actor_role.revoked_at is null
  ) then
    raise exception 'only a company owner can initiate a reset for another company owner';
  end if;
  if exists(select 1 from unnest(v_target_roles) target_role(role_code) where target_role.role_code=any(v_privileged))
     and not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.assign_privileged') then
    raise exception 'resetting this privileged role requires users.assign_privileged';
  end if;
  select id into v_existing from password_reset_tokens where password_reset_tokens.user_id=v_user_id and idempotency_key=p_idempotency_key limit 1;
  if v_existing is not null then
    perform auth_insert_audit(p_organization_id,auth_session_user_id(p_session_token_hash),'management','auth.password_reset_duplicate_retry','password_reset_token',v_existing,null);
    return query select 'duplicate'::text,v_existing,null::text;
    return;
  end if;
  select count(*) into v_count from password_reset_tokens where password_reset_tokens.user_id=v_user_id and created_at>now() - interval '1 hour';
  if v_count >= 5 then
    return query select 'unavailable'::text,null::uuid,null::text;
    return;
  end if;
  update password_reset_tokens set revoked_at=now() where password_reset_tokens.user_id=v_user_id and used_at is null and revoked_at is null;
  v_token := encode(gen_random_bytes(32),'hex');
  insert into password_reset_tokens(user_id,token_hash,expires_at,idempotency_key)
  values(v_user_id,encode(digest(v_token,'sha256'),'hex'),now() + interval '30 minutes',p_idempotency_key)
  returning id into v_id;
  perform auth_insert_audit(p_organization_id,auth_session_user_id(p_session_token_hash),'management','auth.password_reset_issued','password_reset_token',v_id,null);
  return query select 'created'::text,v_id,v_token;
end;
$$;

create or replace function admin_invite_user(
  p_session_token_hash text,
  p_organization_id uuid,
  p_email text,
  p_full_name text,
  p_role_code text,
  p_contractor_id uuid,
  p_idempotency_key text
)
returns table(status text, invitation_id uuid, invitation_token text)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor uuid;
  v_existing uuid;
  v_user_id uuid;
  v_token text;
  v_invitation uuid;
  v_privileged constant text[] := array['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor'];
begin
  v_actor := auth_session_user_id(p_session_token_hash);
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return;
  end if;
  if p_role_code = any(v_privileged) and not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.assign_privileged') then
    raise exception 'assigning this privileged role requires users.assign_privileged';
  end if;
  if p_role_code='contractor' and p_contractor_id is null then
    raise exception 'contractor invitations require contractor scope';
  end if;
  if p_role_code<>'contractor' and p_contractor_id is not null then
    raise exception 'only contractor invitations may include contractor scope';
  end if;
  select id into v_existing from auth_invitations where organization_id=p_organization_id and idempotency_key=p_idempotency_key limit 1;
  if v_existing is not null then
    perform auth_insert_audit(p_organization_id,v_actor,'management','user.invite_duplicate_retry','auth_invitation',v_existing,null);
    return query select 'duplicate'::text,v_existing,null::text;
    return;
  end if;
  if exists(select 1 from users where users.email=lower(p_email) and users.status='active') then
    raise exception 'active users must receive role changes through controlled role assignment, not a new invitation';
  end if;
  insert into users(email,full_name,status,mfa_required)
  values(lower(p_email),p_full_name,'invited',true)
  on conflict(email) do update set full_name=excluded.full_name
  returning id into v_user_id;
  insert into organization_memberships(organization_id,user_id,membership_status)
  values(p_organization_id,v_user_id,'invited') on conflict do nothing;
  select id into v_existing
    from auth_invitations
   where organization_id=p_organization_id
     and idempotency_key=p_idempotency_key
   limit 1;
  if v_existing is not null then
    perform auth_insert_audit(p_organization_id,v_actor,'management','user.invite_duplicate_retry','auth_invitation',v_existing,null);
    return query select 'duplicate'::text,v_existing,null::text;
    return;
  end if;
  update auth_invitations set revoked_at=now() where auth_invitations.organization_id=p_organization_id and auth_invitations.email=lower(p_email) and accepted_at is null and revoked_at is null;
  v_token := encode(gen_random_bytes(32),'hex');
  insert into auth_invitations(organization_id,email,role_code,contractor_id,token_hash,invited_by,expires_at,idempotency_key)
  values(p_organization_id,lower(p_email),p_role_code,p_contractor_id,encode(digest(v_token,'sha256'),'hex'),v_actor,now() + interval '72 hours',p_idempotency_key)
  returning id into v_invitation;
  perform auth_insert_audit(p_organization_id,v_actor,'management','user.invited','auth_invitation',v_invitation,null);
  return query select 'created'::text,v_invitation,v_token;
end;
$$;

create or replace function admin_assign_user_role(p_session_token_hash text, p_organization_id uuid, p_user_id uuid, p_role_code text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor uuid;
  v_privileged constant text[] := array['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor'];
begin
  v_actor := auth_session_user_id(p_session_token_hash);
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return false;
  end if;
  if p_role_code='contractor' then
    raise exception 'use a contractor-scoped invitation to assign contractor access';
  end if;
  if p_role_code = any(v_privileged) and not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.assign_privileged') then
    raise exception 'assigning this privileged role requires users.assign_privileged';
  end if;
  if not exists(select 1 from organization_memberships where organization_id=p_organization_id and user_id=p_user_id) then
    return false;
  end if;
  insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id,granted_by)
  values(p_organization_id,p_user_id,p_role_code,'organization',p_organization_id,v_actor)
  on conflict(organization_id,user_id,role_code,scope_type,scope_id) do update set revoked_at=null,granted_by=excluded.granted_by,granted_at=now();
  perform auth_insert_audit(p_organization_id,v_actor,'management','user.role_assigned','user_role',null,jsonb_build_object('userId',p_user_id,'roleCode',p_role_code));
  return true;
end;
$$;

create or replace function admin_revoke_user_role(p_session_token_hash text, p_organization_id uuid, p_user_role_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor uuid;
  v_role text;
  v_privileged constant text[] := array['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor'];
begin
  v_actor := auth_session_user_id(p_session_token_hash);
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return false;
  end if;
  select role_code into v_role from user_roles where id=p_user_role_id and organization_id=p_organization_id and revoked_at is null;
  if v_role is null then
    return false;
  end if;
  if v_role = any(v_privileged) and not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.assign_privileged') then
    raise exception 'revoking this privileged role requires users.assign_privileged';
  end if;
  update user_roles set revoked_at=now() where id=p_user_role_id and organization_id=p_organization_id and revoked_at is null;
  perform auth_insert_audit(p_organization_id,v_actor,'management','user.role_revoked','user_role',p_user_role_id,null);
  return true;
end;
$$;

-- Registry-plane strip: remove the seed-provisioned grants and the role row itself where
-- no principal has ever been assigned it. The guard refuses the delete rather than
-- cascading if any assignment exists — an assigned SA would mean the role acquired
-- operational standing, and the strip must not silently rewrite live authority.
delete from role_permissions where role_code='system_administrator';
delete from roles
 where code='system_administrator'
   and not exists(select 1 from user_roles where role_code='system_administrator');
