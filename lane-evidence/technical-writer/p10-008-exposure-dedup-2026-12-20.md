# Technical writer lane evidence — P10-008 exposure normalization dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 102 (P10 queue, row 8 of 48)

## Repair — P10-008 exposure normalization and thresholds

Machine-verified facts: `calculateMetric`/`weightedEventTotal` confirmed (calculation-service.ts:329,
engine.ts:64); coverage verbatim — scoring.test.ts:104 exposure-rate-not-raw-counts, :113
insufficient-exposure withholding, :198 exposure-availability treatment, rolling.test.ts:23
denominator weighting. Honest limits: threshold calibration absent. Classification unchanged:
Partially implemented. Remaining P10 duplication count: 40.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
Canon read: `d1-banner-measurement-semantics-adjudication-2026-12-20.md` — measurement semantics;
verification machinery. app/lib/db drift remains ZERO.
