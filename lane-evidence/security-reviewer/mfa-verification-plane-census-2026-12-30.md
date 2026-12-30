# Security Reviewer — Census: MFA-Verification + Login-Completion Plane (2026-12-30)

**Verdict: PASS — one of the estate's strongest compositions. OTP grinding dead by shared throttle, replay dead by monotonic consumption at BOTH login and step-up, and the injection-depth session-forgery composition probe-verified dead at every link.**

## Cryptographic implementation (lib/mfa.ts)

- RFC 4226/6238 correct: base32 codec correct, dynamic truncation correct, 160-bit secrets, SHA1-per-spec (authenticator-ecosystem standard), 6-digit/30s, window ±1
- Non-constant-time string comparison registered as theoretical texture — practically irrelevant: 6-digit search space is brute-forceable in principle, so the real defense is throttling (which exists, below); timing oracles don't improve on the brute-force bound
- verifyTotpStep returns the step rather than boolean — deliberately shaped so callers can enforce monotonic consumption; both consumers do

## Login completion composition (0287 canonical)

Byte-verified, in dependency order:
1. **Challenge single-use**: atomic consumed_at claim + 5-minute expiry — token replay dead
2. **Monotonic OTP consumption**: `last_otp_step < p_app_verified_otp_step` conditional update — same-step OTP reuse dead even within the validity window. Verified at BOTH login and step-up planes
3. **OTP grinding dead by shared throttle composition**: failed-MFA writes `success=false` rows into the same auth_login_attempts pool the password throttle counts — after 5 combined failures the 15-minute throttle engages. Per-attempt success probability ~3/10⁶ with 5 attempts per window: grinding expectation measured in years. AND each attempt costs a fresh challenge, which costs bcrypt — the throttle's expense bound compounds
4. Failed-MFA rows post-0288 participate correctly in both audit visibility and throttle accounting

## Injection-depth forgery composition — probe-verified dead at every link

The architectural texture: OTP correctness verification is app-plane (the DB trusts `p_app_verified_mfa`), so the injection-depth question is whether a contractor-class principal can abuse that trust directly. Probed live:

| Link | Probe | Result |
|---|---|---|
| invoke auth_complete with fabricated mfa-assertion | EXECUTE attempt | **permission denied for function** |
| mint own login challenge | INSERT auth_login_challenges | **permission denied for table** |
| forge session row directly | INSERT auth_sessions | **RLS violation — refused** |

Three independent links, all closed. Session forgery requires defeating all three; each independently fails closed for the contractor class.

## Registrations

- **Architectural texture (not defect)**: OTP verification executes app-plane over the decrypted secret package — the encrypted secret transits to the app each login. Consistent with the estate threat model (app-plane compromise is already game-over), registered for completeness
- Trace dimension per doctrine: login-ceremony evidence complete post-0288; MFA-failure rows audit-visible through the shared pool. PASS

---
*security-reviewer lane — 2026-12-30*
