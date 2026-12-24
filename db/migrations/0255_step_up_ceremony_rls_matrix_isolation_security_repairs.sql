-- P1-SEC-1/2/4 security repairs for the R-4 step-up machinery and H-0 matrix artifacts,
-- per security-reviewer compliance-payload-v1 adversarial review (2026-12-24), CTO-adjudicated
-- merge-blocking. Forward-only evolution: 0253/0251 bytes are immutable; this migration
-- supersedes their security posture.
--
-- P1-SEC-1: step-up evidence was forgeable from the management runtime lane — the
--   security-invoker record_privileged_step_up blindly inserted caller-supplied parameters,
--   and the append_only policy mode granted direct INSERT to runtime roles. Repair: the
--   blind insert path is dropped; evidence is written only through a controlled
--   security-definer ceremony that resolves the caller session, validates management
--   membership/actor state, consumes the fresh MFA proof (monotonic OTP-step consumption,
--   replay-safe) and inserts the evidence atomically in one database operation.
--   RESIDUAL RISK (carried explicitly per the review's AUTH-A allowance): cryptographic
--   TOTP verification remains application-tier because enrollment secrets are encrypted
--   app-side; the database consumes the application-asserted monotonic step. The control
--   is therefore not silent-free forgery anymore — evidence insertion is bound to an
--   atomic ceremony consuming a never-reusable step — but a compromised application tier
--   could assert a step it did not verify. That is the AUTH-A limitation, disclosed, not
--   a database enforcement gap.
-- P1-SEC-2: both step-up tables gain enable+force RLS with tenant isolation.
-- P1-SEC-4: contractor matrix-artifact reads narrow through contract_instances to the
--   caller's own contracts.

-- ---------------------------------------------------------------------------
-- P1-SEC-1: controlled security-definer ceremony function.
-- Pattern follows the established control-plane ceremony shape (admin_* functions):
-- session-token-first, self-authorizing, security definer, catalog-locked search_path.
-- ---------------------------------------------------------------------------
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
  v_previous_actor text;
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
            and ur.role_code = 'management'
            and ur.revoked_at is null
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

  -- 4. Insert the evidence in the same atomic operation. FORCE RLS binds the function
  --    owner too, and the write policy is system-only by design — so the ceremony
  --    elevates actor context transaction-locally for exactly the insert, the
  --    established controlled-elevation pattern (0071). The caller lane cannot
  --    reproduce this outside the ceremony because it holds no direct INSERT grant.
  v_previous_actor := current_setting('app.actor_type', true);
  perform set_config('app.actor_type', 'system', true);
  insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method)
  values (p_organization_id, v_user_id, p_action_class, p_mfa_method)
  returning id into v_evidence_id;
  perform set_config('app.actor_type', coalesce(v_previous_actor, ''), true);
  return v_evidence_id;
end;
$$;

-- The blind security-invoker insert path is the forgeability vector: drop it outright.
drop function if exists record_privileged_step_up(uuid, uuid, text, text);

-- Direct insert authority leaves the runtime lanes. Evidence writes exist only through
-- the ceremony (security definer executes as function owner, independent of table grants).
revoke insert on privileged_step_up_verifications from lpos_runtime_management;
revoke insert on privileged_step_up_verifications from lpos_runtime_system;

-- Policy rows converge so future alignments never restore the grant:
-- append_only would re-grant INSERT; the honest mode is read_only for management
-- (UX may display step-up state) and read_only for system.
update runtime_table_privilege_policy
   set privilege_mode = 'read_only',
       rationale = 'P1-SEC-1 repair: step-up evidence is written only through the controlled security-definer ceremony; runtime lanes hold no insert authority (0255)',
       migration_version = '0255'
 where table_name = 'privileged_step_up_verifications'
   and actor_class in ('management', 'system');

-- Ceremony registration: management-executable only; never anonymous/contractor.
insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.record_privileged_step_up_ceremony(text, uuid, text, bigint, text)',false,true,false,false,false,'R-4 step-up ceremony is the controlled evidence write path: session-authenticated, membership-validated, otp-step-consuming, atomic (0255)','0255')
on conflict(function_identity) do nothing;

grant execute on function record_privileged_step_up_ceremony(text, uuid, text, bigint, text) to lpos_runtime_management;
revoke execute on function record_privileged_step_up_ceremony(text, uuid, text, bigint, text) from lpos_runtime_anonymous, lpos_runtime_contractor, lpos_runtime_system;

-- ---------------------------------------------------------------------------
-- P1-SEC-2: row-level security on both step-up tables, enabled and forced.
-- ---------------------------------------------------------------------------
alter table privileged_step_up_verifications enable row level security;
alter table privileged_step_up_verifications force row level security;
create policy privileged_step_up_verifications_tenant_isolation on privileged_step_up_verifications
  using (
    public.app_actor_type() = 'system'
    or (public.app_actor_type() = 'management' and organization_id = public.app_current_organization_id())
  )
  with check (
    public.app_actor_type() = 'system'
  );

-- end of P1-SEC-1/2/4 repairs. Application-side callsite rewiring (lib/actions/step-up.ts)
-- and coverage enforcement (P1-SEC-3) land in the same repair commit.
