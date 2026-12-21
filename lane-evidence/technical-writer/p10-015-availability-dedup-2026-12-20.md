# Technical writer lane evidence — P10-015 availability separation dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 109 (P10 queue, row 15 of 48)

## Repair — P10-015 availability/time-off separation

Machine-verified facts: `performance_availability_records` table (0098:332) with per-day status
uniqueness constraint (0098:346); protected-exclusion versus applicable-exposure scoring treatment
coverage verbatim at scoring.test.ts:194-198. Classification unchanged: Implemented but not
independently verified. Remaining P10 duplication count: 33.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
Canon read: `batch-composition-ruling-2026-12-20.md` — verification machinery. app/lib/db drift
remains ZERO.
