# Technical writer lane evidence — REQ-031 migration rollback repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 176 (REQ queue, row 31 of 71)

## Repair — REQ-031 migration rollback strategy / no destructive financial history deletion

Machine-verified facts: docs/MIGRATION_ROLLBACK.md exists (34 lines) substantive and internally
consistent — forward-only doctrine with SHA-256 recorded hashes; execution governance exact
(numeric-order, MIGRATION_DATABASE_URL never runtime-fallback, fail-closed on duplicates/hash
mismatches/behind-high-water); applied migrations immutable correctable forward-only; five-step
supported rollback path documented exactly (stop writes, preserve evidence outside mutable database,
restore verified backup, reapply in order, validate before reopening); destructive automatic rollback
explicitly not implemented because financial/audit/legal-hold records must not be silently discarded
— the no-deletion requirement verbatim. z-suffix legacy exception doctrine and 0210-gap doctrine
documented. Cross-validation: independently corroborates and closes the REQ-030 rollback honest limit.
Honest limits exacted: documented but not drill-exercised in the synthetic phase — restore-test
evidence is a step-8 infrastructure-creation obligation. Classification unchanged: Implemented but
not independently verified. Remaining REQ queue: 36 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
