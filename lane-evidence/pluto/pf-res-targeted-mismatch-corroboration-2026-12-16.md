# Pluto targeted corroboration — Noe PF-RES mismatch claims on `5c13e60`

**Date:** 2026-12-16  
**Reviewer:** Pluto  
**Mode:** evidence-only static source verification; no implementation, database access, driver execution, app execution, or migration/test edits  
**Scope:** only the specific mismatch claims in Noe `0f1d0f3`; this is not a duplicate of Viktor/Angel full acceptance review.

## Verdict

All five targeted mismatch claims are **real at source**, with one nuance on capacity wording: the new overlap exclusion prevents simultaneous overlapping active periods, but it does not stop draft/approved unposted recoupment events from consuming canonical-week capacity because the trigger still counts every non-`void`/non-`corrected` recouping statement.

`5c13e60` is a substantial partial repair: it implements strict temporal ordering, canonical week-key aggregation, overlap exclusion, append-only dispute lifecycle events, and reverse line/event correspondence checks. Those advances do not close the binding lifecycle pins identified by Noe.

## Claim-by-claim verification

### 1. Draft-time recoupment insertion remains; no posting activation path; no posted-origin filter — **REAL**

Verified in `5c13e60:lib/actions/settlements.ts`:

- draft statements are inserted with status `draft` at lines 251-255;
- `protected_floor_recoupment` lines still cause immediate insertion of `settlement_floor_deferral_events` with `event_type='recoupment'` during draft creation at lines 266-272;
- new deferral facts are also inserted during draft creation at lines 305-315.

Verified in the same source that `postSettlementAction` has no corresponding reconstruction/activation insertion for protected-floor recoupment events. The only draft-path recoupment insert is lines 269-271; later event inserts are reversal/cancellation/dispute paths, not posting activation. The marker `:posting-activation` does not occur in the implementation.

Verified in `5c13e60:db/migrations/0244_protected_floor_lifecycle_repair.sql` lines 247-289: `settlement_floor_deferral_open_balances` aggregates all deferral events and does not join/filter either the origin settlement or recouping settlement by `status='posted'`. Thus draft-origin facts and draft recoupment events remain economically visible in the open-balance view until separately reversed/cancelled.

**Conclusion:** PF-RES-1's binding lighter split is not implemented. The void path can compensate after operator action, but draft intent still has immediate ledger/open-balance effect before posting.

### 2. Void authority uses `settlement.draft`, not `settlement.correct` — **REAL**

`voidSettlementDraftAction` begins with `requirePermission('settlement.draft')` at `5c13e60:lib/actions/settlements.ts:1028-1030`. No `settlement.correct` requirement appears in that action. This contradicts the CTO pin as quoted by Noe.

### 3. Void path does not release freight rows — **REAL**

Within `voidSettlementDraftAction` (`lib/actions/settlements.ts:1028-1100`), the implemented unwind surfaces are:

- recoupment reversal events at lines 1040-1052;
- originated-deferral cancellation events at lines 1054-1083;
- ancillary charge restoration at lines 1085-1095;
- statement status update to `void` at line 1097.

There is no `freight_transactions` update in the void transaction. Freight rows therefore remain linked to the voided statement and are not restored to their pre-draft selectable state inside this action.

### 4. OBS-V-51-1/4 reconciliation lifecycle repair is untouched — **REAL**

`5c13e60` does not modify reconciliation machinery or add a reconciliation migration. Its migration is confined to protected-floor lifecycle repair. The existing `approveReconciliationExceptionAction` still only updates rows already in `status='exception'` to `approved_exception`; it is not an `open -> exception` triage transition. No new triage action or trigger/check change implementing the OBS-V-51 two-hop lifecycle is present in this commit.

**Conclusion:** the claim is real. If OBS-V-51 was folded into the same frozen implementation unit, it remains unimplemented in `5c13e60`.

### 5. Capacity aggregation counts unposted recouping statements — **REAL, with nuance**

`validate_settlement_floor_deferral_event` aggregates prior recoupment events joined to recouping statements with only `s.status not in ('void','corrected')` at migration lines 216-227. That includes `draft`, `pending_review`, and `approved` statements. Because draft creation still inserts recoupment events immediately, an unposted draft can consume weekly capacity before economic activation.

Nuance: migration lines 235-244 add a non-overlap exclusion for active settlement periods. This prevents simultaneous overlapping active periods for the same contractor, so the original split/overlap multiplication vector is substantially constrained. It does not, however, make unposted recoupment events economically inert or implement the CTO pin that only posted recouping statements count as cash collection.

## Bottom line

Noe's targeted review is accurate. `5c13e60` should be treated as a substantial partial implementation, not closure of the frozen PF-RES packet. The minimum unresolved repair remains: move recoupment event economic activation to posting with deterministic `:posting-activation` lineage; make open-balance/capacity logic posted-aware; correct void authority; release freight in the same void transaction; and implement the OBS-V-51 two-hop reconciliation lifecycle/attribution repair.
