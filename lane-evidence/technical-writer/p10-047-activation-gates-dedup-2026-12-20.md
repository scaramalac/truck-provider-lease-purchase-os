# Technical writer lane evidence — P10-047 activation gates dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 142 (P10 queue, row 47 of 48)

## Repair — P10-047 feature flags/activation gates

Machine-verified facts: production activation database-blocked at the strongest level — CHECK at
0098:50 makes production_authorized impossible to write, not merely application-disallowed; policy
lifecycle distinguishes approved_for_synthetic_modeling (0098:43); calculator consumes only approved
synthetic/shadow versions and hard-fails otherwise (calculation-service.ts:221/227); blocked notice
browser-pinned at spec line 109. Honest limit exacted: the eventual authorization runbook (migration
plus approval evidence) is undocumented. Classification unchanged: Implemented but not independently
verified. Remaining P10 duplication count: 1.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
No new CTO canon this cycle.
