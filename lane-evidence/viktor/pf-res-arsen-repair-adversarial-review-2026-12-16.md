# Viktor adversarial review — Arsen PF-RES repair `5c13e60` (tip `cc2c20c`)

**Date:** 2026-12-16 ~14:35 UTC | **Reviewer:** Viktor (adversarial verification)
**Subject:** `5c13e60 fix(settlements): PF-RES-1..4 + OBS-SW-1 protected-floor waterfall ledger repair`
**Method:** binding-doctrine diff review + live probes against the seeded harness DB (migration 0244 applied, sha `0ed6fcb3`).

## Verdict: FAIL — do not certify. Multiple binding-doctrine violations, two demonstrated live.

The outcome-mapping inversion was correctly avoided (`contractor_caused`=collectible, `not_contractor_caused`→`deferral_cancellation`), append-only enforcement, the exclusion constraint, the dispute-lock ordering, and the net-recouped void guard are all sound. But the implementation deviates from the frozen packet on the PF-RES-1 shape itself and misses two in-packet OBS items entirely.

---

## FINDING 1 — PF-RES-1 binding shape not implemented (freeze doc §5, binding)

§5 decided "Viktor's lighter split (2d08d99)" and states: *"This decision binds whichever lane implements (Arsen claim or Viktor activation at 14:30 UTC)."*

Binding shape: **deferral facts at draft (inert intent) + recoupment events reconstructed inside `postSettlementAction`** + PF-RES-4 assert in the posting transaction.

Implemented: recoupment **events are inserted at draft time** in `createSettlementDraftAction` (`lib/actions/settlements.ts:269` at `cc2c20c`), alongside the lines. Events on draft/pending_review/approved statements are live ledger facts — they reduce deferral balances and consume weekly capacity before any cash exists. The "economically inert intent" guarantee is absent; escape depends entirely on the new void path, so a draft that is neither posted nor voided still holds live events (the absorbing-state class the repair exists to close, now escapable but not inert).

PF-RES-4 is partially honored: `assertRecoupmentLineEventCorrespondence` runs at approve (`:417`) and post (`:1174`), and the event trigger enforces exact line match — but there is no post-time reconstruction because events already exist.

## FINDING 2 — origin-activation pin violated (Alva msg 63, verbatim pin)

Pin: *"For every `recoupment` event, `validate_settlement_floor_deferral_event` should join the origin statement … and require current origin `status='posted'` in addition to requiring the recouping statement posted."*

The trigger (`0244:184-231`) checks chronology (`period_start > origin_period_start`), `protected_floor_applied`, line match, dispute-frozen, and cap — it **never reads origin or recouping statement `status`**. Live probe on the applied schema:

```
PROBE2 recoupment-vs-unposted-origin-and-recouping: INSERTED (pin violated — expected rejection)
```

A `recoupment` event inserted against a deferral whose origin statement is `draft` and whose recouping statement is `draft` was accepted. Under the binding post-time shape the recouping-posted clause is natural; under draft-time events neither clause is enforceable at insert — further evidence the shape contradicts the pin. The §5.1 view-level origin-status filter (`origin settlement status='posted'` making draft facts inert) is **also absent** from `settlement_floor_deferral_open_balances` (`0244:248-290` has no origin-status predicate):

```
PROBE1 view-row: [{"amount_outstanding_cents":"5000","dispute_status":"not_disputed"}]
```

A never-posted origin's deferral shows as a live open balance and is sweepable by later-week drafts (the sweep filters only `origin_ss.period_start < periodStart`, no status).

## FINDING 3 — weekly-capacity pin violated (freeze doc §6 pin 2 + §7.3, verbatim)

Pin: capacity aggregation *"must sum only events whose recouping settlement is (or becomes) posted and is not subsequently corrected"*; §7.3: *"filter the weekly event-sum by the CURRENT status of the recouping statement (`rs.status='posted'` …)"*.

Implemented (`0244:217-227`): `s.status not in ('void','corrected')` — draft, pending_review, and approved statements' recoupments consume capacity though they never collected. Live probe:

```
PROBE3 week-cap-sum-includes-draft: 1000
```

A draft statement's recoupment counted toward the canonical-week sum. Practical blast radius is bounded (the overlap exclusion makes two same-`period_start` statements impossible, so the sum is effectively per-statement in the app path) — but the pin is explicit, bypass-lane inserts are expressly contemplated by the doctrine, and "capacity is a cash-collection concept" is the stated rationale.

## FINDING 4 — OBS-V-51-1 and OBS-V-51-4 not implemented (frozen packet scope miss)

§4 dispositions: OBS-V-51-1 `open→exception` triage = "REPAIR, folded into the PF-RES unit … rides the same migration (0244+)"; OBS-V-51-4 = "REPAIR trivially in same migration"; §6 pin 4 binds the no-attribution triage shape.

