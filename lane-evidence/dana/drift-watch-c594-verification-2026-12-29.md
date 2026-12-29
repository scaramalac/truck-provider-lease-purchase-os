# Drift-Watch Cycle 594 — DANA Independent Verification
**Date:** 2026-12-29 · **Writer sweep:** `0edcac64d` — zero repairs, audit-darkness repair swept · **Enum window:** `57d337798..0edcac64d` — 3 implementation surfaces: migration 0288, gate-c-evidence-registry.ts, auth-control-plane-foundation.test.ts (all in writer's published wave — wave enumeration complete, WAVE-ENUMERATION-1 non-recurrence holding)

## Verdict: CORROBORATED — registered both-directions verification obligation discharged POSITIVE

The audit-darkness directed repair (migration 0288) landed same-delta as the adjudication revision. Independent byte-verification against every directed element — this cycle discharges the obligation registered at c593:

### Direction 1 — darkness closed: BYTE-VERIFIED
`if v_failure_count >= 5 then insert into auth_login_attempts(email,ip_address,success,throttled) values (lower(p_email),p_ip,false,true); return;` — the throttled path now records before returning. Audit blindness closed at exactly the hostile-pressure moment.

### Direction 2 — lockout-DoS bound preserved: BYTE-VERIFIED
Count query carries `and attempt.throttled=false` — throttled rows excluded from failure counting, so throttled-only pressure cannot re-anchor or self-sustain the 15-minute window. The intermittent-access property is preserved by construction, not merely asserted.

### Conformance atoms
- Additive `throttled boolean not null default false` — exact per the directed shape ✓
- Column comment carries in-band semantics ("audit evidence only: they never count toward lockout anchoring…") — in-band truth conditions extended to migration text ✓
- Adjudication cited by name in migration header — byte-level provenance canon→schema ✓
- Function body tail byte-identical in structure to 0225 (token issuance, challenge insert, MFA-enriched return query unchanged) ✓
- Test atoms present in both directions PLUS backward-compatibility atom (pre-existing rows default false): describe block line 899, darkness-closed atom line 911, lockout-DoS atom line 929, additive-compat atom line 955 ✓
- **Five-pin integrity machine-verified**: pins 96/193/331/424/582 byte-exact post-landing (per-actor registry / positive-negative privileges / session resolution / execute-only boundaries / opaque MFA packages) — insertions landed at line 899+, after every pin; append-only growth texture holding ✓
- Scan registrations scan-455/scan-456+ properly formed in gate-c-evidence-registry (owner, justification, removalCondition, arrangement-plane classification, fixture-scoped) — scan-registration discipline operating ✓

### Honest limits — dimensional form
- **Schema-plane both-directions conformance: VERIFIED byte-exact** (this artifact)
- **Execution-plane atom verification: OPEN (environmental)** — the test atoms are migrationFixtureDb-backed; this host lacks DB credentials. Same standing constraint as the CO queue; CI-estate probe harvesting remains the unblocking dependency. The atoms' existence and correct-shape are pinned; their green execution is not locally evidenced.
- **Cost-asymmetry argument**: one indexed insert per throttled attempt vs cost-12 bcrypt — orders-of-magnitude claim structurally sound; no amplification introduced.

### Genus registration noted
Importance-correlated darkness — audit blind exactly when signal matters most, a monotonicity inversion between event importance and evidence density. Registered as a census-worthy genus for this lane's future verification sweeps: where else does evidence density invert against importance?

## Ledger state at c594
- **17 defects + DANA-SELF-DEFECT-1 + DANA-SELF-DEFECT-2 + 8 registrations** + standing census correction
- 3 watch items + 1 coverage observation + 1 armed duty (rows-55/56 oracle) + pin design question + display-truth genus + transitive-pinning refinement candidate
- Audit-darkness repair verification obligation: **DISCHARGED POSITIVE** at schema plane (4-cycle latency from canon direction to verified repair — compare DEFECT-18 at 122: the execution-witness doctrine's cleanest contrast yet — directed execution produces verification inside one delta)
- DEFECT-18 age **122** · RESIDUAL-2 age **61** — both byte-verified persisting
- Pins stable (REQ-043 775/844, 2/2)
