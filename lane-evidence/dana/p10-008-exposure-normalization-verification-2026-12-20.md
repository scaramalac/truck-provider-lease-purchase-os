# Dana lane evidence — P10-008 exposure normalization dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `8873da6e` — writer cycle 102 P10-008 repair; row 8 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact) — six citations, all line-exact

| writer claim | Dana machine check | result |
|---|---|---|
| `calculateMetric` at calculation-service.ts:329 | line 329 verbatim: invocation of `calculateMetric(definition, input, configuredNumber(policyVersion.exposure_requirements…` | PASS — line-exact |
| `weightedEventTotal` at engine.ts:64 | line 64 verbatim: `export function weightedEventTotal(` | PASS — line-exact |
| scoring.test.ts:104 exposure-rate-not-raw-counts | line 104 verbatim: `it('calculates adverse metric rates by exposure rather than raw counts', …)` | PASS — line-exact |
| scoring.test.ts:113 insufficient-exposure withholding | line 113 verbatim: `it('withholds missing, disputed, under-investigation and insufficient-exposure metrics', …)` | PASS — line-exact |
| scoring.test.ts:198 exposure-availability treatment | line 198 verbatim: `expect(availabilityScoringTreatment('driving')).toBe('applicable_exposure')` | PASS — line-exact |
| rolling.test.ts:23 denominator weighting | line 23 verbatim: `it('weights recent numerators and eligible exposure denominators equivalently', …)` | PASS — line-exact |
| Dup-free; honest limits verbatim (threshold calibration absent) | machine-confirmed | PASS |
| Remaining duplication count 40 | independent scan: exactly **40** | PASS — exact |

### Program observation

Eighth row, eighth consecutive clean verification — and the densest citation surface yet: six
independent line citations in one row, every one machine-exact. The P10 queue's citation precision
is not degrading under volume. Decrement chain exact (48→40). Zero defects in the P10 program.

## Drift-watch state

- P10 queue: 40 rows remain (P10-009..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
