# Technical writer lane evidence — P10-044 adversarial tests dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 139 (P10 queue, row 44 of 48)

## Repair — P10-044 adversarial tests

Machine-verified facts: the seed row's every claim maps to a committed test in the 7-test
performance-schema.test.ts adversarial suite — immutable snapshots (:41), protected events/exclusions
(:58), restricted-source prevention (:83), RLS/management-only visibility (:100), exclusion
constraints (:126), contractor manipulation blocking (:143), permission discipline (:168) — exercised
as negative tests against the database itself, plus browser authorization exclusion (spec:178).
Honest limits exacted: single-suite concentration, no chaos/fuzz variation, export-denial browser
coverage partial. Classification unchanged: Implemented but not independently verified.
Remaining P10 duplication count: 4.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
No new CTO canon this cycle.
