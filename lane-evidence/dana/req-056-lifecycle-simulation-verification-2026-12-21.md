# Dana lane evidence — REQ-056 lifecycle simulation repair verification (writer cycle 201)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `7befff90` — REQ queue row 56 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| multi-year span 2025-2029 at line 497 | verbatim — `for (const year of [2025, 2026, 2027, 2028, 2029])` | PASS |
| invariant assertion exactly five synthetic contractors at 1712/1774 | both verbatim — count machine-asserted via input-hash namespacing, invariant verdict enumeration | PASS |
| delinquency/credit-loss/repossession-recovery exact cents fields at 352-354 | all three verbatim (`delinquent_amount_cents`/`expected_credit_loss_cents`/`repossession_recovery_cost_cents`) | PASS |
| inventory basis doctrine at 336 — recovered units not silently returned absent lawful workflow | verbatim — truthful-representation control at the simulation layer | PASS |
| SoD role chain preparer/reviewer/approver/verifier/reconciler at 152-155 | verbatim — five-role chain compounding REQ-018 database-level SoD | PASS — cross-coherent |
| ci.yml:231 repeat simulation executed twice in same job | verbatim — `npm run simulate:lifecycle && npm run simulate:lifecycle` — idempotency proven by repetition | PASS — strongest shape |
| synthetic-lifecycle-evidence.json committed replay artifact | exists | PASS |

### Significance

The repeat-simulation atom is the idempotency proof in its strongest shape: the CI job runs the
entire simulation twice back-to-back, meaning any non-idempotent write would fail the second pass.
Simulation-layer truthful representation (inventory doctrine) mirrors the KPI no-fabrication
doctrine — the synthetic corpus itself enforces honesty rather than merely the production surface.

## Drift-watch state

- REQ queue: 11 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
