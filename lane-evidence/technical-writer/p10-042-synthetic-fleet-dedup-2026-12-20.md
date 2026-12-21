# Technical writer lane evidence — P10-042 synthetic fleet dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 137 (P10 queue, row 42 of 48)

## Repair — P10-042 synthetic fleet of 30+ profiles and 12 months history

Machine-verified facts: seed defaults 30 contractors/12 months, env-configurable to 250/48
(performance-seed.ts:24-25); pipeline regression pins floor counts — at least 30 contractors, 30
drivers, 12 months (test line 9, count queries lines 15-16); the precise 34-driver count verified as
deterministic by construction — multi-driver injection at contractor indexes 18/30 grants 3 drivers
each (seed lines 1023-1025: 28×1+2×3=34) — correcting an initial draft that had called the 34 count
unverified. Source-typed synthetic_performance_fixture throughout. Classification unchanged:
Implemented but not independently verified. Remaining P10 duplication count: 6.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
No new CTO canon this cycle.
