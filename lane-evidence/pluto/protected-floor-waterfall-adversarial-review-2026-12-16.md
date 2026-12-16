# Pluto residual adversarial review — `e87ed8e` protected-floor waterfall

**Date:** 2026-12-16  
**Reviewer:** Pluto  
**Mode:** evidence-only static review; no code execution, database access, driver execution, app execution, or migration/test edits  
**Scope refinement:** this is not a repeat of Viktor `43fecfd`, Angel `725956e`, or Security canon verification. It covers only (1) OBS-SW-1 freeze relevance, (2) material blind spots not covered there, and (3) freeze-sequencing impact.

## Verdict

**New material findings exist.** The most important are lifecycle and temporal-control gaps in the new append-only money ledger, not the already-adjudicated 10% arithmetic or broad trigger coverage. These should receive explicit CTO/Security disposition before freeze; at least PF-RES-1 and PF-RES-2 are freeze-blocking under existing money-path machine-enforcement doctrine unless formally waived or repaired.

## 1. OBS-SW-1 adjudication — app-written floor columns

**Classification: freeze-relevant hardening, but not independently freeze-blocking if CTO/Security explicitly accept application-computed statement state as the authority.**

Viktor's OBS-SW-1 is real: the event trigger recomputes weekly capacity from `settlement_statements.cash_before_recoupment_cents` and `protected_floor_cents` (`db/migrations/0242_protected_floor_waterfall.sql:216-259`) rather than recomputing the waterfall from `settlement_lines`. The application writes those columns in the same draft transaction (`lib/actions/settlements.ts:235-238`). Therefore the database control is a consistency check against application-authored state, not a fully independent reconstruction of the money calculation.

Why this is not automatically a standalone freeze blocker under current doctrine:

- The columns are not direct operator form inputs; they are machine-computed inside the settlement-draft transaction.
- `calculateSettlement` internally reconciles line totals to `cashBeforeRecoupment` and throws if inconsistent (`lib/settlements.ts:287-291`).
- The DB trigger still independently bounds cumulative event amounts, dispute state, exact event-to-line shape, and per-statement capacity once the statement state is accepted.

Why it remains freeze-relevant hardening:

- A single application arithmetic defect can write internally consistent but canon-wrong floor/cash values; the DB will then enforce the wrong cap faithfully.
- `protected_floor_recoupment_cap_cents` is separately stored and displayed, but the trigger does not use it; no schema rule requires it to equal `floor((cash_before_recoupment - floor)/4)`. UI/evidence can therefore disagree with enforced capacity.
- The standing scanner doctrine prioritizes financial-invariant machine checks. A cheap pre-freeze RC-audit cross-check of statement floor columns against settlement-line sums and gross linehaul would materially reduce false-pass risk without changing product behavior.

**Minimum recommended disposition:** either (a) implement an RC-audit/validator cross-check before freeze, or (b) record an explicit CTO/Security acceptance that application-computed statement state is authoritative for RC, with DB triggers treated as defense-in-depth rather than independent recomputation.

## 2. New high-severity blind spots not covered by Viktor/Angel/Security

### PF-RES-1 — HIGH / freeze-blocking unless repaired or explicitly waived: append-only economic facts are created while the settlement is only `draft`

`createSettlementDraftAction` inserts the statement with status `draft` (`lib/actions/settlements.ts:235-238`). In the same transaction it also:

- inserts recoupment events that immediately reduce open deferral balances (`lib/actions/settlements.ts:250-256`);
- inserts new protected-floor deferral facts (`lib/actions/settlements.ts:289-305`).

Those facts are append-only (`db/migrations/0242_protected_floor_waterfall.sql:167-170`, `269-271`). The only reversal/cancellation path is `reverseSettlementAction`, and it requires an already `posted` statement with a journal entry (`lib/actions/settlements.ts:613-624`). There is no equivalent cancellation path for a mistaken, abandoned, rejected, or manually voided draft.

Consequences:

- A draft that is never approved or posted can permanently reduce prior deferral balances through recoupment events.
- A draft that is never approved or posted can permanently create new carryforward debt.
- If a bad draft is manually voided or superseded, the old ledger facts remain because no draft-cancellation event path exists.
- Tenant/contractor visibility is not status-filtered: settlement RLS is tenant/contractor based, not posted-only, and the portal queries deferral balances without checking statement status.

This is a machine false-pass risk because the 16/16 suite validates trigger mechanics on already-constructed fixtures but does not test the ordinary draft lifecycle. It also means “append-only lineage” is not coherent with the settlement state machine.

**Smallest acceptable repair:** make deferral/recoupment ledger effects lifecycle-aware. Acceptable shapes include: create them only at approval/post time; make open-balance reduction conditional on the originating/recouping settlement being posted and not corrected/void; or add an explicit draft-cancellation path that writes cancellation/reversal events before a draft may be abandoned or reissued. Add positive and negative lifecycle tests.

### PF-RES-2 — HIGH / freeze-blocking unless doctrine narrowed: “future settlement” is only non-identity, and the weekly cap is per statement rather than per week

The trigger rejects recoupment only when the recoupment statement ID equals the origin statement ID (`db/migrations/0242_protected_floor_waterfall.sql:232-234`). It does not compare settlement period dates. A backdated, overlapping, or same-week but distinct statement satisfies the “future settlement” test.

