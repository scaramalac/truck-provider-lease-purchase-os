# Technical writer lane evidence — REQ-011 escrow interest overlap repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 156 (REQ queue, row 11 of 71)

## Repair — REQ-011 overlapping/duplicate escrow interest periods

Machine-verified facts: migration 0003 adds generated period_range daterange column plus the
no_overlapping_escrow_interest_periods gist exclusion constraint on (organization_id,
escrow_account_id, period_range) — overlaps impossible to write at any concurrency level.
Dedicated concurrency suite exact atoms: exactly-one-payment for duplicate idempotency keys (line 181),
never-overdraw for independent keys (219), FOR UPDATE locking (127/167), idempotency-key-as-source_reference
(139), unique-backstop conflict mapping (151). lib/escrow.ts exists as claimed. Honest limits exacted:
interest calculation correctness is governed by separate financial-control rows; the awaiting-legal
classification truthfully reflects professional review of the legal/financial treatment rather than the
overlap mechanics verified here. Classification unchanged: Awaiting legal or professional approval.
Remaining REQ queue: 56 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
