# PR218 / migration 0296 — write-off evidence immutability: post-merge execution verification

**Lane**: security-reviewer
**Date**: 2026-12-31
**Subject**: discharge of the 5 armed post-merge execution atoms for the write-off immutability tranche (migration `0296_writeoff_evidence_immutability.sql`, merged in PR218)
**Verdict**: **PASS — 11/11 atoms discharged at execution, zero residue, non-vacuity confirmed both directions**

## Verification environment (honest provenance)

The lane verify database `lease_purchase_os_pe_verify` was recreated empty by concurrent fleet activity mid-probe (observed: populated with fixtures at T-20min, zero tables at probe time, autovacuum-only activity). Rather than race the shared database, verification executed against `lease_purchase_os_sr_probe` — a template clone of `lease_purchase_os_tp_verify` (migration tip 0295, chain-identical to canon through 0295) with migration `0296` applied byte-verbatim from the canon tree. Schema, constraints, triggers and fixture rows are therefore the real estate bytes, not a mock. Both probe-target triggers verified live and enabled (`tgenabled='O'`) before probing.

Fixture: one prepared write-off (`6b0d58ef-db39-48c0-9808-5bc2b61b6ceb`, `source_reference='sr-pr218-probe-fixture'`, `synthetic=true`) inserted against negative balance `d8163ba0` (the one balance carrying no active write-off — `one_active_per_balance` unique constraint enforced at insert time, itself positive texture). Clone inventory at probe time: 1 completed, 1 cancelled, 1 prepared (fixture).

## Atom discharge

| # | Atom | Expectation | Result | Verdict |
|---|------|-------------|--------|---------|
| 1 | UPDATE `amount_cents` on completed | REFUSED | ERROR: "completed write-off rows are immutable … (UPDATE)" | PASS |
| 2 | UPDATE `write_off_basis` on completed | REFUSED | ERROR: identical doctrine message | PASS |
| 3 | status regression completed→prepared | REFUSED | ERROR: identical doctrine message | PASS |
| 4 | DELETE completed | REFUSED | ERROR: identical doctrine message (DELETE) | PASS |
| 4b | non-vacuity: completed rows unchanged | 0 poisoned | 0 poisoned / 1 total | PASS |
| 5 | UPDATE cancelled row | REFUSED | ERROR: "cancelled write-off rows are immutable … the cancellation is the documented reversal of intent and is itself evidence" | PASS |
| 6 | DELETE prepared draft | REFUSED (spec-exceeding) | ERROR: "write-off rows cannot be deleted: even a prepared draft is audit evidence of intent once recorded" | PASS |
| 7 | UPDATE prepared draft content | SUCCESS (legitimate pre-completion mutation) | UPDATE 1 (rolled back) | PASS |
| 8 | prepared→completed ceremony UPDATE (full coherence bundle: amount+basis+journal+completed_by≠prepared_by+completed_at) | SUCCESS — the two-key ceremony is not blocked by the guard | UPDATE 1 (rolled back) | PASS |
| 9 | parent `settlement_negative_balances` UPDATE (`original_amount_cents`, `negative_handling`) | REFUSED | ERROR: "append-only/immutable and cannot be UPDATE" | PASS |
| 10 | parent DELETE | REFUSED | ERROR: "append-only/immutable and cannot be DELETE" | PASS |
| 11 | triggers live on correct relations | both present | both present, correct `tgrelid` | PASS |

Atom 9 initial probe used a nonexistent column (`amount_cents` — the parent's amount column is `original_amount_cents`); probe defect, corrected and re-executed — recorded here honestly rather than silently.

Post-probe state verification: table counts identical to pre-probe inventory (minus the fixture after cleanup). Successful atoms 7/8 executed inside rolled-back transactions by design — zero mutation residue regardless of outcome.

## Positive control: immutability binds the superuser too

Fixture cleanup's first attempted plain DELETE as superuser (`postgres`) was **refused by the trigger** — the guard is role-independent, matching the byte-verified `security invoker` + `OLD.status`-only discrimination (no GUC, no `current_user` inspection anywhere in the trigger function). This is the same texture the audit-chain append-only trigger demonstrated in the misattribution probe: the estate's evidence-immutability triggers bind every principal, and legitimate maintenance requires the deliberate, auditable disable/delete/re-enable ceremony. Cleanup executed exactly so, with **trigger re-enable verified** (`tgenabled='O'`) and zero fixture residue confirmed — the cleanup procedure itself double as the control that the protection is real, not decorative.

## Security analysis

1. **The attestation-laundering vector is closed at execution, not just at bytes.** Pre-repair probe (filed in `write-offs-evidence-mutability-probe-2026-12-31.md`) executed UPDATE 42-style mutation of completed rows; post-repair, every mutation shape — amount rewrite, basis rewrite, status regression, deletion — is refused with doctrine-literate error text. The genus instance measured open is measured closed.
2. **The ceremony survives the guard.** Atom 8 is the load-bearing positive control: the legitimate prepared→completed transition (itself a prepared-predicate UPDATE carrying the two-key coherence bundle) passes the trigger by construction, because discrimination is on `OLD.status` alone. Irreversibility accrues exactly at the terminal act — the PR217-repaired isomorphism holds at the evidence plane.
3. **Spec-exceeding draft protection verified**: even prepared drafts cannot be deleted (atom 6) while remaining content-mutable (atom 7) — the exact pair the doctrine requires: intent is evidence once recorded, but unfinished documentation stays editable.
4. **Parent belt-and-suspenders confirmed at execution**: the birth record (`settlement_negative_balances`) now refuses UPDATE and DELETE through `prevent_update_delete()` — angel's formulation ("protected the birth record, left the death certificate rewritable") is closed on both documents.
5. **Role-independence execution-proven**: the trigger binds the superuser; a fortiori every runtime lane. Combined with the actor-identity census (lanes are real) and the grant plane (`legacy_mutable` breadth still registered), this tranche removes one full genus instance from the anonymous-width exposure surface.

## Residuals and honest limits

- Verification executed on a clone of the transport lane's database, not a fresh canon-chain build — the migration chain through 0295 is byte-identical to canon (same integration branch family) and 0296 was applied byte-verbatim from this tree, but a fresh-chain rebuild remains the gold-standard deployment witness. The estate CI's own merged test discharge (byte-verified pre-merge in `pr218-writeoff-immutability-tranche-security-verification-2026-12-31.md`) covers the fresh-chain path.
- `lease_purchase_os_sr_probe` persists as the security lane's dedicated probe database (zero inter-lane contention); the clone inherited transport-lane fixture data, which was not mutated — all probe mutations rolled back or fixture-scoped, verified.
- The shared `pe_verify` wipe mid-probe is registered as an infrastructure species observation: lane verify databases on this host are subject to concurrent-lane recreation; verification provenance must name the database actually probed (done above).

## Queue impact

Write-off immutability genus instance: **closed at execution**. Remaining watching queue unchanged: SR-DP-1 (PR207) + PR206 residue; definer-validation repair wave (trilogy execution-proven); escrow refund-before-termination bypass; anonymous-width tranche; step-up ×2; pg_temp; money-immutability generalization.
