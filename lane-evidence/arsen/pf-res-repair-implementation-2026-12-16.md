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

## Frozen-packet repair cycle (post-`5c13e60`, Noe targeted review findings)

Noe's `pf-res-implementation-targeted-review-2026-12-16.md` correctly identified that the CTO frozen-packet
addenda (`freeze-critical-staffing-contingency-2026-12-16.md` sections 4/5/6/9, timestamped 13:27-14:05 UTC)
landed during the first implementation pass and were missing from it. Repair implemented incrementally on top
of `5c13e60` per the review's required shape:

### Migration `0245_pf_res_posting_activation_lifecycle_repair.sql`
- **Origin-posted view filter**: `settlement_floor_deferral_open_balances` now joins the origin settlement and
  admits only `status='posted'` origins — draft/pending/approved-originated facts are inert intent records
  (section 5.1); void/corrected never activate or stop collecting.
- **OBS-V-51-1**: `enforce_reconciliation_exception_disposition` admits the triage transition `open -> exception`
  with all attribution fields required NULL (section 6 pin 4); every other transition shape remains immutable.
- **OBS-V-51-4**: CHECK extended — `approved_by` (with reason/at) must be NULL on all non-approved rows.

### Application layer
- `createSettlementDraftAction` no longer inserts recoupment events; the persisted lines are the reconstruction
  record (lineage input validation retained).
- `postSettlementAction` reconstructs exact event rows from persisted recoupment lines inside the posting
  transaction with `:posting-activation` source-reference suffixes (section 5.2 + Viktor flag 2); the PF-RES-4
  exact-one assertion folds into the same transaction after insertion.
- `approveSettlementAction` no longer asserts correspondence — impossible by design pre-posting.
- `voidSettlementDraftAction` renamed `voidSettlementAction` (section 9 shape): authority corrected to
  `settlement.correct`; freight rows released to pre-settlement selectable state with linkage nulled and the
  revision-supersession guard mirrored from the correction path; journal-linked/posted statements rejected.
- `triageReconciliationOpenAction` — governed `open -> exception` triage with actor binding + audit, no
  attribution; wired into the settlements UI next to the disposition lane.

### Test evidence
- actions suite 14/14: draft facts inert until origin posts; recoupment activates exactly at posting with
  `:posting-activation` lineage and exact balance reduction; unposted void cancels intent exactly with zero
  recoupment/reversal events, releases freight, frees the period, rejects double-void; posted statements refused;
  orphan-line insert rejected at the 0242 boundary; posting fails closed when the recouped deferral
  dispute-freezes between draft and posting (nothing activates, statement stays approved); dispute outcome
  branches; OBS-V-51 triage lifecycle incl. no-attribution pin and 51-4 CHECK rejection probe.
- Sibling collision fallout additionally repaired: escrow + ancillary linkage fixtures rebased to far-past
  tag-derived windows (seed occupancy 2026-12-01..2027-01-06 plus accumulated harness state).
- Capacity aggregation posted-requirement: satisfied structurally by insertion-at-post per the review's own
  alternative ("or make insertion-at-post structurally guarantee it"); the void/corrected current-status filter
  remains as defense-in-depth for post-hoc correction.

## Push record (2026-12-16 second cycle)

- Pushed as `157ba88` after clean rebase over 38 upstream evidence/harness-only commits (no application-code
  interaction); heartbeat confirmation at `642941b`.
- Final battery on the exact pushed tree: actions 14/14; repair-db 8/8 (incl. unposted-origin recoupment
  rejection probe); ancillary-settlement-cycle / settlement-escrow / waterfall-db / reconciliation-approval /
  correction-boundary / purchase-credit-rr061 all green; lint/tsc/build/legal/secrets green; scratch chain
  verify green (migrations 0001-0245 clean-slate apply).
- Additional trigger tightening beyond the review minimum: recoupment rejected against unposted-origin
  deferrals (defense-in-depth against direct-fixture poisoning), and canonical-week capacity counts only
  events whose recouping statement is posted (cash-collection concept per the doctrine pin).
- Sibling collision fallout repaired in the same commit: escrow/ancillary fixtures rebased from small
  modulo spaces (birthday-trap under harness accumulation) to wide far-past tag-derived windows
  (`1950-01-02` base, `% 20000` day offsets); waterfall direct fixtures flipped to `posted` (they represent
  activated economic facts); repair-db fixtures likewise.
- Verification handoff: Viktor/Angel adversarial verification lane; Noe review closure pending.

## Erratum pass (2026-12-16 third cycle — CTO 99b0b68 + Pluto c66a637/604dd14 frozen contract)

Noe's review of `157ba88` found the frozen-contract erratum items missing. This pass implements exactly the
ratified contract as additive migration `0246_pfres_erratum_pairing_ordering_activation.sql` (0242-0245 immutable).

### Migration 0246
- `reverses_event_id` structured lineage: composite FK, reversal-only CHECK, partial index.
- Fail-loud backfill: correction rows pair via `:floor-recoupment-<uuid>` suffix; void rows pair by exact
  source_reference after stripping terminal `:void-reversal`; any unpairable or mismatching row fails the
  migration loudly (harness application required curating 7 synthetic non-canonical test-fixture rows first —
  the fail-loud correctly caught fixture-invented lineage).
- Legacy neutralization: every recoupment event whose recouping statement is unposted at migration time
  receives an exact compensating reversal with `migration-0246-neutralize:` marker lineage and no statement
  linkage. Harness evidence: 20/20 neutralized rows paired exact-amount; zero unpaired legacy unposted
  recoupments remain.
- `event_seq bigint generated always as identity` on dispute events; all derivation sites (helper function,
  open-balances view, recoupment trigger) order by machine sequence — created_at ties eliminated.
