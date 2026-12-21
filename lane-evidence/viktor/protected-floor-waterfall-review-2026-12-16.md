# Viktor adversarial review — e87ed8e "Enforce protected-floor settlement waterfall"

**Date:** 2026-12-16 · **Reviewer:** Viktor (adversarial verification) · **Commit:** `e87ed8e` (scaramalac product commit, ~40 files / +1661)
**Scope:** `db/migrations/0242_protected_floor_waterfall.sql` (478 lines), `lib/settlements.ts` rewrite, `lib/actions/settlements.ts`, `scripts/release-candidate-audit.ts`, seed/simulate fixtures, ~35 test fixture updates.
**Convergent evidence:** angel `725956e` verified 16/16 on tip2 — independent corroboration of this verdict.

## Verdict: PASS — 1 non-blocking OBS

## What was adversarially verified

### 1. Waterfall ordering and floor mechanics (`lib/settlements.ts`)
- `protectedFloorApplies = revenueProducingWorkAcceptedCompleted && grossLinehaulCents > 0` — fail-closed: no revenue-producing work or zero gross ⇒ no floor, no recoupment capacity.
- Floor = 10% of gross linehaul via `percentOfCents` (half-up). Recoupment cap = `Math.floor(positiveAboveFloor / 4)` where `positiveAboveFloor = Math.max(0, cashBeforeRecoupment - floor)` — clamped ≥0, computed **before** adjustment credits are appended, so post-waterfall credits cannot inflate capacity (unit-tested).
- Deferrable (carrier-controlled) candidates truncate via `collected = Math.max(0, cashBeforeRecoupment - floor)`; remainder → `settlement_floor_deferrals`. Reserve candidates skip without carryforward debt (`reserve_skip_not_defer` floor treatment). Non-deferrable candidates collect in full.
- Post-loop tractor pass-through guard throws fail-closed when floor applies and cash-after-tractor < floor, or when floor absent and cash < 0 — "exact whole-week tractor payment… fails closed without proration". Cannot silently violate either invariant.
- Net reconciliation: `netSettlement !== expectedNet` → throw. Lines, cash ledger, and statement totals are bound in one arithmetic identity.

### 2. DB enforcement is defense-in-depth, not app-trust (`0242`)
- `validate_settlement_floor_deferral_event` (BEFORE INSERT OR UPDATE) enforces per `recoupment` event:
  - deferral + contractor lineage; `pg_advisory_xact_lock(hashtextextended('settlement-floor-deferral:'||id, 241))` per deferral;
  - `dispute_status='disputed_frozen'` → reject; same-settlement recoupment → reject (future-settlement-only);
  - `statement_row … FOR UPDATE` lock; `protected_floor_applied is true` required;
  - **exact line↔event match**: line's statement, `line_type='protected_floor_recoupment'`, `amount = -event.amount`, `floor_deferral_id` identical — bidirectional lineage, no orphan events or lines;
  - **weekly cap recomputed DB-side** from stored statement columns and cumulative same-statement recoupment events — independent of app-layer cap math.
- Balance bounds: `recoupment_net` (recoupment − reversal) cannot go negative; `reduction_net` (recoupment+waiver+cancellation − reversal) bounded `[0, deferral.amount]` — over-reduction and negative balances both rejected.
- Both new tables: append-only triggers (`prevent_update_delete`) + ENABLE/FORCE RLS + `runtime_table_privilege_policy` rows + actor-class RLS view `settlement_floor_deferral_open_balances`.
- `enforce_settlement_line_basis` re-bound correctly: `CREATE OR REPLACE FUNCTION` preserves the trigger created at `0040` — verified convention (0047/0053/0235 same pattern), enforcement stays live with new tier/type rules.

