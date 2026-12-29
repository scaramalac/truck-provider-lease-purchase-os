-- 0287 actor-class unclassified-provenance repair (certification-blocking; adjudication:
-- lane-evidence/cto/adjudication-0225-728-actor-class-provenance-2026-12-28.md)
--
-- Defect (byte-verified at three derivation sites in 0225, no later overrides): the
-- actor-class derivation feeding auth_insert_audit actor_type was negative-shape AND
-- optimistic-default. Phantom/typo'd/future role codes satisfied role_code<>'contractor',
-- deriving 'management' from what the role ISN'T; a zero-role principal with no contractor
-- mapping defaulted to 'management' — unknown provenance borrowed the MORE privileged
-- narrative identity, and audit rows recorded the falsity silently (evidence impeachable
-- both directions). The complete-login site was worse still: no role test at all, so a
-- dual-hat principal classified 'contractor' — the LESS privileged identity dominating,
-- inverting the admission doctrine in the opposite direction.
--
-- Repair: tri-state positive enumeration after the interlock exemplar — record ambiguity
-- AS ambiguity. Management provenance is positively enumerated against the canonical
-- nine-role vocabulary (byte-identical to lib/auth/session.ts MANAGEMENT_ROLE_CODES and
-- the 0286 ceremony composition); contractor provenance requires an active portal mapping
-- in the operative organization; anything else records 'unclassified'. Dual-hat principals
-- classify management — authority-bearing identity dominates narrative attribution.
-- Function bodies are byte-identical to 0225 except the three derivation expressions.
--
-- Evidence immutability: existing audit rows are NOT rewritten. This migration is the
-- derivation-change boundary; forensics interpret actor_type under the operative
-- derivation of its era. The verification atoms in
-- tests/unit/auth-control-plane-foundation.test.ts pin all classification arms
-- (management/contractor/unclassified/dual-hat) at all three sites plus the
-- shared-vocabulary drift atom against the canonical list.

