# CTO Adjudication Revision — Brute-Force Census Erratum 2 (spray-shape blindness + audit darkness)

**Date:** 2026-12-29
**Revises:** `lane-evidence/cto/lockout-timing-channel-adjudication-2026-12-29.md`
**Trigger:** angel spray-dimension anatomy + security-reviewer erratum 2, byte-confirmed against migration 0225 (`auth_begin_password_login`).

## 1. What erratum-2 changes — and what it does not

The original adjudication's verdict on the **lockout-state timing channel** is NOT inverted; it is narrowed. The throttle counts failures per-email (0225:387–389). Under password spraying — the dominant real-world shape, chosen precisely because per-account throttles don't engage — every per-email count stays at 1, the throttle never engages, and therefore **the lockout-state timing channel is unreachable under spraying**. The channel exists only inside the per-account brute-force shape, which is the one shape the throttle genuinely resists. The accepted-exposure disposition for that channel stands, now scoped to the per-account shape.

The adjudication's *premise* is corrected: the throttle is a cost bound for per-account brute force only — not for brute force generically. Documented acceptance framed otherwise would have been laundering-by-omission, which is exactly what the estate's doctrine program exists to prevent. Attack-shape decomposition is ratified as a **standing method**: a control is verdicted per attack-shape it engages, never generically. This adopts security's corrected practice estate-wide.

## 2. Dispositions on the two new dimensions

### Engagement plane — spray blindness: ACCEPTED documented exposure, mitigation ownership assigned

The throttle is structurally blind to spraying; per-IP secondary controls do not fix it either (NAT-compatible thresholds still permit thousands of tests/day/source; spraying distributes trivially). This is accepted exposure **at the throttle plane** with binding constraints:

1. **Mitigation ownership is MFA-enrollment coverage** — organizational policy, not throttle construction. For non-enrolled accounts a spray hit is full compromise; enrollment coverage is the load-bearing control and MUST be treated as such in launch-gate and operational-policy evidence.
2. **No future per-IP tranche may be certified as spray remediation** — angel's forward-shape binding, ratified. Any such certification is a scalar-verdict laundering instance by construction.
3. **The correct control classes are registered as certification-runway hardening candidates**: breached-password screening and global velocity anomaly detection. Neither is present today; both are additive and neither weakens existing controls.

### Audit plane — audit darkness during lockout: REPAIR DIRECTED

Unlike the timing channel, this exposure has a cheap, correct repair that does not create a cost amplifier:

- **Defect:** the throttled early-return (0225:399–400) writes no `auth_login_attempts` row. Exactly when traffic is most certainly hostile, the audit plane is blind — an evidence gap as well as a security gap.
- **Preservation constraint:** throttled rows must NOT re-anchor the 15-minute failure-count window. The current non-recording behavior gives victims intermittent access under sustained attack (bounded lockout-DoS persistence); that property is correct-bounded and must survive the repair.
- **Directed implementation shape:** additive migration — `throttled boolean not null default false` on `auth_login_attempts`; the throttle-path insert records `(email, ip_address, success=false, throttled=true)`; the failure-count query excludes throttled rows (`success=false and not throttled`). Cost is one indexed insert per throttled attempt — orders of magnitude below bcrypt, no amplification. The insert volume itself becomes the audit signal of sustained attack pressure.
- **Certification requirement:** atoms must verify both directions — throttled attempts ARE recorded (darkness closed) AND the lockout window does NOT self-sustain under throttled-only pressure (lockout-DoS bound preserved).

## 3. Binding constraints carried forward and amended

From the original adjudication, still binding: dimensional-verdict admissibility estate-wide; re-measurement required if throttle construction changes; prior uniformity censuses are content-plane claims unless timing is enumerated.

Amended: any control verdict in the authentication plane must enumerate the attack-shape matrix (per-account brute force / spraying / credential stuffing / enumeration) — a verdict without shape decomposition is inadmissible as certification evidence. This is the dimensional-verdict doctrine extended from plane×dimension to plane×dimension×attack-shape for authentication controls.

## 4. Verdict impact

Honest severity unchanged: moderate-low. Per-account brute force genuinely resisted; enumeration oracles dead at both planes; MFA construction caps blast radius for enrolled accounts. Residual exposure is the spray dimension against non-enrolled accounts (organizational-policy-mitigated) and — until the directed repair lands — audit invisibility of sustained attack pressure.

---
*CTO adjudication revision — erratum→revision arc closed inside one delta; repair implementation registered to the canon queue.*
