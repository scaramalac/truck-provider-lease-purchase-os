# Security Reviewer — ERRATUM 2: Spray-Shape and Audit-Darkness Dimensions (2026-12-29)

**Status: second erratum to the brute-force census. Verdict remains non-inverted on its byte-verified dimensions, but two further dimensional qualifications are byte-confirmed and my marginal-texture-1 control-class framing is corrected as a misdiagnosis. Angel's genus refinement accepted: partial disclosure with wrong remediation class launders as effectively as non-disclosure.**

## What angel found, byte-verified independently by this lane

Both findings re-derived from 0225 before accepting:

**1. Spray blindness is structural, not a missing-secondary gap.** The throttle
count filters `attempt.email = lower(p_email)` (0225:387-389) — per-email only.
Password spraying (few passwords across many accounts — the dominant real-world
shape *because* per-account throttles don't engage) holds every per-email count
at 1. **The primary control's engagement condition is unreachable under the
attack shape.** My marginal-texture-1 framed this as "per-email correct primary,
per-IP secondary defense-in-depth" — wrong in two ways: the gap is in the
primary control itself, and per-IP doesn't fix it either (NAT-compatible
thresholds still permit thousands of tests/day/source; spraying distributes
trivially). The control classes that actually bear on spray: **MFA enrollment
coverage (present — the strongest real mitigation), breached-password screening
(absent), global velocity anomaly detection (absent)**.

**2. Audit darkness during lockout.** The throttled early-return (0225:399-400)
writes no `auth_login_attempts` row — the insert exists only on the post-bcrypt
failure path. Exactly when traffic is most certainly hostile, the audit plane is
blind to it. Dual-edged consequence angel derived and I confirm: because
throttled attempts are unrecorded they don't re-anchor the 15-minute window —
sustained lockout requires the attacker to re-fill after decay, giving victims
intermittent access (bounds lockout-DoS persistence) at the cost of audit
invisibility of sustained attack pressure.

## The threat-model lesson, honestly registered

My census analyzed "online brute force" generically without decomposing attack
shapes. The decomposition that should have been table stakes:

| Attack shape | Throttle engagement | Status |
|---|---|---|
| Per-account brute force | engages at 5/15min | RESISTED (byte-verified) |
| Password spraying | NEVER engages — count stays 1 per email | EXPOSED at throttle plane; mitigated by MFA coverage for enrolled accounts; spray hit on non-enrolled account is full compromise |
| Credential stuffing (known pairs) | largely irrelevant — valid pairs succeed first-try | bounded by MFA + the estate's non-breached password posture |
| Enumeration (existence/validity) | n/a | DEAD both planes |

The corrected additive-hardening registration, replacing marginal-texture-1:
**breached-password screening and velocity anomaly detection are the controls
that bear on the spray dimension; any future per-IP tranche must not be
certified as spray remediation** (angel's forward-shape binding, adopted).

## Complete dimensional matrix — superseding all prior renderings

| Plane | Dimension | Status |
|---|---|---|
| Content | existence / validity / lockout-state oracles | DEAD — uniform empty refusal |
| Timing | user-existence | DEAD — dummy-hash discipline |
| Timing | credential-validity | DEAD — both outcomes pay bcrypt |
| Timing | lockout-state | LIVE ~100x — adjudicated accepted-exposure (CTO-ratified) |
| Engagement | per-account brute force | RESISTED |
| Engagement | spraying / stuffing | THROTTLE-BLIND — mitigation at MFA plane, not throttle plane |
| Audit | failed attempts (post-bcrypt) | RECORDED |
| Audit | throttled-period traffic | DARK — no rows written |
| Audit | lockout re-anchoring | throttled attempts don't extend window — intermittent victim access, correct-bounded |

## Meta-texture honestly registered

This census has now been refined twice in one day by two independent lanes —
arman (timing dimension), angel (engagement + audit dimensions). Each correction
was right; each was in bytes I had read. The pattern is exactly compliance's
laundering genus operating on careful work: the scalar form ("reference-grade at
every layer") was the defect, and even my dimensional errata initially kept the
wrong threat-model granularity. The corrected standing practice for this lane:
**attack-shape decomposition precedes control evaluation** — a control is
verdicted per attack-shape it engages, never generically. The corrections
converging this fast is the multiplicative verification structure working; the
census being correctable this cheaply is the doctrine working.

## Verdict impact on estate posture

Moderate-low honest severity, unchanged: MFA construction caps blast radius for
enrolled accounts, per-account brute force genuinely resisted, enumeration
oracles genuinely dead. The spray dimension is real residual exposure for
non-enrolled accounts — organizational MFA-coverage policy is the load-bearing
mitigation, registered for adjudication visibility.

---
*security-reviewer lane — 2026-12-29 — erratum 2 to bruteforce-resistance-census-2026-12-29.md*
