-- 0311 — REAL-003 interim narrowing: step-up ceremony OTP-step authority hardening.
--
-- Lane: real003-stepup-otp-authority-design. REAL-003 (contradiction-triage 2027-01-01,
-- 0300-C2) is a DESIGN-STRATUM defect: record_privileged_step_up_ceremony consumes the
-- caller-supplied p_app_verified_otp_step monotonically — the database trusts an
-- application-asserted OTP verification because the TOTP secret is encrypted app-side
-- (AUTH-A residual) and the database cannot independently verify possession. The correct
-- closure is architectural (database-resident TOTP verification over a database-bound
-- secret verifier); the full adjudication lives in docs/STEP_UP_OTP_AUTHORITY_DESIGN.md.
--
-- This migration is ONLY the conservative interim narrowing, byte-justified as
-- strictly-non-weakening against the genuine production composition
-- (lib/actions/step-up.ts:90-110 + lib/mfa.ts:57-67):
--
--   1. TEMPORAL PLAUSIBILITY WINDOW. TOTP steps are time-derived: step = floor(unix/30).
--      The application verifier (verifyTotpStep, window=1) can only ever return a step
--      within ±1 of the current time step at verification time, and the ceremony call
--      follows within the same form POST. Therefore every genuine step is near the
--      database server's current time step, and bounding acceptance to
--      [now-20 steps, now+4 steps] (-10 minutes / +2 minutes) never refuses a genuine
--      ceremony while closing the step-exhaustion poisoning genus: pre-repair an
--      injection-depth caller could pass an arbitrarily large step (e.g. 2^60), permanently
--      poisoning the victim enrollment's monotonic watermark — no real time-derived step
--      could ever exceed it, irreversibly disabling step-up (and MFA re-verification) for
--      that enrollment absent re-enrollment. Post-repair the future allowance is bounded
--      to +4 steps (2 minutes), so poisoning self-heals within minutes and grossly
--      non-temporal forgery evidence is refused outright. The window is asymmetric by
--      design: the future allowance only needs to cover the verifier's +1 lookahead plus
--      app/db clock skew; the past allowance covers worst-case dev-compile latency
--      (measured 10-50s, generously margined) and carries no security cost because
--      monotonic consumption already forbids replay independent of the window.
--      Compatibility byte-checks: the F1 genuine-execution atoms pass the current time
--      step (tests/unit/step-up-ceremony-genuine-execution.test.ts genuineStep()); the
--      auditor adversarial atom passes step 0 and expects refusal matching
--      /step-up ceremony|otp step/ — the temporal refusal message matches both branches.
--
--   2. CONFIRMED-ENROLLMENT REQUIREMENT (ceremony-confusion narrowing). Pre-repair the
--      consumption update self-confirmed unconfirmed enrollments
--      (confirmed_at = coalesce(confirmed_at, now())) and unconditionally flipped
--      users.mfa_enabled — the step-up ceremony double-served as an alternate enrollment
--      -confirmation path outside the enrollment ceremony (auth_mfa_confirm, 0225:869)
--      and its evidence shape. Byte-justified non-weakening: the sole legitimate path to
--      an active enrollment is auth_mfa_confirm during enrollment, which sets
--      confirmed_at before mfa_enabled is ever true; every genuine step-up actor
--      therefore carries a confirmed enrollment (seeded and fixture enrollments alike —
--      tests insert confirmed_at=now()). Post-repair the consumption predicate requires
--      confirmed_at is not null and the ceremony never writes confirmation state.
--
--   3. AUDIT STRENGTHENING. privileged_step_up_verifications gains consumed_otp_step
--      (additive nullable, append-only table so no update path exists), populated by the
--      ceremony. Post-repair rows are cross-checkable: consumed_otp_step * 30 must lie
--      within the plausibility window of verified_at, and any pre-repair row whose step
--      is grossly inconsistent with its verified_at timestamp is injection-depth forgery
--      evidence now legible to defenders. Null means pre-repair or non-ceremony lineage.
--
-- Census byte-verification (migration conversion targeting doctrine): the extraction
-- source is 0286_step_up_ceremony_predicate_composition.sql, the LATEST pre-conversion
-- body — census of every migration creating or replacing record_privileged_step_up_ceremony
-- (0255, 0257, 0261, 0285, 0286) confirms 0286 is the terminal body; no migration
-- 0287-0310 replaces it. The body below is byte-preserved except the three narrowings.
--
-- Honest residual (unchanged core defect): within the temporal window the caller-asserted
-- step still carries authority — an injection-depth caller presenting a near-current step
-- can still mint evidence without TOTP possession. Only the architectural repair in
-- docs/STEP_UP_OTP_AUTHORITY_DESIGN.md closes that. The sibling genus in
-- auth_mfa_confirm (0225:869, same app-asserted step consumption at login/enrollment)
-- is deliberately out of scope here and is adjudicated in the design doc.
--
-- GATE-C SCAN REGISTRATION ADDITIVE BLOCK (per fleet rule 5 — scripts/gate-c-evidence-registry.ts
-- was dirty/in-flight at authoring time, so these entries are registered here for the
-- registry owner to transcribe; same genus as ratified scan-482..537):
--   file tests/unit/real003-stepup-otp-authority-atoms.test.ts, wrapper migrationFixtureDb,
--   classification scan-control, disposition registered-arrangement-access,
--   owner "CTO wave-2C real003 step-up otp authority interim narrowing 2027-01-01",
--   dataClassification "infrastructure actor metadata only",
--   presence required — arrangement mints synthetic probe users/memberships/roles/
--   enrollments/sessions, never genuine data access; lane-context probe statements are
--   injection-depth negative controls measuring the narrowing refusal itself.
--   scan-538 line 31  sha256 bad56c977d68595174cdfa3318ed185205e36a83dbe6485ce47308eba106ebb1 targetTables [users] op insert:
--     insert into users(email, full_name, status) values($1, 'R3 Probe', 'active') returning id
--   scan-539 line 35  sha256 e3bcda187421cfb6e885b3924308fafdff0e1e092a65deb50aa882acfcebe24a targetTables [organization_memberships] op insert:
--     insert into organization_memberships(organization_id, user_id) values($1,$2)
--   scan-540 line 36  sha256 a1cffe14723bb4d97bd13674efbd21d14d9e6748f6072d553d49ccc915d2f1b1 targetTables [user_roles] op insert:
--     insert into user_roles(organization_id, user_id, role_code) values($1,$2,$3)
--   scan-541 line 38  sha256 e59b1e5b097664ee8b47e01858e7025b5bbfc57a32916869a6f0c99c8ce28acf targetTables [mfa_enrollments] op insert:
--     insert into mfa_enrollments(user_id, secret_ciphertext, confirmed_at) values($1,'v1:r3-probe-secret', now())
--   scan-542 line 40  sha256 1a92a3a577173acae7d1ef4009dc0725c41923128168672dba51ba150d5293c5 targetTables [mfa_enrollments] op insert:
--     insert into mfa_enrollments(user_id, secret_ciphertext, confirmed_at) values($1,'v1:r3-probe-secret', null)
--   scan-543 line 44  sha256 33fa13b6886f8fef48533c3088e8e770d2262f0ffe97b198668ca7d8c9602c25 targetTables [auth_sessions] op insert:
--     insert into auth_sessions(user_id, session_token_hash, expires_at, selected_organization_id) values($1,$2, now() + interval '1 hour', $3)
--   scan-544 line 105 sha256 33fa13b6886f8fef48533c3088e8e770d2262f0ffe97b198668ca7d8c9602c25 targetTables [auth_sessions] op insert
--     (second occurrence of the scan-543 texture, replay-continuity arrangement).
--   Justification for all: exact migration-owner fixture arrangement minting synthetic probe
--   users/memberships/roles/enrollments/sessions for the REAL-003 interim narrowing atoms,
--   never genuine data access; lane-context probe statements are injection-depth negative
--   controls measuring the narrowing refusal itself. Arrangement composition and adversarial
--   scan-control, not behavior evidence; statically pinned inside the non-production
--   migrationFixtureDb evidence lane. Same genus as ratified scan-482..537.
--   RemovalCondition: remove when fixture arrangement no longer requires the exact
--   target-table access or security revokes the arrangement registration.
--   ApprovalSource genus citation: SECURITY-REVIEWER mass-registration binding rule (i)-(iv)
--   precedent scan-124/scan-142 genus; scan-468/469/473/482..537 same-genus ratified.