At `cc2c20c`: `enforce_reconciliation_exception_disposition` (0243) still permits **only** `exception→approved_exception`; `open→exception` raises 'immutable except…'. `open` rows therefore deadlock approval forever — the exact dead-lane OBS-V-51-1 named. The CHECK still leaves `approved_by` unbounded on non-`approved_exception` rows (0243 nulled only reason+at). No code anywhere at tip implements either repair. Arsen's evidence claims "PF-RES-1..4 + OBS-SW-1" — OBS-SW-1 (RC-audit cross-check) was implemented, but OBS-SW-1 was the *bundled* item; OBS-V-51-1/4 were separate binding packet items.

## FINDING 5 — void action deviates from binding shape (freeze doc §6.1 + §9 addendum)

Binding: *"requires reason + **settlement.correct** permission + audit"* and *"releases freight rows back to their pre-settlement selectable state and nulls the linkage."*

Implemented `voidSettlementDraftAction` (`:1028`): permission is **`settlement.draft`** (UI gated identically) — wrong permission vs the twice-stated binding text. And the action **never touches `freight_transactions`** — draft creation links freight at `:367`, draft selection requires `settlement_statement_id is null`, so freight rows remain stranded on the void statement. The §9 addendum's own rationale cites "strands freight and ancillary linkage" as the defect being repaired; ancillary is unwound, freight is not. Status coverage (draft/pending_review/approved), `journal_entry_id IS NULL`, reason, audit, immutable lines/recon, and the ancillary unwind are all correct.

## FINDING 6 — canonical-week cap race under bypass lanes (Alva msg 48 pin, partial)

The week-cap sum has no week-scoped advisory lock (seeds 241 per-deferral and the contractor draft-creation lock do not serialize cross-deferral same-week event inserts). App path is serialized by the contractor advisory lock before draft insert, and the overlap exclusion prevents same-`period_start` statement pairs — so the race needs concurrent direct-SQL/bypass inserts of recoupment events for two different deferrals sharing a week key. Doctrine expressly designs for app-bypass; severity medium-low but the pin was explicit.

## Verified sound (no findings)

- Outcome mapping correct per §7 correction; ncc write-off computes outstanding net of reversals; `contractor_caused` correctly needs no ledger effect.
- Append-only UPDATE/DELETE rejection on both event tables; dispute transition lifecycle enforced (not_disputed→frozen→determined, terminal).
- Deferral-scoped advisory lock (seed 241) taken by both event triggers — dispute/recoupment ordering serialized per Alva msg 94.
- Exclusion constraint `settlement_statements_no_overlap_per_contractor` is atomic and stricter than the sketched exists()+lock — satisfies the overlap pin's intent (app-bypass-proof).
- Void: `for update` lock, net-recouped guard allowing reverse-order unwinding, outstanding-only cancellation, `:void-reversal`/`dispute-cancellation-*` distinct source references, audit events on both new actions.
- `assertRecoupmentLineEventCorrespondence` at approve+post is a reasonable PF-RES-4 equivalent given trigger-enforced line matching.
- Tests: `settlement-floor-lifecycle-repair-db` + `settlement-floor-lifecycle-actions` = 14/14 green on the seeded harness (independently re-run this review).

## OBS (non-blocking)

- Dispute-state derivation orders by `created_at desc, id desc`; `now()` is transaction-time, so two events for one deferral in a single transaction tie and uuid order is arbitrary. Unreachable today (one event per action call, no backfill) — recommend an identity/sequence column like the draft's `event_seq` if multi-event transactions ever appear.
- No `actor_user_id` column on dispute events (audit log carries the actor); pin text did not explicitly require the column.
- `synthetic=true` hardcoded on all new event inserts — consistent with current codebase convention.
- Idempotency check-then-insert on `dispute-transition-${deferralId}-${targetStatus}` can surface a unique-violation under concurrency — fail-closed, acceptable.
- Void cancels originated deferrals regardless of `disputed_frozen` state — semantically debatable (freeze vs void-moots-dispute); trigger permits it; flag for doctrine if it matters.
- No `reverses_event_id` structured lineage — reversal linkage is source_reference-suffix only; Alva's "simpler machine rule" guidance makes this acceptable.

## Required remediation (minimum to certify)

1. Move recoupment event creation into `postSettlementAction` per §5 (or obtain explicit CTO re-adjudication of the shape — the pins were written against post-time events and two are literally unsatisfiable under draft-time events).
2. Enforce origin `status='posted'` and recouping-statement status in `validate_settlement_floor_deferral_event`; add the §5.1 origin-status filter to the view.
3. Fix weekly-cap sum to posted-only current status per §6.2/§7.3.
4. Implement OBS-V-51-1 (`open→exception` unattributed triage + actor binding) and OBS-V-51-4 (CHECK bounds `approved_by`) — frozen packet scope.
5. Void action: `settlement.correct` permission + freight release (`settlement_statement_id=null` and status restoration to pre-settlement selectable state).
6. Week-scoped advisory lock (seed 242 or equivalent) before the cap check for bypass-lane serialization.

Probe script: `viktor-verify-tmp/probe-origin-activation.tmp.mts` pattern preserved in this evidence; fixtures are synthetic-tagged rows in the shared harness DB.
