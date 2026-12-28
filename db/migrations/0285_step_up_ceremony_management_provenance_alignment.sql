-- Step-up ceremony repair (CTO validate-green diagnosis amendment 4, 2026-12-28):
-- the membership check required user_roles.role_code = 'management' literally, but no
-- such role exists in the role catalog and no seed or fixture anywhere provisions one,
-- so the ceremony happy path was unreachable in every environment built from this
-- estate since 0255/0257 landed — dormant because push CI never executes the full
-- validate suite end-to-end. The data plane's own canonical management-provenance
-- definition (auth_session_access_context, 0225) is non-contractor org-scoped roles:
-- actor class is 'contractor' exactly when the only active roles are contractor, and
-- management_permissions derive from user_roles rows with role_code <> 'contractor',
-- scope_type='organization', scope_id null-or-org. This migration aligns the ceremony
-- to that canonical provenance. Independence, OTP consumption atomicity, and evidence
-- insertion semantics are byte-identical outside the membership predicate; nothing
-- is weakened — the set of satisfying actors is exactly the set the application plane
-- already treats as management-provenance actors (AUTH-C3 precedent).

create or replace function record_privileged_step_up_ceremony(
  p_session_token_hash text,
  p_organization_id uuid,
  p_action_class text,
  p_app_verified_otp_step bigint,
  p_mfa_method text
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
  v_session_id uuid;
  v_enrollment_id uuid;
  v_evidence_id uuid;
begin
  -- 1. Resolve and authenticate the caller session.
  select s.user_id, s.id into v_user_id, v_session_id
    from auth_sessions s
    join users u on u.id = s.user_id
   where s.session_token_hash = p_session_token_hash
     and s.revoked_at is null
     and s.expires_at > now()
     and u.status = 'active'
   limit 1;
  if v_user_id is null then
    raise exception 'step-up ceremony requires a valid unexpired session';
  end if;
  if p_app_verified_otp_step is null then
    raise exception 'step-up ceremony requires the application-verified otp step';
  end if;
  if p_mfa_method is null or p_mfa_method not in ('totp') then
    raise exception 'step-up ceremony supports only totp evidence';
  end if;
  if not exists(select 1 from privileged_action_step_up_policies where action_class = p_action_class) then
    raise exception 'step-up ceremony: unknown action class %', p_action_class;
  end if;

  -- 2. Validate organization membership and management actor state.
  if not exists(
    select 1
      from organization_memberships om
     where om.organization_id = p_organization_id
       and om.user_id = v_user_id
       and om.membership_status = 'active'
       and exists(
         select 1
           from user_roles ur
          where ur.organization_id = p_organization_id
            and ur.user_id = v_user_id
            and ur.role_code <> 'contractor'
            and ur.revoked_at is null
            and ur.scope_type = 'organization'
            and (ur.scope_id is null or ur.scope_id = p_organization_id)
       )
  ) then
    raise exception 'step-up ceremony requires active management membership in the organization';
  end if;

  -- 3. Consume the fresh MFA proof atomically: monotonic OTP-step consumption,
  --    replay-safe exactly as auth_mfa_confirm. The step can never be reused;
  --    consumption and evidence insertion are one database operation.
  update mfa_enrollments
     set confirmed_at = coalesce(confirmed_at, now()),
         last_otp_step = p_app_verified_otp_step
   where id = (
     select enrollment.id
       from mfa_enrollments enrollment
      where enrollment.user_id = v_user_id
        and enrollment.disabled_at is null
      order by enrollment.created_at desc
      limit 1
   )
     and user_id = v_user_id
     and disabled_at is null
     and (last_otp_step is null or last_otp_step < p_app_verified_otp_step)
  returning id into v_enrollment_id;
  if v_enrollment_id is null then
    raise exception 'step-up ceremony: otp step replayed, consumed, or no active enrollment';
  end if;
  update users set mfa_enabled = true where id = v_user_id;
  update auth_sessions set mfa_verified = true where id = v_session_id;

  -- 4. Insert the evidence in the same atomic operation. Elevation needs no mutable-GUC
  --    manipulation: app_actor_type() derives actor class from the database role through
  --    runtime_actor_role_policy, and inside this security-definer function current_user
  --    is the migration owner (actor_class system) — the write policy's system clause is
  --    satisfied by ownership itself. 0255's set_config dance copied the superseded 0071
  --    shape and read the mutable actor GUC, which the runtime-actor-identity scan
  --    correctly forbids in every active public function; removed in 0257. The caller
  --    lane cannot reproduce this outside the ceremony because it holds no direct INSERT
  --    grant and cannot create security-definer functions owned by the migration owner.
  insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method)
  values (p_organization_id, v_user_id, p_action_class, p_mfa_method)
  returning id into v_evidence_id;
  return v_evidence_id;
end;
$$;