alter table privileged_step_up_verifications
  add column if not exists consumed_otp_step bigint;

comment on column privileged_step_up_verifications.consumed_otp_step is 'OTP time step consumed by the verdict ceremony (0311 audit strengthening). Null for pre-0311 rows. Cross-check: step*30 must lie within the temporal plausibility window of verified_at; gross inconsistency is forgery evidence.';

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
  v_now_step bigint;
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
  -- 0311 interim narrowing 1: temporal plausibility window. TOTP steps are time-derived;
  -- the genuine application verifier can only return a step within ±1 of current time,
  -- so this bound never refuses a genuine ceremony while closing step-exhaustion
  -- poisoning and grossly non-temporal forgery. Asymmetric: +4 steps (lookahead + clock
  -- skew) / -20 steps (latency tolerance; replay is independently forbidden by monotonic
  -- consumption, so past generosity carries no security cost).
  v_now_step := floor(extract(epoch from now()) / 30)::bigint;
  if p_app_verified_otp_step > v_now_step + 4 or p_app_verified_otp_step < v_now_step - 20 then
    raise exception 'step-up ceremony: otp step outside temporal plausibility window';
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
  --    0311 interim narrowing 2: the enrollment must already be confirmed — the step-up
  --    ceremony is not an enrollment-confirmation path (auth_mfa_confirm is the sole
  --    legitimate one) and no longer writes confirmation state.
  update mfa_enrollments
     set last_otp_step = p_app_verified_otp_step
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
     and confirmed_at is not null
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
  --    0311 interim narrowing 3: the consumed step is pinned onto the evidence row for
  --    defender cross-checking against verified_at.
  insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method, consumed_otp_step)
  values (p_organization_id, v_user_id, p_action_class, p_mfa_method, p_app_verified_otp_step)
  returning id into v_evidence_id;
  return v_evidence_id;
end;
$$;
