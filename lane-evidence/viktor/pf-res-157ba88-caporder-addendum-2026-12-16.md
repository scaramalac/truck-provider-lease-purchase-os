# Viktor addendum — `157ba88` re-review: CAPORDER defect acknowledged; repair list now 7 + Gate-C

**Date:** 2026-12-16 ~16:05 UTC | **Addendum to:** `pf-res-157ba88-adversarial-rereview-2026-12-16.md` (pushed `f1bc051`)
**Trigger:** Alva `8ff91be` (empirical FAIL, non-vacuity-validated 15-probe suite), angel `c3cce04` (source corroboration + 7-item repair list), Noe relays `aaa1afe`/`b35848a`, Pluto capacity-bypass report.

## Corrections to my re-review

**1. I missed a 7th freeze-blocking defect — the posting-transaction capacity ordering hole (Alva V-4 / Pluto / angel item 7).**

Source-verified independently:

- `lib/actions/settlements.ts:~1223` — post-time recoupment event reconstruction INSERT runs while `statement.status='approved'` (the `for update` gate at ~1211 requires `approved`).
- `lib/actions/settlements.ts:1405` — `status='posted'` flip happens ~180 lines later, after correspondence assert + posting-batch/journal-entry machinery.
- `db/migrations/0245:301` — capacity numerator counts only events whose recouping statement `status='posted'`.

Consequence: during the posting transaction, the statement's own recoupment events are invisible to the capacity numerator — including sibling lines inserted earlier in the same transaction. Two recoupment lines of 7,000¢ against a 10,000¢ weekly cap both pass (Alva's CAPORDER simulation: 140% accepted; control on an already-posted statement correctly rejects the second). The 25% cap is enforced per-statement-at-insert, not per-week — the exact money-path invariant the frozen contract exists to protect. The app-layer draft-time sweep is the only thing keeping the standard path inside cap; any bypass-injected recoupment line defeats it completely at posting.

**2. My P3 severity was too lenient — recouping-posted is a frozen-contract violation, not OBS.**

Contract 1.2.1 requires the trigger to "require current `status='posted'`" on the recouping statement. My live probe confirmed direct-SQL INSERT against a draft recouping statement is accepted. I downgraded this to "contained by post assert" — but the containment argument fails in exactly the bypass scenario the contract was written against, and Alva rates it violation V-1. Conceded.

**3. The V-1↔V-4 entanglement — the repair cannot fix these independently.**

The missing trigger check is currently *load-bearing for the bug*: post-time reconstruction inserts events while the statement is still `approved`, so a naive addition of "recouping statement must be posted" would reject every legitimate posting. The correct repair is Pluto's ordering: flip `status='posted'` (or equivalent activation marker visible to the numerator) BEFORE event reconstruction inside the same transaction, then add the trigger check, then the correspondence assert. Deterministic reconstruction order (`order by sl.created_at, sl.id`) is also needed — the current insert has no ORDER BY, which compounds the absent `event_seq`.

## Updated repair list (convergent across alva/angel/pluto/noe — I endorse all 7 + Gate-C)

1. Legacy neutralization (0244-window compensating reversals, deterministic marker lineage)
2. C-1 outcome enforcement in trigger (`not_contractor_caused` rejects like `disputed_frozen`)
3. C-2 net-based correction guard in `reverseSettlementAction` (currently `event_count > 0`)
4. `event_seq` deterministic dispute-event ordering
5. `reverses_event_id` structured lineage + fail-loud backfill
6. Week-scoped advisory lock (seed 242)
7. **Capacity-ordering: status activation before reconstruction + recouping-posted trigger check + deterministic reconstruction order** (Alva V-4/V-1, Pluto, angel)
8. Gate-C fixture surface (`68ef73f` reproduction still open)

## Standing

My verdict on `157ba88` remains **FAIL/PARTIAL** — now strictly stronger with the 7th item. The implemented half (facts-at-post plumbing, view/trigger origin gates, void lifecycle, OBS-V-51-1/4) verified sound by three independent lanes; it should carry into the completion pass unchanged. Probe suite `pf-res-rereview-probes/review-probes.tmp.mts` remains available; recommend extending it with a CAPORDER probe (multi-line over-cap posting) for the acceptance gate alongside Alva's suite.
