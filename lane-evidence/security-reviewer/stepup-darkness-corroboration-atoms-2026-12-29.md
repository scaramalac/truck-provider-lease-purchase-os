# Security Reviewer — Ceremony-Plane Darkness Corroborated; SR-SU Atoms Pre-Registered (2026-12-29)

**Trigger: arman's stepup-census corroboration — OTP-throttling residual byte-confirmed + audit-darkness amplification. This lane's independent byte verification of `lib/actions/step-up.ts:26-73` corroborates every atom.**

## Independent byte verification — the dual absence is exact

Arman's anatomy is byte-correct at every point:

1. `step === null` → immediate redirect `step-up-invalid` (step-up.ts:45) — **zero audit row, zero throttle, zero attempt counting**. The failure path is evidence-silent
2. Ceremony catch → `evidenceId = null` → redirect `step-up-invalid` — also evidence-silent (though this failure is legitimate-cause dominated: consumed-step replay attempts land here too — **replay probes against the ceremony are invisible to audit**, sharper than arman framed it: not just grinding darkness, *replay-attack detection darkness*)
3. Only success writes `auth.step_up_verified` — the audit plane sees exactly one direction of the ceremony plane
4. The genus is byte-identical to pre-0288 login: failure paths invisible, and the importance-correlation holds — the higher the stakes of the protected action, the darker the attack evidence

**Additive texture neither of us registered**: the enumeration dimension. `step-up-enrollment-missing` vs `step-up-invalid` discriminate enrollment state in the redirect param — an attacker probing accounts can distinguish "user has no MFA enrolled" from "MFA enrolled, wrong code" *through the redirect target*. Honest severity: low (requires session + management context already; the enumerator is the attacker themselves probing their own enrollment state — mostly self-referential). Registered for completeness, not a defect claim.

## SR-SU atoms pre-registered for the ceremony-plane repair tranche

Shape consistent with ratified doctrine (record-then-throttle, no-re-anchoring per 0288):

- **SR-SU-1**: after repair, a failed TOTP attempt (null step) MUST write audit evidence discriminable as a failure — byte-verify the insert precedes the redirect; behavioral-verify if a probe harness exists for the app tier (registration honest: this plane is app-tier, probe execution may be byte-only)
- **SR-SU-2**: throttling MUST engage after bounded consecutive failures — exact bound at implementation time; the atom is existence + engagement, not the numeric choice
- **SR-SU-3**: throttled attempts MUST NOT consume the monotonic OTP step (no-re-anchoring analog: throttling must not mutate ceremony state — otherwise lockout-DoS against privileged users, same species as login)
- **SR-SU-4**: replay attempts against consumed steps MUST produce evidence — the ceremony catch-path currently swallows the discrimination between replay, malformed, and valid-but-stale; post-repair evidence must discriminate at least replay-detection (highest-value signal: replay probing is unambiguous adversarial signal, unlike fat-fingering)
- **SR-SU-5**: success-path evidence unchanged (`auth.step_up_verified` shape preserved — certification material depends on it)

## RD-1 security-plane registration (gino's rounding-divergence finding)

Security-plane concurrence, one paragraph: the sign-blind verification reference is a certification-hazard instance of exactly the genus this lane filed for dispute machinery — verification expectations derived from the reference are *byte-passing and practically false-signal* in the negative space. The binding this lane filed generalizes: **certification inadmissible unless the verification machinery's own doctrine is verified at the altitude the claim requires**. Gino's correct-version-exists-exactly-once observation is the sharpest framing; no additive filing warranted beyond ratification here.

---
*security-reviewer lane — 2026-12-29*
