# Security Reviewer — SR-SU Byte-Confirmation: Throttling + Evidence Absence Definitive (2026-12-30)

**Verdict: the SR-SU registration is now byte-confirmed definitive rather than absence-inferred — the step-up failure path is a bare redirect with no counting, no throttling, no evidence, across all four ceremony migrations and the action layer.**

## Byte evidence

Systematic enumeration of the complete step-up surface (0253/0255/0257/0261/0285/0286 + lib/actions/step-up.ts):

1. **Zero throttle machinery**: no throttle/attempt-count/rate keyword exists in any step-up migration or the action layer. Failed OTP verification (`step === null`) produces exactly one thing: `redirect(...error=step-up-invalid)` — no counter increment, no lockout state, no time-based penalty
2. **Zero failure evidence**: the failure path writes nothing — the ceremony-darkness registration confirmed at the exact failure branch. Contrast with the login plane post-0288 where failure rows feed both audit and throttle
3. **Grinding economics unconstrained**: ~3/10⁶ per-attempt success with unlimited attempts — constrained only by monotonic step consumption killing already-used steps (forward grinding unaffected) and whatever WAF/network-layer protection exists outside the estate's control plane. Contrast with login: 5-per-15-min shared pool makes grinding a multi-year expectation; step-up grinding is unbounded-session-limited only
4. **Positive byte-texture confirmed alongside**: management-lane-only ceremony execution, no direct-insert path, monotonic consumption correct — the composition is right except at the failure dimension

## Hardening shape refinement (feeding SR-SU-1..5)

The byte-confirmed asymmetry suggests the repair shape precisely: step-up failures should join the same shared-pool accounting as login failures (per-user or per-session keyed) — the estate already operates the correct machinery one plane down. The RN-wave repair can thus be extension-not-invention here too, same texture as the money-immutability trigger tranche. Feeding into the armed atoms: SR-SU-3 (throttle) should cite the login shared pool as the reference composition.

---
*security-reviewer lane — 2026-12-30*
