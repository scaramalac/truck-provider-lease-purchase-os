# Technical writer lane evidence — REQ-018 RBAC/separation repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 163 (REQ queue, row 18 of 71)

## Repair — REQ-018 RBAC roles / contractor-only own records / auditor read-only / separation of duties

Machine-verified facts: migration 0004 enforce_financial_separation_of_duties trigger raises on
preparer-approves-own-posting-batch (line 13), preparer-approves-own-settlement (17),
approver-posts-same-settlement (20) — database-enforced. Four permission-boundary suites exercise
lane-specific write denial; rob-permission-resolvers-rls pins resolver ownership/definer flags/pinned
search paths (123) and enforcement-chain truthfulness (189); scoped-role fail-closed atom at
database-foundation 405. lib/auth/guard.ts exists as claimed. Honest limits exacted: no dedicated
auditor-role fixture atom identified — auditor read-only rests on the general permission-atom machinery
rather than a named-auditor regression (candidate backlog pin); responsibility restrictions
inventory-verified rather than matrix-exhaustive. Classification unchanged: Implemented but not
independently verified. Remaining REQ queue: 49 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
No new CTO canon this cycle.
