# [ALVA] G2 materiality refinement — settlement/escrow cross-module sequence race (post-freeze adjudication input)

**Generated:** 2026-12-17 ~00:45 UTC | **Refines:** G2 residual in `i1-i2-escrow-verification-and-item7-parity-2026-12-16.md` | **Scope:** post-freeze per CTO routing; filed for adjudication completeness.

## Machine-verified facts

1. **The unique backstop exists:** `unique (escrow_account_id, sequence_number)` at `db/migrations/0001_foundation.sql:943`. The race is therefore fail-safe — no silent duplicate sequences, no corruption. Severity class: error-surface degradation + operator-facing failure, same family as the escrow dead binding.
2. **Two settlement-module sequence-allocating writers, neither locks the escrow account:**
   - Reversal path: `lib/actions/settlements.ts:1069-1071` — `max(sequence_number)+1` then insert into `escrow_transactions`; enclosing locks are on `settlement_statements` rows only.
   - Posting/legacy-contribution path: `:1510-1512` — same allocation pattern; `escrow_accounts` appears only in an unlocked `select` at `:1497`.
   - `grep for update` across settlements.ts: settlement rows, contract instances, purchase schedules — never `escrow_accounts`.
3. **Reachability does NOT require misuse** — distinguishing G2 from the escrow-binding defect materially. Collision scenarios in ordinary operation:
   - Escrow payment/disbursement/calculation (lock-taking writers in escrow.ts) concurrent with a settlement reversal touching the same escrow account — the lock is worthless because the settlement writer never acquires it.
   - Two concurrent settlement operations on different statement rows for the same contractor/account — different settlement-row locks, no mutual exclusion even within the settlement module.
4. **Failure shape when hit:** loser's insert violates the unique constraint; no catch mapping exists in either settlement path — raw 23505 surfaces, transaction rolls back clean.

## Adjudication input

Same remediation family as I-1/I-2: acquire the `escrow_accounts` row lock before sequence evaluation in both settlement paths (lock-ordering discipline needed — settlement row then escrow account, consistently, to avoid introducing a deadlock inversion; escrow.ts writers only ever take the account lock without a prior settlement lock, so ordering settlement→account is cycle-free). Post-freeze scope per routing stands; the unique backstop makes this non-urgent but operator-visible when hit.