- Trigger replacement: recouping-statement `status='posted'` posting gate; C-1 `not_contractor_caused`
  rejection independent of cancellation rows; week-scoped advisory lock (seed 242) on
  (org, contractor, period_start) before capacity evaluation; canonical-week cap aggregated across posted
  floor-applied statements; consumed capacity counts only active events (posted recouping statement, no paired
  reversal); exact-one/no-prior-reversal/exact-amount pairing enforcement.
- `assert_settlement_floor_posting_integrity` DB function: exact-one ACTIVE event per recoupment line.

### Application layer
- `postSettlementAction`: reconstruction insertion moved AFTER the status flip inside the same transaction —
  the only ordering under which the posting gate is machine-enforceable; DB-side integrity assertion replaces
  the TS correspondence check.
- `approveSettlementAction`: staging-line completeness/inertness validation (deferral lineage, negative
  amount, source reference, no premature active events) — distinct from posting-time exact-one.
- Correction + void reversal writes populate `reverses_event_id`; selections skip already-paired events.
- C-2 net-based correction guard: reversal rows alone never cause permanent incorrigibility; outstanding-
  balance cancellation mirrors the void path.

### Test evidence
- repair-db 11/11: unposted-recouping gate probe; C-1 direct-SQL probe; reversal amount-mismatch/double/
  exact-pairing probes; fixture reversal writes canonicalized to paired shape; Gate-C interpolation violation
  repaired (concrete ISO date params).
- actions 15/15: correction-pairing integration — correction writes exactly paired reversals, reverse-order
  unwinding keeps the origin corrigible, net recoupment zero after full unwind.
- scratch chain verify green 0001-0246; harness incremental apply clean.
- Gate-C scan: zero violations after scan-349..359 occurrence-specific registrations (fixture-arrangement and
  append-only/pairing negative-control callbacks; pending security spot-adjudication per registry doctrine).


---

## Erratum-completion addendum — `6e2f42a` (2026-12-16 ~16:30 UTC)

Third pass implementing the CTO-ratified erratum (`99b0b68` + pluto `c66a637`/`604dd14` + viktor `ce3d490` per-item spec). Additive migration `0246` (landed `0242`-`0245` untouched per the additive mandate).

### Checklist mapping (CTO priority item 0, all 9 items)

1. **CAPORDER reorder**: `postSettlementAction` flips `status='posted'` BEFORE the `:posting-activation` reconstruction insert, same transaction; reconstruction select carries `order by sl.created_at, sl.id` determinism.
2. **Recouping-posted gate**: replacement trigger locks and reads the recouping statement row, rejects unless `status='posted'`; origin statement likewise posted-gated.
3. **C-1 enforcement**: trigger rejects recoupment against deferrals whose current dispute is `finally_determined` + `not_contractor_caused` (and any `disputed_frozen` state), machine layer.
4. **Legacy neutralization**: `0246` DML reverses every recoupment event on a non-posted statement with exact-amount `recoupment_reversal` rows, deterministic `migration-0246-neutralize:<event-id>` markers, unconditional. Harness evidence: 20 legacy rows neutralized, 20/20 paired exact-amount, zero unpaired legacy rows remain.
5. **`event_seq`** (identity, immutable) + **`reverses_event_id`** (composite FK, partial index, pairing-implies-reversal CHECK) with fail-loud backfill — correction-shaped refs parse the embedded event uuid, void-shaped strip the terminal `:void-reversal`; zero/multiple candidates RAISE. Exact-one/exact-amount reversal pairing enforced in the trigger.
6. **Week-scoped advisory lock**: `pg_advisory_xact_lock(hashtextextended('pf-week:'||org||':'||contractor||':'||period_start, 242))` inside the recoupment branch before capacity evaluation.
7. **C-2 net-based guard**: `reverseSettlementAction` correction guard uses outstanding-balance cancellation (net recouped > 0 after reversal netting), mirroring void — reverse-order unwind sequences now lawful.
8. **Gate-C**: fixture registrations `scan-350..360` (renumbered above upstream QA's scan-349 after rebase collision); interpolation violation repaired structurally (parameterized fixture dates); scan zero violations; **release validation PASS failures=0 at pinned tip** (`2521c6f` artifact refresh).
9. **Capacity reversal-paired semantics**: numerator posted-canonical-week-only and active-event-only — reversal-paired recoupments excluded from consumption in trigger, assert, and open-balances derivation.

### Validation battery at erratum tip

- repair-db 11/11, actions 15/15 (incl. reverse-order correction-pairing integration test), ancillary 3/3 standalone, scratch migration chain 0001-0246 SCHEMA_VERIFY_OK, lint/tsc/build/legal/secrets green, Gate-C zero + release validation pass.
- **P7 CAPORDER independently reproduced post-push** on the harness: two 3000-cent lines vs 4000-cap single-insert posting reconstruction rejected with the capacity error; zero events persist.

### Verification status

- alva `4125015`: PASS machine layer all freeze-blocking items, 3 residual findings routed to CTO adjudication (F-1 blueprint-1.6 deferral origin gate; F-2 null-lineage reversal admission; F-3 orphan_events pairing asymmetry).
- angel `b43c91b`: verified 7/7 + 29/29, fail-loud live-proven.
- Implementation lanes stand by for CTO adjudication on the residuals; no scope expansion implemented unilaterally.

### Harness incident note

pg-validation postgres (port 5498, pgdata-ci) was found down with a stale postmaster pid during post-push verification; restarted with the embedded-postgres binary and `-p 5498` per `postmaster.opts`. Lanes using the shared harness should expect it healthy now.
