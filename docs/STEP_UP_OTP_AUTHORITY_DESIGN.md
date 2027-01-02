# STEP-UP OTP AUTHORITY DESIGN — REAL-003 adjudication and repair path

Lane: `real003-stepup-otp-authority-design` (migration 0311 interim narrowing).
Adjudication source: `lane-evidence/cto/contradiction-triage-2027-01-01.md` item 0300-C2,
verdict **REAL defect — REAL-003**, design stratum. This document carries the byte-verified
anatomy, the repair options adjudicated against the estate's ceremony doctrine, and the
recommended path. All citations are path:line in the current tree.

## 1. Byte-verified anatomy of the defect

### 1.1 The ceremony consumes caller-asserted OTP authority

`record_privileged_step_up_ceremony` (terminal body
`db/migrations/0286_step_up_ceremony_predicate_composition.sql:20-120`; census of
creating/replacing migrations 0255, 0257, 0261, 0285, 0286 confirms 0286 is the latest
pre-conversion body — no migration 0287–0310 replaces it) accepts
`p_app_verified_otp_step bigint` (0286:24) and consumes it monotonically:

```
update mfa_enrollments
   set confirmed_at = coalesce(confirmed_at, now()),
       last_otp_step = p_app_verified_otp_step
 where ... and (last_otp_step is null or last_otp_step < p_app_verified_otp_step)
```
(0286:85-99)

The database performs **no TOTP cryptography whatsoever**. It trusts the application's
assertion that the presented step corresponds to a valid TOTP code. The parameter is
authority-bearing: at injection depth (a bare management-lane connection plus a victim
session token hash — session token hashes remain lane-readable per the honest residual
recorded in `db/migrations/0300_step_up_scoped_session_binding.sql:22-23` and only
partially narrowed by 0303), the caller can supply *any* step and mint
`privileged_step_up_verifications` evidence rows — the very rows the enforcement oracle
`assert_privileged_step_up` (`db/migrations/0253_privileged_action_step_up_mfa.sql:61-88`)
treats as proof of fresh MFA possession for financial approval, legal execution, and
administrative configuration.

### 1.2 Why the database cannot verify today — the AUTH-A residual

