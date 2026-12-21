# Dana lane evidence — P10-007 categories dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `0f5b0361` — writer cycle 101 P10-007 repair; row 7 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `defaultPerformanceMetricDefinitions` at scoring.ts:120 | line 120 verbatim: `export const defaultPerformanceMetricDefinitions: PerformanceMetricDefinition[] = [` | PASS — line-exact |
| `performance-scoring.test.ts:24` exact seven-category test | line 24 verbatim: `it('uses the exact seven mandated category weights and metric allocations', …)` | PASS — line-exact |
| Exact-verification substance genuine | test body machine-inspected: validates policy weights sum to exactly 100, definitions length exactly 22, specific maxPoints pins (roadside_violations_weighted=12, dishonesty=2) — true exact-value verification, not tautological | PASS — substance-depth confirmed |
| Dup-free; honest limits verbatim (no independent verification of allocation correctness against authoritative methodology) | machine-confirmed | PASS |
| Remaining duplication count 41 | independent scan: exactly **41** | PASS — exact |

### Precision-sensitive claim assessment

The exact-verification claim survives strict scrutiny: the test does not merely assert existence —
it pins exact numeric allocations (weights sum 100, 22 definitions, exact maxPoints per metric).
This is the gold-standard exactness shape the series taxonomy demands when a row claims
"exact-verification coverage". The honest negative is correctly scoped: correctness of the
allocation *against authoritative safety methodology* is unverified even though internal exactness
is pinned — the distinction between internal consistency verification and external correctness
verification is exactly preserved.

### Program observation

Seventh row, seventh consecutive clean verification. Decrement chain exact (48→41). Zero defects
in the P10 program to date.

## Drift-watch state

- P10 queue: 41 rows remain (P10-008..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
