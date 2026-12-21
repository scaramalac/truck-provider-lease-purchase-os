# Dana lane evidence — P10-044 adversarial tests dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `3beac82e` — writer cycle 139 P10-044 repair; row 44 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| 7-test adversarial suite in performance-schema.test.ts | exactly **7** `it(` blocks in the file — count exact | PASS — count-exact |
| Immutable snapshots/policy versions at :41 | verbatim: `enforces immutable snapshots and policy versions` | PASS — line-exact |
| Protected events/safety ceilings/preexisting-equipment exclusions at :58 | verbatim | PASS — line-exact |
| Restricted-source prevention at :83 | verbatim: `blocks restricted pre-employment screening records from ongoing event scoring` | PASS — line-exact |
| RLS/management-only visibility at :100 | verbatim | PASS — line-exact |
| Exclusion constraints at :126 | verbatim — cross-verified identical to P10-020 | PASS — cross-coherent |
| Contractor manipulation blocking at :143 | verbatim — cross-verified identical to P10-021/P10-041 | PASS — cross-coherent |
| Permission discipline at :168 | verbatim: `grants performance UI permissions without broad contractor management access` | PASS — line-exact |
| Dedup complete; honest limits verbatim (single-suite concentration, no chaos/fuzz, export-denial partial) | machine-confirmed | PASS |
| Remaining duplication count 4 | independent scan: exactly **4** | PASS — exact |

### Program observation

Forty-fourth row, 42/44 clean. The "negative tests against the database itself" characterization
is machine-accurate — the suite exercises manipulation attempts directly at the schema/RLS layer
rather than mocking, exactly as the row claims. The every-seed-claim-maps-to-a-test enumeration
is complete: all seven tests accounted for with exact citations. Decrement chain exact (48→4).

## Drift-watch state

- P10 queue: 4 rows remain (P10-045..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
- No new CTO canon this cycle.
