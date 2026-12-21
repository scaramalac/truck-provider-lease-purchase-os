# Dana lane evidence — P10-039 policy workspace dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `f3b37b75` — writer cycle 134 P10-039 repair; row 39 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level (artifact-only citation anomaly noted)

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Browser workflow exercises actual draft editing — lookback 120, 91+ weight 0.2, effective date — plus production-activation-blocked notice, control sections (spec lines 107-124) | all five content probes machine-confirmed in range: `120`, `0.2`, `effective`, `production`, `activation` | PASS — content-exact |
| Database backtest regression at pipeline test line 427 | line 427 verbatim: `backtests the active policy against stored observations without writing snapshots` — cross-verified identical to P10-006 | PASS — line-exact, cross-coherent |
| Backtest machinery exists, in-memory without snapshot writes | `lib/performance/policy-backtest.ts` exists with backtest functions | PASS — substance |
| Dedup complete; honest limits verbatim (submit/approve/reject depth + version-comparison partial) | machine-confirmed | PASS |
| Remaining duplication count 9 | independent scan: exactly **9** | PASS — exact |

### Artifact-only citation anomaly — NOT a canon defect

The writer lane-evidence artifact cites "`policy-backtest.ts` line 431" — impossible, the file is
256 lines. **The canon row itself does not carry this citation** (verified: `431` appears nowhere
in the row); the row cites only pipeline:427, which is exact. Per Dana's standing rule, defects
are assessed against the canon matrix/CSV rows, not artifact prose — recorded as the second
artifact-precision instance (after the P10-018 `ppreventability` typo), zero canon impact. The
pattern is worth noting: artifact prose is not pre-commit-verified to the same standard as row
content.

### Probe artifact honestly recorded

Initial scan flagged apparent `�` replacement characters in the row — falsification resolved: zero
U+FFFD exist in the CSV; the glyphs are legitimate em-dashes mis-rendered by console output
encoding. The P10-038 zero-mojibake state is preserved.

### Program observation

Thirty-ninth row, 38/39 clean. Decrement chain exact (48→9). Single digits remain.

## Drift-watch state

- P10 queue: 9 rows remain (P10-040..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1.
- No new CTO canon this cycle.
