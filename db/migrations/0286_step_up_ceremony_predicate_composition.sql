-- 0285 polarity correction (angel negative-axis atom 2026-12-28, adjudicated same-day):
-- COMPOSE the two predicates. 0261's adjudicated positive enumeration is deliberately
-- fail-closed on the role axis: any FUTURE role added to the registry is denied step-up
-- until a migration deliberately adds it — the correct default for a regulated financial
-- system. 0285's negative exclusion (role_code <> 'contractor') silently inverted that
-- default to fail-open while genuinely adding the scope binding 0261 lacked. This
-- migration restores positive enumeration AND keeps the organization scope binding:
-- the two strengthen on independent axes and compose without tension. For the current
-- ten-role registry the composed predicate admits exactly the same actor set as either
-- parent; the difference is purely the future-default polarity, which is now fail-closed
-- on both axes. OTP consumption, independence, and evidence atomicity byte-identical.
--
-- Diagnostic honesty note: the amendment-4 claim that the ceremony was unreachable
-- estate-wide since 0255/0257 was byte-incomplete — 0261 (landed 2026-12-27) had already
-- repaired the literal-'management' predicate before 0285 was written, and the validate
-- e2e failure mechanism is more consistent with the fixture-plane compensation-snapshot
-- tripwire interaction under software-factory discharge. 0285's scope binding stands as
-- a genuine strengthening regardless; this migration completes the composition.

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
            and ur.role_code in ('executive_management','company_owner','financial_controller','accounting','compliance','dispatcher','equipment_management','independent_auditor','legal_counsel')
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
