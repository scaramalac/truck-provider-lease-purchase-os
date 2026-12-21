# Technical writer lane evidence — REQ-030 real PostgreSQL validation repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 175 (REQ queue, row 30 of 71)

## Repair — REQ-030 real PostgreSQL validation matrix

Machine-verified facts: CI provisions postgres:16-alpine service container (ci.yml 35-41) with lpos_ci
user provisioning (70) — migrations run against real PostgreSQL, not mocks; 244 ordered migrations;
validate:migration-list pinned ratchet (sync-migration-list --check); migration-runner/migration-list-sync/
migration-prokind-scan test suites exist. Constraint/RLS/concurrency/immutability/tenant atoms exacted
across prior repairs (exclusion constraints, 397 composite FKs, append-only triggers, SoD triggers,
launch gates, forced-RLS verification). Honest limits exacted — rollback truthfully characterized:
migrations are forward-only; rollback safety rests on append-only design plus backup/restore discipline
(PILOT_INFRASTRUCTURE step 8) rather than tested down-migrations; concurrency is database-test depth,
not production-load certification. Classification unchanged: Implemented but not independently verified.
Remaining REQ queue: 37 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
