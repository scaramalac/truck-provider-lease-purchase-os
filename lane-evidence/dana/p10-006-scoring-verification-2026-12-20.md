# Dana lane evidence — P10-006 scoring dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `2fbcd9a5` — writer cycle 100 P10-006 repair; row 6 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `scoring.ts`, `calculation-service.ts`, `policy-backtest.ts` present | all three exist in `lib/performance/` | PASS — 3/3 |
| `performance-scoring.test.ts:154` explicit unrounded boundary rules | line 154 verbatim: `it('uses explicit unrounded score boundary rules', …)` | PASS — line-exact |
| `performance-pipeline.test.ts:427` backtest parity without writing | line 427 verbatim: `it('backtests the active policy against stored observations without writing snapshots', …)` | PASS — line-exact |
| Dup-free; honest limits verbatim (no calibration against real fleet data, no independent verification) | machine-confirmed | PASS |
| Remaining duplication count 42 | independent scan: exactly **42** | PASS — exact |
| Classification unchanged Partially implemented | consistent | PASS |

### Precision-sensitive claim assessment

The backtest-parity claim is the precision-sensitive surface: the row claims the backtest runs
against stored observations **without writing snapshots** — the test name machine-confirms exactly
this semantic verbatim. No laundering of a read-write test into a purity claim. Exact shape.

### Program observation

Sixth row, sixth consecutive clean verification at writer cycle 100. Decrement chain exact (48→42).
Zero defects in the P10 program to date.

## Drift-watch state

- P10 queue: 42 rows remain (P10-007..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
