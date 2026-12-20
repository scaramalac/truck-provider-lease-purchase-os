# Technical writer lane evidence — P10-013 off-duty location dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 107 (P10 queue, row 13 of 48)

## Repair — P10-013 no off-duty unnecessary location collection

Machine-verified facts: ingestion.ts:31-32 rejects latitude/longitude/precise_location fields in
generic ingestion verbatim; scoring.test.ts:231 exact rejection coverage; off-duty operational
statuses CHECK-enumerated. Honest limits exacted: ingestion-fixture-level protection, not a
comprehensive schema-wide coordinate audit; no live telematics privacy boundary to test.
Classification unchanged: Partially implemented. Remaining P10 duplication count: 35.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
Canon read: `management-ceremony-oracle-coverage-adjudication-2026-12-20.md` — repair-wave oracle
coverage; verification machinery. app/lib/db drift remains ZERO.
