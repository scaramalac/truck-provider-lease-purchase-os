# Pluto targeted corroboration — PF-RES objective residuals on `5c13e60`

**Date:** 2026-12-16  
**Reviewer:** Pluto  
**Mode:** evidence-only static source verification; no implementation, database access, driver execution, app execution, or migration/test edits  
**Scope:** Noe's narrowed corroboration request after Security's mechanism-level PASS. This distinguishes design-equivalence adjudication from objective residuals; it is not a duplicate of Viktor/Angel full acceptance review.

## Verdict

Security's mechanism-level PASS is not contradicted by this note. The compensating-reversal design may or may not be control-equivalent to the original posting-activation design; that is a CTO/Security doctrine question, not independently adjudicated here.

The three objective residuals Noe narrowed to are nevertheless **real at source** in `5c13e60`, and no later commit through the reviewed tip changes `lib/actions/settlements.ts` or `db/migrations`:

1. freight release is missing from the void transaction;
2. the OBS-V-51 `open -> exception` lifecycle/attribution repair is absent;
3. void authority is `settlement.draft`, while the written CTO packet requires `settlement.correct`.

## Design-equivalence items not treated as objective defects here

The following are real deviations from the original written implementation shape, but Security has advanced a plausible control-equivalence argument for compensating reversal. They therefore require explicit CTO/Security doctrine adjudication rather than unilateral defect classification:

- draft-time recoupment event insertion versus post-time insertion;
- absence of `:posting-activation` markers;
- absence of posted-origin filtering in `settlement_floor_deferral_open_balances`;
- whether unposted events may consume capacity before void/correction if compensating reversal is accepted.

Static source facts supporting that equivalence question: draft creation still inserts recoupment events at `lib/actions/settlements.ts:266-272`; the 0244 open-balance view aggregates events without posted-state filtering at `db/migrations/0244_protected_floor_lifecycle_repair.sql:247-289`; weekly capacity counts non-`void`/non-`corrected` statements at migration lines 216-227. This note takes no independent position beyond identifying those as doctrine-adjudication items.

## Objective residual 1 — freight release is missing — **REAL**

Draft creation selects only freight rows with `status='approved_for_settlement'` and `settlement_statement_id is null` (`lib/actions/settlements.ts:97-105`), then links the selected rows by setting `settlement_statement_id` to the new draft at line 351. It does not change their status at draft time.

`voidSettlementDraftAction` (`lib/actions/settlements.ts:1028-1100`) performs only these relevant unwind operations:

- inserts recoupment reversal events at lines 1040-1052;
- inserts originated-deferral cancellation events at lines 1054-1083;
- restores ancillary charge events to `status='authorized'` and nulls their `settlement_line_id` at lines 1085-1095;
- marks the settlement `void` at line 1097.

There is no `freight_transactions` update in the void transaction. Therefore a voided unposted settlement can strand freight rows with `settlement_statement_id` still pointing at the void statement; those rows fail the `settlement_statement_id is null` selection predicate for a replacement draft even though their status remains `approved_for_settlement`.

This is independent of compensating-reversal design equivalence.

## Objective residual 2 — OBS-V-51 lifecycle repair absent — **REAL**

The frozen packet folded OBS-V-51-1/4 into the same implementation unit: an `open -> exception` triage transition with no attribution fields, followed by the existing attributed `exception -> approved_exception` disposition path, plus attribution CHECK hardening.

`5c13e60` does not modify reconciliation machinery or add a reconciliation migration. The existing `approveReconciliationExceptionAction` remains only an `exception -> approved_exception` disposition action; no `open -> exception` triage action/trigger branch or corresponding CHECK repair appears in the commit. No later commit through the reviewed tip changes `lib/actions/settlements.ts` or `db/migrations`.

This is independent of compensating-reversal design equivalence. If the OBS-V-51 portion was intentionally deferred or moved, exact doctrine/commit evidence is needed; it is not present in `5c13e60`.

## Objective residual 3 — void permission mismatch — **REAL**

`voidSettlementDraftAction` starts with `requirePermission('settlement.draft')` at `lib/actions/settlements.ts:1028-1030`.

The binding CTO amendment extending void scope to all unposted statuses states: `journal_entry_id IS NULL` required, plus “reason + settlement.correct + audit,” freight release, and ancillary unwind. The implementation does use reason and audit, but the permission is `settlement.draft`, not `settlement.correct`.

This may be a reasonable doctrinal amendment — draft voiding arguably belongs with draft authority — but it is not what the written CTO packet currently says. It needs explicit CTO/Security acceptance or a code change. This is independent of compensating-reversal design equivalence.

## Bottom line

Noe's narrowed residuals are corroborated. Security's mechanism-level PASS can stand for the protected-floor machinery while these three objective residuals remain open: freight release, OBS-V-51 lifecycle repair, and written void authority. The broader posting-activation versus compensating-reversal question should be adjudicated explicitly as doctrine, not silently treated as either implementation failure or acceptance.
