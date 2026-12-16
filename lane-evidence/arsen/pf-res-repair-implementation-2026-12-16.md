# PF-RES-1..4 + OBS-SW-1 — Protected-Floor Settlement Waterfall Ledger Repair (Arsen implementer lane)

CTO assignment: freeze-blocking money-path repair. Binding doctrine: `lane-evidence/cto/pf-res2-temporal-doctrine-2026-12-16.md`,
Alva/Viktor pins in `lane-evidence/alva/pf-res-standby-design-review-2026-12-16.md` (outcome mapping inversion correction,
legacy post-time activation distinct source references, corrected-statement capacity-equivalence pin).

## Implemented surfaces

### 1. Migration `db/migrations/0244_protected_floor_lifecycle_repair.sql` (renumbered from 0243 after upstream collision)
- **`settlement_floor_deferral_dispute_events`** — append-only table (update/delete triggers raise), one row per transition,
  `determination_outcome text check in ('contractor_caused','not_contractor_caused')`; trigger enforces outcome pairing
  (finally_determined requires outcome, disputed_frozen must not carry one); unique `(organization_id, source_reference)` —
  legacy post-time activation events use deterministic distinct suffixes (`:void-reversal`, `dispute-cancellation-${id}`) per the pin.
- **Recoupment validation trigger** on `settlement_floor_deferral_events` — temporal ordering (recoupment only in a week
  strictly later than the origin week, canonical week key = settlement `period_start`), weekly cap aggregation per contractor
  per canonical week across all active (non-void, non-corrected) statements, cap = `positive_above_floor/4`, dispute-frozen
  rejection, exact line/event correspondence.
- **Exclusion constraint** `settlement_statements_no_overlap_per_contractor` (gist, daterange `[]`, `where status not in ('void','corrected')`) —
  overlapping active periods per contractor prohibited at the database layer.
- **`settlement_open_floor_deferral_balances` view** derives dispute status from the latest event (no mutable status column).
- Privilege registry rows (runtime role grants) included in-file.

### 2. `lib/actions/settlements.ts`
- **`voidSettlementDraftAction`** (permission `settlement.draft`, draft/pending_review/approved scope): reverses the
  statement's recoupments exactly (`recoupment_reversal` events with `:void-reversal` source references), originated-deferral
  guard uses **net** recoupment (`net_recouped_cents > 0` blocks — reverse-order unwinding stays lawful), cancellation amount =
  outstanding balance (amount − net reductions, reversal-sign-aware netting identical to the canonical view), skip when ≤ 0;
  ancillary charges restored to `authorized` exactly matching the draft-sweep population; statement becomes `void`.
- **`transitionFloorDeferralDisputeAction`** (permission `settlement.correct`): outcome-pairing validation mirrors the trigger;
  `not_contractor_caused` writes `deferral_cancellation` for the remaining balance (write-off, never recouped);
  `contractor_caused` needs no ledger effect — recoupment eligibility restored by derived status. Idempotent via unique source reference.
- **`createSettlementDraftAction` recoupment sweep temporal-maturity filter** — future-originated deferrals are never swept
  (they can never lawfully recoup; sweeping them previously caused trigger rejections in sibling suites).
- Both actions pass `userId` in `withDbContext` consistent with upstream pattern.

### 3. `scripts/release-candidate-audit.ts` — FIN-005 OBS-SW-1 cross-check
Floor = `(gross*1000+5000)/10000` when applied; cash_before_recoupment = contractor_compensation + waterfall line sums
excluding `protected_floor_recoupment`; cap checks per canonical week. Scoped to non-synthetic rows (synthetic direct-insert
fixtures bypass the engine by design). Arithmetic verified against `lib/settlements.ts` and empirically against seeded harness.

### 4. UI + docs
- `app/(authenticated)/settlements/page.tsx` — void form (reason required, confirm button) for draft/pending_review/approved
  rows under `settlement.draft` permission, exact reverse-form pattern. Detail page intentionally read-only; dispute transitions
  are machine-level per blueprint.
- `docs/settlement-processing-sop.md` — sections E2 (void discipline) + E3 (dispute lifecycle) documented.

## Test evidence (all green on the seeded harness, port 5498)
- `tests/unit/settlement-floor-lifecycle-repair-db.test.ts` — **7/7**: append-only enforcement probes via `migrationFixtureDb`
  (owner lane hits the trigger; systemDb is permission-walled per upstream precedent), temporal ordering, overlap exclusion,
  weekly cap aggregation including **void frees capacity** AND **corrected frees capacity** negative control (3001-cent probe
  rejected, post-correction replacement recoups full 4000; final balance outstanding 1000 / recouped 4000 — the Alva/Viktor pin),
  dispute outcome pairing at the trigger layer, orphan-line negative control.
- `tests/unit/settlement-floor-lifecycle-actions.test.ts` — **14/14** (incl. PF-RES-3 dispute branch matrix: freeze without
  outcome accepted, freeze with outcome rejected, final without outcome rejected, contractor_caused no-ledger-effect,
  not_contractor_caused write-off exactly outstanding, intent/freeze sequencing). Fixtures use per-test isolated contractors +
  own contract_instances rows (shared seed contractors are nondeterministic under temporal ordering + deferral sweeping);
  2032+ tag-derived windows; `carrier_controlled_market_driven` protection class.
- Sibling collision fallout repaired and verified: ancillary-settlement-cycle 3/3, ancillary-accounting-lifecycle, correction-action-permission-boundary
  (far-past tag-derived windows — `current_date` windows collided with seed occupancy 2026-12-01..2027-01-06),
  database-foundation 42/42 (pinned canonical seed config version `1.0.4-supplemental-modeling-input-2026-12-10`),
  settlement-protected-floor-waterfall-db 3/3, settlement-escrow green.
- Final battery: lint green, legal validation green, secret scan green, tsc green; build + scratch-chain verification +
  residual 4-suite collision batch results reported in the push commit message.

## Notes / boundaries
- Pre-existing cross-file race class in equipment-group/kpi-operating/purchase-payment-allocation config-version selection is
  NOT introduced by this work (existed before); database-foundation hardened by pinning as a same-class repair.
- Scratch-database chain verification (`pg-validation/chain-verify-scratch.mts`) proves migration 0244 as-written produces the
  final schema cleanly end-to-end (the seeded harness was converged manually mid-development before the outcome-mapping edits;
  the scratch chain is the definitive proof).
