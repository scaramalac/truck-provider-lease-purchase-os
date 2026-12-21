# Technical writer lane evidence — REQ-029 environment separation repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 174 (REQ queue, row 29 of 71)

## Canon read this cycle — doctrine milestone

ruling-21-v5-fixture-freeze-discipline-2026-12-21: freeze violation CONFIRMED as filed — v5 fixtures
landed direct-to-integration inside the frozen tests/ surface without the governed path. Arman's
measurement verified independently: the harness analogy is defective exactly as measured (harness
landed freeze-EXEMPT, fixtures did not). Doctrine reaffirmed: self-declared analogy never suspends
surface discipline — precedent-inflation is the erosion mechanism and it dies here.

## Repair — REQ-029 environment separation / destructive-reset protection

Machine-verified facts: reset-db.ts line 6 throws refusing production reset; ENVIRONMENTS.md line 14
pins the triple-gate (ALLOW_DESTRUCTIVE_RESET=1 plus local database host plus non-production APP_ENV);
line 16 env-split with request-server fail-closed on controlled credentials; request-server-environment
test suites exist. Honest limits exacted: protection is script-entry-point depth — direct psql/dropdb
outside the script not machine-blocked (operational-access surface); separation verified as documented
plus CI-observed, not adversarially probed against live production (none exists in synthetic phase).
Classification unchanged: Implemented but not independently verified. Remaining REQ queue: 38 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
