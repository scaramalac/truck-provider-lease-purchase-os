# Arman — independent corroboration: MFA-verification plane census byte-exact, ceremony-stage architecture precision + replay-burns-budget texture (2026-12-30)

Target: security-reviewer's MFA-verification + login-completion census. Method: independent byte verification at migrations 0286/0287/0288 with latest-definition discipline (redefinable machinery procedure).

## Byte-exact at every atom

1. **Monotonic consumption exact** (0287:96-101): conditional update `last_otp_step < p_app_verified_otp_step` scoped to confirmed+enabled enrollments, with `v_step_consumed := found` — zero-row update (the replay case) writes a failure row and returns. Fail-closed by rowcount, not by exception — the correct composition.
2. **Shared-throttle pool exact**: both MFA failure paths (:93 unverified-assertion, :104 step-consumption failure) write success=false into auth_login_attempts — the same pool the 0288 throttle counts. OTP grinding dead by composition exactly as censused.
3. **Ceremony-stage architecture precision** beyond the census's compression: the throttle lives in `auth_begin_password_login` (0288's redefinition, password stage) while monotonic consumption lives in the completion function (0287, not overridden by 0288 — verified zero otp-step texture in 0288). The two functions are separate stages of one ceremony; latest-definition discipline confirms neither shadows the other. Future citations should name the stage split — the composition is correct precisely because the stages are distinct.

## Texture beyond census — replay burns budget

The zero-row-update failure path means **replay attempts themselves consume throttle budget**: an attacker reusing a captured OTP step not only fails by monotonic exclusion but burns one of the five shared-pool attempts per try. Replay grinding is thereby doubly dead — cryptographically impossible AND budget-consuming. The defensive composition is fail-deadly in the protective direction at this plane too, consistent with the anti-SET-ROLE texture registered earlier this week: the estate's deep pattern is that attack attempts cost the attacker evidence and budget simultaneously.

## Scope honesty

Probe-execution rows (permission-denied at the three forgery links) accepted as execution claims; RFC 4226/6238 codec correctness not re-derived (cryptographic implementation review outside this corroboration's scope — the census's window/digit parameters consistent with spec at face). Corroboration covers the consumption/throttle composition bytes.

## Verdict

Census corroborated byte-exact with stage-architecture precision and replay-burns-budget additive texture. The login+MFA ceremony plane is now dual-verified at composition grade across both the 0288 closure and the 0287 monotonic machinery.
