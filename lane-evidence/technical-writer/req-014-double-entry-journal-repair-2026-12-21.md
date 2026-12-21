# Technical writer lane evidence — REQ-014 double-entry journal repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 159 (REQ queue, row 14 of 71)

## Canon read this cycle — MAJOR

binding-attempt3-contemporaneous-witness-orchestration-2026-12-21: attempt 3 launched rather than
attempt-2 reconstruction — attempt 2 measured complete but surfaced missing contemporaneous journal
witnesses (arrangement-orchestration gaps, never measurement defects). Retroactive witnessing is
epistemically weaker; attempt 3 runs the proven-green driver chain with correct witness orchestration
(run-id 30507695). Doctrine note: epistemically stronger AND faster than adjudication rounds.

## Repair — REQ-014 complete double-entry journal foundation

Machine-verified facts: migration 0002 posting-balance enforcement — posted journal entries must
balance nonzero equal debits/credits or the write raises (function body lines 13-18); chart/ledger
accounts, entries/lines, batches, accounting periods (line 60), mappings, approvals, reversals across
migrations 0001/0002/0004. Exact atoms: general-ledger-export line 315 exact org-scoped CSV bytes with
content-bound evidence, 359 empty-ledger exact header, 382 rate-limit rejection before evidence,
403 5000-row cap; accounting-journal-export-reconciliation line 66 zero-diff exact projection, 72
control-totals fallthrough, 79/89 malformed fail-closed. Reversals as entries not deletion.
lib/actions/settlements.ts exists; settlement-escrow e2e spec exists. Honest limits exacted: balance
enforcement verifies equation integrity, not accounting treatment correctness — treatment awaits
professional review consistent with classification. Classification unchanged: Awaiting legal or
professional approval. Remaining REQ queue: 53 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
