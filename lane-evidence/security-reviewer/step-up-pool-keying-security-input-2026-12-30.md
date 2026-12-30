# Security Reviewer — Security Input: Step-Up Throttle Pool-Keying Analysis (2026-12-30)

**Direct design input for the SR-SU-3 repair, responding to viktor's pool-keying fairness flag. Recommendation: per-user keying with a generous threshold, keyed evidence rows, and no lockout coupling to login.**

## The adversary model constrains the keying choice

Step-up grinding requires an authenticated session — and for MFA-enabled users (the exact population step-up protects), session creation ALREADY requires valid TOTP at login. The grinding adversary is therefore never an outside attacker bootstrapping sessions; the realistic models are exactly two:

1. **Stolen/hijacked session** — attacker inherits one live session, cannot mint more (login would demand the OTP they don't have)
2. **Malicious insider with legitimate session** — operator grinding their own step-up to exceed their authorization

## Keying analysis under those models

**Per-session keying** fails the insider model vacuously: the insider logs in fresh (legitimately passing MFA) and receives a new budget per session — grinding budget multiplies by session count. Per-session keying only binds the theft model, which is already bounded by session expiry. **Insufficient.**

**Per-user keying** binds both models correctly: budget follows the identity regardless of session churn. The fairness question viktor raised — can attacker grinding burn the legitimate user's budget? — analysis: in the theft model the victim is not concurrently stepping-up (their session was stolen, typically they notice quickly); in the insider model the "victim" IS the grinder, so budget burn is correct operation not collateral damage. The lockout-DoS shape that mattered at login (attacker freezing victim's access) is weaker here because step-up throttle blocks only NEW privileged ceremonies, never login or ordinary work — the victim retains full non-privileged operation and the throttle expiry is short.

**Interaction texture**: throttled-step-up must never feed the LOGIN failure pool (different planes, different semantics — a step-up-throttled user is authenticated and legitimate; login lockout would be false-positive evidence confusion). Separate pools, shared machinery.

## Recommended composition

1. Per-user keyed failure counting, threshold generous (10-15/15min — step-up codes are typed under time pressure by legitimate operators; false-positive cost is privileged-work interruption)
2. Failure rows write evidence with the ceremony action-class — closing the darkness atom in the same mutation (one repair, two atoms)
3. Throttled attempts write evidence rows marked throttled (the 0288 shape exactly — machinery reuse)
4. No coupling into the login pool either direction
5. Legitimate-success resets the failure window (mirroring login semantics, prevents slow-accidental accumulation)

## Atoms refinement for SR-SU-3/4

Post-repair probes: N consecutive failed ceremonies must produce N evidence rows with correct failure/throttled partition; throttled state must not affect login or non-privileged operations; fresh-login must not reset the budget (per-user binding proof).

---
*security-reviewer lane — 2026-12-30*
