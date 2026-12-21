# Technical writer lane evidence — REQ-010 equipment concurrency repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 155 (REQ queue, row 10 of 71)

## Repair — REQ-010 conflicting equipment assignments / substitution history

Machine-verified facts: migration 0003 adds no_overlapping_equipment_assignments exclusion constraint
using gist (plus two further exclusion constraints in the same migration) — database-enforced, not
application-only. Dedicated concurrency suite carries 6 exact atoms: atomic preconditioned inserts
(line 21), rowCount-verified conditional status flips fail-closed (31/102), exactly-one-winner for
concurrent guarded inserts (50), zero-rows-no-error rejection for non-available units (84).
database-foundation atoms at 188/313/688 corroborate. lib/actions/lifecycle.ts and lib/lifecycle.ts
exist as claimed. Substitution history preserved by construction through period-based rows. Honest
limits exacted: winner tests exercise database-level races rather than full HTTP-race browser coverage;
substitution workflow browser depth partial. Classification unchanged: Implemented but not independently
verified. Remaining REQ queue: 57 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