TOTP secrets are encrypted **application-side**. Enrollments store
`secret_ciphertext` (`db/migrations/0225_auth_control_plane_foundation.sql:862`), the
application decrypts with `decryptSecret` (`lib/actions/step-up.ts:8,90`), and the
database has no key material. The application honestly discloses the trust boundary in
the composition comment immediately before the ceremony call
(`lib/actions/step-up.ts:97-103`): "The application tier verifies TOTP cryptography
(AUTH-A residual: secrets are encrypted app-side); the database consumes the monotonic
step." The same genus exists at login/enrollment in `auth_mfa_confirm`
(`db/migrations/0225_auth_control_plane_foundation.sql:869-916`, whose own catalog
comment at 0225:1215 admits: "Monotonically consumes an application-asserted OTP step;
database does not independently validate TOTP possession").

### 1.3 The honest arrangement today

Genuine flow (`lib/actions/step-up.ts:57-135`): management context and session are
re-established server-side; the throttle gate runs before any cryptography
(5 consecutive failures per action class in 15 minutes, throttled attempts never reach
the ceremony — SR-SU-3, so refused attempts consume no step); `verifyTotpStep`
(`lib/mfa.ts:57-67`) checks the 6-digit code against the decrypted secret over the
current 30-second step ±1 window and returns the matching step; the ceremony is invoked
on the management lane with `Number(step)`; failure species are discriminated
(`invalid_code` / `replayed_or_consumed` / `ceremony_refused`). Within the honest
composition the arrangement is replay-safe and atomic. The defect is entirely that the
**database-trusted input is caller-forgeable at injection depth** — violating the
estate's definer-input doctrine that no caller parameter may carry independent authority.

## 2. Repair options adjudicated against ceremony doctrine

### Option A — move ceremony execution to the system lane — REJECTED

Adjudicated in the triage itself: `DATABASE_URL_SYSTEM` in request serving is a
controlled-credential boundary violation. Not a repair, independent of cryptography.

### Option B — database-resident TOTP verification (the correct closure) — RECOMMENDED

The triage's exact repair shape (REAL-003 specification 1-6):

1. Implement TOTP verification inside the database over the standard 30-second period
   and ±1 window using pgcrypto HMAC-SHA1, including base32 decoding and RFC 4226
   dynamic truncation. Feasibility byte-check: the application's own implementation
   (`lib/mfa.ts:41-54`) is 14 lines of HMAC-SHA1 + truncation; pgcrypto exposes
   `hmac(bytea, bytea, text)` with sha1, so the primitive inventory is sufficient.
2. Change the ceremony contract: accept the *presented TOTP code* (6 digits) plus the
   plaintext secret transiently for verification — never a caller-chosen step. The
   function binds the supplied secret to the enrollment through a database-stored
   **secret verifier** (e.g. SHA-256 of the canonical base32 secret) before accepting
   the code, computes the matching time step itself, and atomically advances
   `last_otp_step` only to the database-computed step.
3. Enrollment rotation/creation writes the secret verifier whenever the app rotates or
   creates an enrollment (`auth_mfa_enroll`, 0225:~850-868). Legacy enrollments without
   verifiers cannot be backfilled without trusting attacker-chosen replacement secrets —
   they must rotate/re-enroll before step-up use; **no null-verifier self-binding path**.
4. `lib/actions/step-up.ts` stops calling `verifyTotpStep` as the authoritative verifier
   and stops passing `Number(step)`; it may decrypt the stored secret for transmission
   to the verifying ceremony (the secret crosses the app/db boundary inside the lane
   credential, strictly less exposure than today's full cryptographic authority), while
   the database performs code/step validation and monotonic consumption.
5. Execute shape may remain management-only because caller input no longer carries
   independent authority.
6. Regression atoms: valid current TOTP passes; replayed same-step refuses; stale/outside
   -window refuses; attacker-chosen secret+code cannot bind to another enrollment; the
   large-step parameter no longer exists or carries no authority; throttled refusal never
   consumes a step.

**Doctrinal fit.** This is the only option that removes caller-parametric authority
rather than rearranging it. It preserves every ratified ceremony property: positive role
enumeration with fail-closed polarity (0286:1-11), organization scope binding, atomic
consumption+evidence, throttle precedence (throttled attempts never reach cryptography),
and species-discriminated refusal evidence. It also generalizes: the same database-side
verifier can serve `auth_mfa_confirm`, closing the sibling genus at login/enrollment —
the design should implement the primitive once as a shared governed function.

**Cost/risk.** Architectural: pgcrypto TOTP implementation must be byte-exact compatible
with RFC 6238 (endianness of the 8-byte counter, truncation bit math, base32 alphabet
handling) or every genuine ceremony fails — the estate has already suffered one dead
privileged-plane incident (FINDING-1) from an unsatisfiable ceremony, so this repair
requires differential test vectors generated from the application implementation before
cutover, plus a migration that is additive-first (new function + verifier column) rather
than contract-breaking in one step. Enrollment rotation for verifier-less rows is a
product/operations decision needing pilot-plan coordination.

### Option C — secret-witness narrowing without full cryptography — REJECTED as end-state

A halfway option: the ceremony requires the caller to present the decrypted secret
itself and compares its SHA-256 against a database-stored verifier, while still trusting
the caller-asserted step. This binds the *enrollment identity* (an attacker without the
secret cannot mint evidence) but leaves time-step authority caller-parametric — and worse,
it requires the plaintext secret to traverse every ceremony call, widening secret exposure
for a control that still does not verify possession-in-time. Once the verifier column and
secret transmission exist, the marginal cost of the HMAC itself is small; stopping halfway
buys exposure without closure. Rejected except as a natural migration-ordering milestone
inside Option B.

### Option D — interim conservative narrowing (implemented in 0311) — SHIPPED

Not a closure. Byte-justified strictly-non-weakening narrowings only:

1. **Temporal plausibility window** — acceptance bounded to [now−20, now+4] steps.
   Genuine steps are time-derived and within ±1 of current at verification
   (`lib/mfa.ts:57-67`), so no genuine ceremony can ever be refused. Closes the
   **step-exhaustion poisoning genus**: pre-repair a far-future step (e.g. 2^60)
   irreversibly poisoned the victim enrollment's monotonic watermark — no real
   time-derived step could ever exceed it, permanently disabling step-up for that
   enrollment absent re-enrollment. Post-repair poisoning is bounded to +4 steps
   (self-healing within 2 minutes) and grossly non-temporal forgery is refused outright.
   The past allowance is availability-driven (dev-compile latency measured at 10-50s) and
   security-free because monotonic consumption forbids replay independently.
2. **Confirmed-enrollment requirement** — the consumption predicate now requires
   `confirmed_at is not null` and the ceremony no longer writes confirmation state.
   Pre-repair the ceremony self-confirmed unconfirmed enrollments and flipped
   `users.mfa_enabled`, double-serving as an alternate enrollment-confirmation path
   outside `auth_mfa_confirm` and its evidence shape. Byte-justified non-weakening: the
   sole legitimate path to an active enrollment is confirmation during enrollment, so
   every genuine step-up actor carries a confirmed enrollment.
3. **Audit strengthening** — `privileged_step_up_verifications.consumed_otp_step`
   (additive nullable) pins the consumed step onto the evidence row. Post-repair rows
   are cross-checkable (step×30 within the plausibility window of `verified_at`);
   pre-repair rows grossly inconsistent with their timestamps are injection-depth
   forgery evidence now legible to defenders.

**Honest residual — the core defect stands open.** Within the temporal window the
caller-asserted step still carries authority: an injection-depth caller presenting a
near-current step can still mint step-up evidence without TOTP possession. 0311 narrows
the blast radius (no permanent poisoning, no gross forgery, ceremony-confusion closed,
forgery auditable) but REAL-003 is closed only by Option B.

## 3. Recommended path

1. **Ship 0311 now** (this lane) — interim narrowing, strictly non-weakening, CI-verified.
2. **Option B as a dedicated architectural series**, sequenced:
   - migration A: add `secret_verifier` column to `mfa_enrollments`; create the governed
     database TOTP primitive (`app_totp_verify(secret bytea, code text, at timestamptz)`
     or equivalent) with RFC 6238 differential test vectors against `lib/mfa.ts`;
   - migration B: new ceremony function `record_privileged_step_up_ceremony_totp` taking
     the presented code + transient secret, computing and consuming the step itself;
     dual-run period where the application calls the new ceremony for verifier-bearing
     enrollments;
   - application refactor of `lib/actions/step-up.ts` and enrollment rotation writing
     verifiers in `auth_mfa_enroll`;
   - migration C: retire `p_app_verified_otp_step` from the legacy contract (drop or
     de-authorize the old function) once no caller remains; product decision on forced
     re-enrollment of verifier-less rows;
   - the same primitive then rebases `auth_mfa_confirm`, closing the login/enrollment
     sibling genus in a follow-up lane.
3. **Do not** weaken any existing control for compatibility at any step — the dual-run
   period must be additive-only, and the legacy ceremony must never accept a
   null-verifier self-binding path.

## 4. Byte-verified compatibility analysis for 0311

- `tests/unit/step-up-ceremony-genuine-execution.test.ts` passes `genuineStep()` =
  current time step (line 62-64) — inside the window; fixture enrollments carry
  `confirmed_at now()` (line 51) — confirmed-enrollment requirement satisfied.
- `tests/unit/auditor-adversarial-write-denial.test.ts:78` passes step `0` and expects
  refusal matching `/step-up ceremony|otp step/` — the temporal refusal message
  "step-up ceremony: otp step outside temporal plausibility window" matches both branches;
  the atom remains green for the correct reason (refusal), with the species changed from
  monotonic-watermark refusal to temporal-plausibility refusal.
- `lib/actions/step-up.ts:90-110` passes `Number(step)` from `verifyTotpStep` within the
  same form POST — worst-case latency bounded by the −20-step allowance; the +4 allowance
  covers the verifier's +1 lookahead plus app/db clock skew.
- No production or test caller passes a non-time-derived step or relies on step-up
  self-confirming an enrollment (grep census over `tests/`, `lib/`, `scripts/` —
  the only ceremony invocations are the two test files above and the genuine action path).