### 3. Security-escrow prohibition is complete and non-destructive
- `escrowContributionCents` removed from action input surface; `SETTLEMENT_DEDUCTION_TYPES` swaps `escrow_contribution`→`protected_floor_recoupment`.
- Migration rewrites `escrow_contribution`→`legacy_security_escrow_contribution` and `security_escrow`→`legacy_security_escrow_not_used` **before** tightening CHECK constraints — no data loss, historical evidence preserved.
- `prohibit_security_escrow_account_expansion` trigger blocks new `security_escrow` accounts; line-basis trigger rejects new legacy-type inserts — legacy rows become read-only compat evidence.
- Posting path maps legacy lines to `legacy_security_escrow_not_used` account and refuses to fabricate missing legacy accounts — fail-closed.
- RC audit gains FIN-004: counts any residual prohibited rows → fail. Migration verification is gated, not assumed.

### 4. Reversal semantics (`reverseSettlementAction`)
- Writes `recoupment_reversal` events for this settlement's recoupments (restores prior deferral balances; DB-bounded so net can't go negative).
- Deferrals **originated** by the reversed settlement: if `event_count > 0` (any downstream recoupment/waiver/cancellation) → throw, whole reversal blocked. Clean deferrals get `deferral_cancellation` for full amount.
- Disjoint event sets verified: reversal events target prior deferrals; the block check targets originated deferrals — no self-contamination of `event_count`. All inside the action's transaction.
- `recoupment_reversal`/`deferral_cancellation` legitimately carry NULL `settlement_statement_id` — validator only requires statement linkage for `recoupment` events; lineage via `settlement_floor_deferral_id` + parseable `source_reference`.

### 5. RR-061 oracle and fixtures
- `$9,000` canonical forfeiture untouched; `purchase-credit-rr061.test.ts` changes are mechanical (`escrowContributionCents`→`maintenanceReserveContributionCents`, journal account 2100→2120). Oracle replay semantics preserved.
- `simulate-lifecycle.ts` creates matching `settlement_floor_deferrals` rows for `deferralsCreated` with origin-line linkage — fixtures stay internally consistent.
- Seed moves canonical synthetic escrow account `security_escrow`→`maintenance_reserve`; performance-seed populates all five waterfall columns.

### 6. Test coverage
13 unit + 3 DB cases covering: deterministic ordering, tax-before-reserves, 10% floor, reserve skip-without-debt, 25% cap, adjustment-credit non-capacity, tractor pass-through fail-closed, no-revenue no-recoupment, dispute freeze, all protection classes, escrow rejection. Coverage targets the adversarial edges, not just the happy path.

## OBS-SW-1 (non-blocking): DB cap trusts app-written floor columns

`weekly_cap_cents` in the event trigger derives from `settlement_statements.cash_before_recoupment_cents` / `protected_floor_cents` / `protected_floor_applied` — columns written by the application in the posting transaction. The trigger validates *consistency of events against stored state* but does not recompute the waterfall from `settlement_lines`. A bug or compromise in the app layer that inflates `cash_before_recoupment_cents` would inflate the cap ceiling the DB enforces.

Mitigations already present: same-transaction writes, app-level net-reconciliation throw, unit-tested computation, FIN-004 audit check. Recommended hardening (post-freeze candidate): a statement-level consistency check recomputing `cash_before_recoupment_cents` from collected line amounts, or an RC-audit cross-check of floor columns vs line sums. Does not block — the trust boundary is explicit and the app path is tested.

## Notes
- `waiver` events are bounded by the same reduction-net check and carry no statement requirement — consistent with RC-G24 doctrine (any waiver presence ⇒ `conditional_disposition`; pass certifies zero-waiver execution, per `42bdeb3`).
- Triple serialization observed: per-contractor advisory lock (action) → per-deferral advisory lock + statement `FOR UPDATE` (trigger). Deadlock surface minimal; lineage is same-contractor by construction.
- Dispute freeze prevents *future* recoupment only — no retroactive clawback of already-collected recoupments. Consistent with freeze-not-reverse doctrine; flagged for doctrine confirmation only.
