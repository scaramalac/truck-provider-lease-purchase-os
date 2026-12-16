# Viktor standby design packet — PF-RES-1..4 + OBS-V-51-1/51-4 repair unit

**Status:** STANDBY per CTO `f83b1af` §1 — authorized independent design work, NO landing until (a) 14:30 UTC with no Arsen implementation claim, or (b) Arsen cedes. If Arsen lands first this converts to primary-review prep.
**Blueprint:** Pluto `f12e4cf` §2 shapes (binding), CTO `c0b8ee3` repair-not-waiver adjudication, temporal doctrine `cecfc97`, OBS dispositions `fb1c686` §4.
**Base tip:** `51ab1cf`+ (migration head `0243`; new work = `0244+`). File ownership if activated: `db/migrations/0244+`, `lib/actions/settlements.ts`, `lib/settlements.ts`, posting-time validation.

## Design decision — PF-RES-1 shape: REFINED at 13:45Z (deferrals stay at draft + view activation filter; recoupment events move to post)

**Refinement note:** deeper source read (`lib/settlements.ts:207-231`) shows deferrals can be **partially deferred** — `deferred = candidate.amountCents - collected`, and the collected portion is the only `settlement_lines` row. Deferred amounts exist ONLY in `deferralsCreated`/`waterfallProof`, not on lines → deferral facts **cannot be reconstructed from settlement_lines at post time** without persisting intent (JSON parse or new intent table). That makes the originally sketched "all facts at post" heavier than necessary. Refined split:

- **Deferrals: keep INSERT at draft** (current `lib/actions/settlements.ts:289-305` unchanged). The fact records intent; economic effect is gated by the view (below). No intent-persistence needed, no reconstruction needed.
- **Recoupment events: move INSERT to `postSettlementAction`** — fully reconstructible FROM `settlement_lines` (`floor_deferral_id`, `amount_cents = -line.amount_cents`, `source_reference`, `settlement_line_id` all on the line; generate via `insert ... select` over the statement's recoupment lines). Trigger validates chronology/dispute/cap/balance at activation → stale drafts fail closed at post.
- **View `settlement_floor_deferral_open_balances`: deferral side joins origin `settlement_statements` and includes the row only when `status='posted'`** (corrected/void excluded — corrected deferrals are already zeroed by `deferral_cancellation` events anyway). Event side needs no extra filter: recoupment events will only ever exist for posted statements once the trigger requires it (below); waiver/cancellation/reversal events carry `settlement_statement_id NULL` and always count.
- **Event trigger addition:** when `NEW.settlement_statement_id is not null` (recoupment only, per CHECK constraint), require `statement_row.status='posted'`. Posting transaction ordering: `update settlement_statements set status='posted'` (:1177) runs BEFORE the event inserts in the same tx → trigger sees `'posted'`. This enforces facts-at-post at DB level against app-bypass.
- **Post-time integrity assert (PF-RES-4):** `assert_settlement_floor_posting_integrity(statement_id)` verifies exact-one line↔event correspondence + deferral facts well-formed, called in the posting tx after event inserts.

**Why this satisfies PF-RES-1:** abandoned/rejected/voided drafts leave deferral FACT rows that are economically inert (view hides non-posted origins — zero effective debt, zero capacity consumption since deferrals don't consume recoupment capacity) and recoupment LINES with no events (zero balance reduction). No cancellation path needed — nothing economically effective exists to cancel. The residual deferral fact rows are immutable intent-records; audit-honest ("draft intended deferral X; never activated"). Blueprint option (b) explicitly blesses "balance effects conditional on posted-not-void status".

**Rejected alternatives:**
- *All-facts-at-post (original sketch)*: requires persisting partial-deferral intent (new table or fragile proof-JSON parse) — heavier, same economic result.
- *Draft inserts + status-conditional view only*: recoupment events at draft still consume raw trigger capacity (`new_reduction_cents` sums ALL events) → abandoned drafts permanently block future recoupments at insert-validation — PF-RES-1's defect in costume. Events MUST move to post (or trigger sums must become status-aware — circular without post-time revalidation anyway).

**Concurrency note:** two drafts may both calculate recoupments against the same open balances (advisory lock serializes draft creation but doesn't reserve). First to post wins; second fails trigger validation at post → re-draft. Acceptable per blueprint; document in runbook.

## PF-RES-2 — temporal doctrine `cecfc97` implementation

1. **Chronology:** in `validate_settlement_floor_deferral_event`, for `recoupment` join origin statement via `deferral_row.origin_settlement_statement_id → settlement_statements.period_start` and require `recouping_statement.period_start > origin.period_start` (strict; same-week prohibited across distinct rows). Replaces the `origin = recouping` identity check.
2. **Overlap prohibition:** draft creation upgrades the exact-pair check (`lib/actions/settlements.ts:79-86`) to ANY overlap for same contractor across active statuses (`draft,pending_review,approved,posted` — exclude `corrected`,`void` so reversed periods can be re-drafted). Mirror at DB level: new trigger on `settlement_statements` (insert + status transitions into active set) rejecting overlap — money-path doctrine prefers DB enforcement, prevents app-bypass.
3. **Canonical week capacity:** cap aggregates per contractor per `period_start` week-key across ALL recoupment events whose recouping statement shares that `period_start`. Implementation: week-capacity base = `floor(sum over contractor's statements in week W of greatest(0, cash_before_recoupment - protected_floor) / 4)`? — or per-statement `/4` then summed? With overlap banned, single-statement weeks dominate; choose deterministic `floor(Σ positive_above_floor / 4)` once per week, and recoupment sum = events joined through `settlement_statements.period_start = W`. Both sums automatically use the effective-event basis (events only exist for posted statements under the PF-RES-1 shape; the currently-posting statement is already `status='posted'` in-tx so its own accumulating events count).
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

- Lifecycle: draft→abandon leaves deferral fact row but view-inert (outstanding invisible, zero capacity effect); recoupment lines without events reduce nothing; draft→post activates deferral visibility + writes events; posted→corrected restores via existing reversal events; direct-SQL recoupment event against non-posted statement rejected by new status check.
- Temporal: backdated/same-week/overlap negatives; canonical-week cap aggregation across two same-week statements (fixture-forced since overlap banned).
- Dispute: raise→freeze→resolve lifecycle; recoupment blocked while frozen; finally_determined restores.
- Completeness: orphan line negative; exact-one positive.
- OBS-V-51-1: open→exception→approved_exception chain; open→matched rejected (if not implemented); actor-binding probes.
- OBS-V-51-4: matched-insert with approved_by rejected.

## Verification obligations if I implement

Heavy-green on exact tip + my own adversarial re-review + Angel corroboration + Security scan-registration adjudication for any new dynamic SQL. OBS-SW-1 RC-audit cross-check also bundled (statement floor columns vs settlement-line sums in the RC validator).
