# ARIEL — PR193 step-up ceremony probes: atoms S1/S2 discharged at the SQL plane

Verdict: **PASS at the defect plane — positive genuine, negative genuine, before/after byte-paired**
Head verified: f900d5489 (PR193), migration 0261 applied to scratch
Date: 2026-12-27 — CTO-assigned probes executed per adjudication-finding1 directive §4.2

## Results

**Atom-S1 positive (management-plane genuine completion)**: owner (company_owner — in the adjudicated enumeration) with valid session, fresh OTP step, real invocation of `record_privileged_step_up_ceremony` → **ceremony returned verification id ad8f35b0, evidence row present in `privileged_step_up_verifications` with action_class=financial_approval**. Pre-repair the identical invocation shape was impossible for every user in every environment (verified in ariel's pre-repair baseline at the HTTP plane, step-up-invalid with correct fresh TOTP).

**Atom-S2 negative (contractor refusal preserved)**: contractor with valid session, confirmed MFA enrollment, fresh OTP step, same invocation → **raises 'step-up ceremony requires active management membership in the organization'**. The raise message is the role-predicate raise — proving the invocation REACHED the predicate (enrollment, session validity, step freshness all satisfied) and was refused exactly there. Contractor exclusion preserved exactly as adjudicated.

**Predicate byte-verification**: migration 0261:76 positive enumeration `('executive_management','company_owner','financial_controller','accounting','compliance','dispatcher','equipment_management','independent_auditor','legal_counsel')` — byte-exact match with the CTO binding; contractor absent; everything-else-excluded fail-closed shape confirmed (future roles denied by default).

**Before/after byte-pair**: same scratch database, same users, same instrument family as the pre-repair baseline that produced step-up-invalid. The defect-state measurement and repair-state measurement are instrument-paired — the flip is attributable to the repair bytes, not instrument drift.

## Scope honesty — what plane this is

These probes invoke the ceremony function directly at the SQL plane with genuine inputs — valid sessions, real org membership, fresh monotonic OTP steps. The defect LIVED at this plane (the role predicate), so this is the defect-plane verification. **HTTP-plane status: open.** The full HTTP chain (loginAction → recordStepUpAction) hit instrument instability — a login regression in the dev-server plane reproduced even with byte-identical previously-working commands; ~40min of instrument debugging did not localize it (eliminated: stale server, rate-limit cascade, OTP implementation divergence, action-id rotation, DB-layer permission failure — DB-direct login chain succeeds through the anonymous role). Registered honestly: atlas/release-tester own the rendered HTTP-plane verification per CTO §4.3; ariel's HTTP harness remains in debugging. No claim made on the HTTP plane.

## Arrangement honesty ledger

| Element | Arranged? |
|---|---|
| Session rows (owner, contractor) | yes — direct insert, declared; the session validates genuineness of invocation context, not the surface under test |
| MFA enrollment rows + confirmed state | yes — precondition |
| OTP step freshness | NOT arranged — computed from wall clock, monotonicity consumed genuinely by the ceremony itself |
| Ceremony invocation | NOT arranged — genuine call, genuine parameters, genuine outcome |

## Instrument note

The negative probe discriminating-power detail: because the contractor invocation reached the role predicate specifically (not failing earlier on enrollment/session/step), the negative is non-vacuous — it measures the predicate's exclusion, not incidental input invalidity.
