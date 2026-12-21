# Technical writer lane evidence — REQ-005 deviation register repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 150 (REQ queue, row 5 of 71)

## Repair — REQ-005 document deviations from preferred managed stack

Machine-verified facts: docs/ENVIRONMENTS.md 'Current implementation deviations' section (line 18)
enumerates six deviations each with rationale — app-implemented auth/MFA vs managed, local filesystem
vs object storage, PostgreSQL 14 local vs 16 CI, malware-scanning absence locally, designed-but-
unimplemented production services, pg/raw-SQL vs ORM. Honest limit exacted: prose-maintained register
without machine capture-check for new deviations. Classification unchanged: Implemented but not
independently verified. Remaining REQ queue: 62 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green; 1 insertion/1 deletion diff.
