# Viktor standby design packet — PF-RES-1..4 + OBS-V-51-1/51-4 repair unit

**Status:** STANDBY per CTO `f83b1af` §1 — authorized independent design work, NO landing until (a) 14:30 UTC with no Arsen implementation claim, or (b) Arsen cedes. If Arsen lands first this converts to primary-review prep.
**Blueprint:** Pluto `f12e4cf` §2 shapes (binding), CTO `c0b8ee3` repair-not-waiver adjudication, temporal doctrine `cecfc97`, OBS dispositions `fb1c686` §4.
**Base tip:** `51ab1cf`+ (migration head `0243`; new work = `0244+`). File ownership if activated: `db/migrations/0244+`, `lib/actions/settlements.ts`, `lib/settlements.ts`, posting-time validation.

## Design decision — PF-RES-1 shape: facts become effective at POST

Of the three blueprint-acceptable shapes (post-time creation / posted-conditional effects / draft-cancellation path), the coherent minimal composite is **create deferral+recoupment facts inside `postSettlementAction`'s transaction** rather than at draft:

- Draft continues to compute the full waterfall (`calculateSettlement` + `priorFloorDeferrals` from the open-balances view) and writes `settlement_lines` with `line_type='protected_floor_recoupment'`, `floor_deferral_id`, `waterfall_tier`, plus `protected_floor_waterfall_proof` JSON — the draft records INTENT, not ledger effect.
- At post: insert `settlement_floor_deferrals` (origin = now-posted statement) + `settlement_floor_deferral_events` (`recoupment`, linked to the statement's recoupment lines). The existing `validate_settlement_floor_deferral_event` trigger validates each insert against committed effective state — chronology, dispute state, cap, lineage all enforced at the moment effects become real.
- Stale-draft exposure (dispute arose, capacity consumed by another posting, backdated period) fails CLOSED at post → statement stays `approved`, operator corrects/re-drafts. Rare, honest, matches blueprint's sanctioned tradeoff.
- Abandoned/rejected/voided drafts leave ZERO ledger footprint — no cancellation path needed because there is nothing to cancel. This is strictly cleaner than option (c) which still requires every abandonment to be actively voided.
- Reversal (`posted→corrected`) already writes `recoupment_reversal` + `deferral_cancellation` — unchanged.
- View semantics become trivially correct: balances derive only from posted statements' facts; draft/pending/approved statements contribute nothing. No view rewrite needed for PF-RES-1 (the view already sums events/deferrals which now only exist post-posting).

**Rejected alternative — keep draft inserts + status-conditional view:** draft events still consume raw trigger capacity (`new_reduction_cents > amount_cents` sums ALL events), so an abandoned draft permanently blocks future recoupments against that deferral at INSERT-validation time — PF-RES-1's defect in a different costume, plus requires post-time revalidation anyway for the posted-effective truth. Strictly worse.

**Concurrency note:** two drafts may both calculate recoupments against the same open balances (advisory lock serializes draft creation but doesn't reserve). First to post wins; second fails trigger validation at post → re-draft. Acceptable per blueprint; document in runbook.

## PF-RES-2 — temporal doctrine `cecfc97` implementation

1. **Chronology:** in `validate_settlement_floor_deferral_event`, for `recoupment` join origin statement via `deferral_row.origin_settlement_statement_id → settlement_statements.period_start` and require `recouping_statement.period_start > origin.period_start` (strict; same-week prohibited across distinct rows). Replaces the `origin = recouping` identity check.
2. **Overlap prohibition:** draft creation upgrades the exact-pair check (`lib/actions/settlements.ts:79-86`) to ANY overlap for same contractor across active statuses (`draft,pending_review,approved,posted` — exclude `corrected`,`void` so reversed periods can be re-drafted). Mirror at DB level: new trigger on `settlement_statements` (insert + status transitions into active set) rejecting overlap — money-path doctrine prefers DB enforcement, prevents app-bypass.
3. **Canonical week capacity:** cap aggregates per contractor per `period_start` week-key across ALL recoupment events whose recouping statement shares that `period_start`. Implementation: `weekly_cap = floor(Σ_{s ∈ contractor's statements with period_start = W} greatest(0, cash_before_recoupment - protected_floor) / 4)`? — or per-statement `/4` then summed? With overlap banned, single-statement weeks dominate; choose `floor(sum(positive_above_floor)/4)` computed once for determinism, and `recoupment_sum` = events joined through statements where `period_start = W`. Both sums must use the same effective-event basis as PF-RES-1 (post-only facts ⇒ automatically consistent).
4. **Negative tests:** backdated recoupment (period_start ≤ origin), same-week distinct-statement recoupment, overlapping-period draft rejection, split-period capacity multiplication attempt.

## PF-RES-3 — dispute lifecycle

- New append-only table `settlement_floor_deferral_dispute_events`: `id, organization_id, settlement_floor_deferral_id, event_type ('dispute_raised','finally_determined'), reason text not null, evidence_document_id?, actor_user_id, created_at`. Triggers: validate deferral lineage + actor context (mirror 0243's `app_actor_type()`/`app_current_user_id()` binding), append-only (prevent_update_delete).
- **Derived state:** view `settlement_floor_deferral_open_balances.dispute_status` becomes derived — `disputed_frozen` when latest event is `dispute_raised`, `finally_determined` when latest is `finally_determined`, else `not_disputed`. (Keep semantics: frozen blocks recoupment AND exclusion from `priorFloorDeferrals` — the draft query already filters `dispute_status<>'disputed_frozen'` on the view, so derived state propagates automatically.)
- **Trigger change:** `validate_settlement_floor_deferral_event` recoupment check reads DERIVED dispute state (latest dispute event) instead of the immutable column. The `dispute_status` column on `settlement_floor_deferrals` becomes vestigial-initial — migration backfills dispute events for existing `disputed_frozen`/`finally_determined` rows so derived state reproduces current values exactly.
- **Actions:** `raiseFloorDeferralDisputeAction` + `resolveFloorDeferralDisputeAction` (management permission, reason required, auditLog). Transition rules: `dispute_raised` allowed from any non-frozen state (the point is post-creation disputes); `finally_determined` only when currently frozen (can't resolve an unraised dispute); events append-only so history preserved. Positive test: collectible deferral → dispute_raised → recoupment rejected → finally_determined → recoupment allowed.
- **Edge:** dispute raised BETWEEN draft calculation and post → post-time event insert fails frozen-check → settlement stuck approved → operator resolves dispute or corrects settlement. Fail-closed, correct.

## PF-RES-4 — reverse completeness (folds into post-time validation)

Under facts-at-post, within `postSettlementAction` after inserting events: assert exact-one correspondence — every `settlement_lines` row `line_type='protected_floor_recoupment'` for this statement has exactly one `recoupment` event with matching `settlement_line_id`, `floor_deferral_id`, `amount_cents = -line.amount_cents`; and no event lacks its line (trigger already enforces event→line). Negative test: orphan recoupment line (direct SQL fixture) → post validation raises. Implement as a `assert_settlement_floor_posting_integrity(statement_id)` SQL function called in the posting transaction — keeps logic DB-side per money-path doctrine.

## OBS-V-51-1 repair (folded per `fb1c686`)

Two lawful options; recommend **transition path**: extend `enforce_reconciliation_exception_disposition` to permit `open→exception` and `open→matched` with the SAME actor-binding requirements as the exception→approved_exception lane (management context, approved_by = app_current_user_id(), reason required for →exception? — for →matched a reason is still good practice; CHECK currently forbids reason/at on non-approved statuses so the CHECK must be extended to allow transition-metadata on open→matched/exception OR route through approved_exception only). Simplest coherent: allow `open→exception` only (then existing disposition lane completes it) — one new transition, minimal CHECK surgery. `open→matched` would need its own attribution semantics — defer unless CTO prefers.
Alternative per CTO: declare `open` insert-never and tighten the status CHECK to exclude it — but the column DEFAULT is 'open', so this requires default change + data audit; transition path is less invasive.

## OBS-V-51-4 repair (trivial, same migration)

Extend `reconciliation_records_approved_exception_disposition_ck` so `approved_by` (and reason/at) are constrained on ALL statuses — e.g., non-`approved_exception` rows require `approved_by is null` too, OR allow attribution columns only on rows that reached them via lawful transitions (trigger already blocks post-hoc mutation; the CHECK just needs `approved_by is null` for non-approved_exception to kill insert-time noise).

## Test plan (positive + negative per blueprint)

- Lifecycle: draft→abandon leaves view unchanged; draft→post activates facts; posted→corrected restores via existing reversal events.
- Temporal: backdated/same-week/overlap negatives; canonical-week cap aggregation across two same-week statements (fixture-forced since overlap banned).
- Dispute: raise→freeze→resolve lifecycle; recoupment blocked while frozen; finally_determined restores.
- Completeness: orphan line negative; exact-one positive.
- OBS-V-51-1: open→exception→approved_exception chain; open→matched rejected (if not implemented); actor-binding probes.
- OBS-V-51-4: matched-insert with approved_by rejected.

## Verification obligations if I implement

Heavy-green on exact tip + my own adversarial re-review + Angel corroboration + Security scan-registration adjudication for any new dynamic SQL. OBS-SW-1 RC-audit cross-check also bundled (statement floor columns vs settlement-line sums in the RC validator).