The cap is also computed per `settlement_statement_id` (`db/migrations/0242_protected_floor_waterfall.sql:250-259`). Draft creation blocks only an exact same `period_start`/`period_end` pair for the same contractor (`lib/actions/settlements.ts:79-86`). There is no non-overlap constraint for settlement periods. Overlapping or split periods can therefore create multiple independent 25% capacities for the same calendar week, contrary to canon wording that recoupment is limited “in any future week” / “in any week.”

This is not a rounding issue; it is a temporal-scope invariant missing from both application and database controls.

**Smallest acceptable repair:** enforce strict chronological ordering between origin and recoupment settlement periods, enforce non-overlapping active settlement periods per contractor, and define/apply the canonical week key used to aggregate recoupment capacity. If split or overlapping settlement periods are intentionally allowed, CTO must define how weekly capacity is allocated across them. Add backdated/overlap negative tests.

### PF-RES-3 — HIGH / legal-control completeness defect: `dispute_status` is effectively immutable, so disputes arising after creation cannot be frozen

`settlement_floor_deferrals.dispute_status` supports `not_disputed`, `disputed_frozen`, and `finally_determined` (`db/migrations/0242_protected_floor_waterfall.sql:43`), but the table is append-only and updates are prohibited (`db/migrations/0242_protected_floor_waterfall.sql:111-113`, `167-169`). No event type or application path transitions the status after insert; searches outside migration 0242 show only reads and fixture inserts, no dispute-transition workflow.

As a result, a normal deferral created as `not_disputed` can never become `disputed_frozen` when a good-faith dispute arises later. The trigger can enforce freeze only for rows inserted already frozen, which is how the test constructs its fixture. That does not implement the canon requirement that disputed amounts may not be collected while a good-faith dispute is pending.

**Smallest acceptable repair:** introduce append-only dispute-status events or a controlled transition table, derive current dispute state in the open-balance view, and make recoupment validation use the derived current state. Add a positive test that a previously collectible deferral becomes non-recoupable after dispute evidence is recorded, plus a finally-determined transition test.

### PF-RES-4 — MEDIUM / machine-lineage completeness gap: recoupment lines can exist without matching recoupment events

The trigger validates an event against its line (`db/migrations/0242_protected_floor_waterfall.sql:238-249`), but no control proves the reverse completeness direction: every `settlement_lines` row with `line_type='protected_floor_recoupment'` must have exactly one matching event. Viktor's phrase “no orphan events or lines” is too strong for the implemented control.

The current application inserts line and event atomically, so the normal path is correct. But fixtures/direct SQL can create a recoupment line without any event, reducing statement cash without reducing the deferral ledger. A deferred constraint trigger, approval/post-time validation, or RC-audit cross-check is needed because immediate insertion order legitimately requires line-before-event.

**Smallest acceptable repair:** validate line/event exact-one correspondence at approval/post time, or add an RC financial-invariant scan. Add a negative test for an orphan recoupment line.

## 3. Non-blocking observations not re-litigated here

- Reserve skip semantics are all-or-nothing per candidate. That matches the implemented doctrine and unit evidence; no new defect found.
- Fraud, intentional damage, and finally determined contractor-caused chargebacks are explicitly not floor-protected by the compensation addendum, so their ability to produce negative net is not itself a defect.
- Ancillary charges are marked deferrable by the calculator but rejected if they actually defer in the action. This is fail-closed and should be doctrine-tested, but it is lower severity than the lifecycle defects above.
- Legacy security-escrow accounts are not literally read-only for non-type fields; the trigger blocks type expansion/reclassification. This is a wording mismatch, not a newly discovered money-path defect.

## 4. Freeze-sequencing and harness/UAT impact

`e87ed8e` does not change the ordering of the freeze runbook phases, but it does invalidate any assumption that pre-`e87ed8e` settlement/escrow harness or UAT evidence can describe the final money path. Under exact-commit RC doctrine, such stale evidence could never count for a later RC SHA anyway; the practical impact is that the final fresh freeze run must re-exercise settlement drafting, approval/posting, reversal, reserve posting, and legacy escrow compatibility against the post-0242 schema.

Additional required freeze consequences:

1. **No silent waiver:** PF-RES-1 through PF-RES-3 must be repaired or explicitly dispositioned by CTO/Security before freeze because they concern the enforceability of the new money ledger.
2. **Fixture evidence is insufficient:** current 16/16 unit/DB coverage is useful but does not prove draft lifecycle cancellation, chronological recoupment, overlapping-period cap aggregation, dispute transition, or reverse line/event completeness.
3. **RC-G24 rollup impact:** the machine rollup should not treat settlement waterfall PASS as non-vacuous unless it includes either the repaired controls' positive/negative evidence or an explicit waiver/disposition artifact.
4. **Existing harness assumptions:** any UAT/harness fixture still assuming tierless settlement lines, `escrow_contribution`, or pre-waterfall settlement totals is stale. Fresh provisioning at the final RC SHA remains mandatory; long-lived synthetic DB evidence is especially unreliable across this migration.
5. **OBS-SW-1 evidence linkage:** if not repaired pre-freeze, the freeze manifest should record the accepted trust boundary explicitly rather than allowing the DB trigger to be described as independent waterfall recomputation.

## Bottom line for CTO/Noe

Viktor's broad PASS and OBS-SW-1 classification are reasonable as far as they go, but they do not close the protected-floor money path. The new material decision is not the 10% arithmetic; it is whether the project accepts an append-only deferral ledger whose economic effects begin at draft time, cannot model post-creation disputes, and treats “future weekly recoupment” as merely a different statement row. Those are release-relevant money-path control semantics and should not be silently carried into freeze.