create or replace function auth_complete_password_login(
  p_challenge_token text,
  p_session_token_hash text,
  p_app_verified_mfa boolean,
  p_app_verified_otp_step bigint,
  p_ip inet,
  p_user_agent text
)
returns table(
  session_id uuid,
  user_id uuid,
  email text,
  full_name text,
  mfa_required boolean,
  mfa_enabled boolean,
  mfa_verified boolean,
  selected_organization_id uuid,
  expires_at timestamptz,
  actor_hint text
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_challenge auth_login_challenges%rowtype;
  v_user users%rowtype;
  v_session_id uuid;
  v_expires timestamptz := now() + interval '12 hours';
  v_default_organization uuid;
  v_mfa_verified boolean := false;
  v_step_consumed boolean := true;
  v_actor_hint text;
begin
  if p_challenge_token is null or p_session_token_hash is null or p_session_token_hash !~ '^[0-9a-f]{64}$' then
    return;
  end if;

  select * into v_challenge
    from auth_login_challenges
   where challenge_token_hash=encode(digest(p_challenge_token,'sha256'),'hex')
   limit 1;
  if v_challenge.id is null then
    return;
  end if;

  update auth_login_challenges
     set consumed_at=now()
   where id=v_challenge.id
     and consumed_at is null
     and expires_at>now()
  returning * into v_challenge;
  if v_challenge.id is null then
    return;
  end if;

  select * into v_user from users where id=v_challenge.user_id and status='active' limit 1;
  if v_user.id is null then
    return;
  end if;

  if v_user.mfa_enabled then
    if not coalesce(p_app_verified_mfa,false) or p_app_verified_otp_step is null then
      insert into auth_login_attempts(email,ip_address,success) values (v_user.email,p_ip,false);
      return;
    end if;
    update mfa_enrollments
       set last_otp_step=p_app_verified_otp_step
     where user_id=v_user.id
       and confirmed_at is not null
       and disabled_at is null
       and (last_otp_step is null or last_otp_step < p_app_verified_otp_step);
    v_step_consumed := found;
    if not v_step_consumed then
      insert into auth_login_attempts(email,ip_address,success) values (v_user.email,p_ip,false);
      return;
    end if;
    v_mfa_verified := true;
  elsif not v_user.mfa_required then
    v_mfa_verified := true;
  end if;

  select membership.organization_id into v_default_organization
    from organization_memberships membership
   where membership.user_id=v_user.id
     and membership.membership_status='active'
   order by membership.created_at asc, membership.organization_id asc
   limit 1;

  insert into auth_sessions(user_id,session_token_hash,mfa_verified,ip_address,user_agent,expires_at,selected_organization_id)
  values(v_user.id,p_session_token_hash,v_mfa_verified,p_ip,p_user_agent,v_expires,v_default_organization)
  returning id into v_session_id;

  insert into auth_login_attempts(email,ip_address,success) values (v_user.email,p_ip,true);
  v_actor_hint := case
    when exists(
      select 1 from user_roles management_role
       where management_role.organization_id=v_default_organization
         and management_role.user_id=v_user.id
         and management_role.revoked_at is null
         and management_role.role_code in ('executive_management','company_owner','financial_controller','accounting','compliance','dispatcher','equipment_management','independent_auditor','legal_counsel')
    ) then 'management'
    when exists(
      select 1 from contractor_users contractor_mapping
       where contractor_mapping.organization_id=v_default_organization
         and contractor_mapping.user_id=v_user.id
         and contractor_mapping.portal_status='active'
    ) then 'contractor'
    else 'unclassified'
  end;
  perform auth_insert_audit(v_default_organization,v_user.id,v_actor_hint,'auth.login_success','user',v_user.id,null);

  return query
    select v_session_id,v_user.id,v_user.email::text,v_user.full_name,v_user.mfa_required,v_user.mfa_enabled,v_mfa_verified,v_default_organization,v_expires,v_actor_hint;
end;
$$;

create or replace function auth_select_session_organization(p_session_token_hash text, p_organization_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
  v_session_id uuid;
  v_actor_hint text;
begin
  select s.id,s.user_id into v_session_id,v_user_id
    from auth_sessions s
    join users u on u.id=s.user_id
   where s.session_token_hash=p_session_token_hash
     and s.revoked_at is null
     and s.expires_at>now()
     and u.status='active'
   limit 1;
  if v_user_id is null or p_organization_id is null then
    return false;
  end if;
  if not exists(
    select 1 from organization_memberships
     where user_id=v_user_id
       and organization_id=p_organization_id
       and membership_status='active'
  ) then
    return false;
  end if;
  update auth_sessions
     set selected_organization_id=p_organization_id
   where id=v_session_id;
  v_actor_hint := case
    when exists(
      select 1 from user_roles management_role
       where management_role.organization_id=p_organization_id
         and management_role.user_id=v_user_id
         and management_role.revoked_at is null
         and management_role.role_code in ('executive_management','company_owner','financial_controller','accounting','compliance','dispatcher','equipment_management','independent_auditor','legal_counsel')
    ) then 'management'
    when exists(
      select 1 from contractor_users contractor_mapping
       where contractor_mapping.organization_id=p_organization_id
         and contractor_mapping.user_id=v_user_id
         and contractor_mapping.portal_status='active'
    ) then 'contractor'
    else 'unclassified'
  end;
  perform auth_insert_audit(p_organization_id,v_user_id,v_actor_hint,'auth.organization_selected','organization',p_organization_id,null);
  return true;
end;
$$;

create or replace function auth_session_access_context(p_session_token_hash text, p_organization_id uuid)
returns table(
  user_id uuid,
  organization_id uuid,
  organization_ids uuid[],
  organization_name text,
  contractor_ids uuid[],
  roles text[],
  permissions text[],
  management_permissions text[],
  actor_hint text
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
  v_organization_ids uuid[];
  v_selected uuid;
begin
  v_user_id := auth_session_user_id(p_session_token_hash);
  if v_user_id is null then
    return;
  end if;
  select array_agg(membership.organization_id order by membership.created_at asc, membership.organization_id asc)
    into v_organization_ids
    from organization_memberships membership
   where membership.user_id=v_user_id
     and membership.membership_status='active';
  if v_organization_ids is null then
    return;
  end if;
  v_selected := case when p_organization_id = any(v_organization_ids) then p_organization_id else v_organization_ids[1] end;
  return query
    select v_user_id,
           v_selected,
           v_organization_ids,
           (select o.legal_name from organizations o where o.id=v_selected),
           coalesce((select array_agg(cu.contractor_id) from contractor_users cu where cu.organization_id=v_selected and cu.user_id=v_user_id and cu.portal_status='active'),array[]::uuid[]),
           coalesce((select array_agg(ur.role_code) from user_roles ur where ur.organization_id=v_selected and ur.user_id=v_user_id and ur.revoked_at is null and ur.scope_type='organization' and (ur.scope_id is null or ur.scope_id=v_selected)),array[]::text[]),
           coalesce((select array_agg(distinct rp.permission_code) from user_roles ur join role_permissions rp on rp.role_code=ur.role_code where ur.organization_id=v_selected and ur.user_id=v_user_id and ur.revoked_at is null and ur.scope_type='organization' and (ur.scope_id is null or ur.scope_id=v_selected)),array[]::text[]),
           coalesce((select array_agg(distinct rp.permission_code) from user_roles ur join role_permissions rp on rp.role_code=ur.role_code where ur.organization_id=v_selected and ur.user_id=v_user_id and ur.revoked_at is null and ur.scope_type='organization' and (ur.scope_id is null or ur.scope_id=v_selected) and ur.role_code<>'contractor'),array[]::text[]),
           case
             when exists(select 1 from user_roles ur where ur.organization_id=v_selected and ur.user_id=v_user_id and ur.revoked_at is null and ur.scope_type='organization' and (ur.scope_id is null or ur.scope_id=v_selected) and ur.role_code in ('executive_management','company_owner','financial_controller','accounting','compliance','dispatcher','equipment_management','independent_auditor','legal_counsel'))
               then 'management'
             when exists(select 1 from contractor_users cu where cu.organization_id=v_selected and cu.user_id=v_user_id and cu.portal_status='active')
               then 'contractor'
             else 'unclassified'
           end;
end;
$$;
