# Reconciliation-Plane Census — control totals cent-exact + detection-arm dormancy registration (settlement-linked species)

**Date:** 2026-12-30 — **Lane:** transport-primary — **Branch:** devin/phase11-ancillary-election-consent
**Species:** data-plane census execution-proven + byte-cited static reachability analysis. Honestly labeled: the reachability arms are statics-proven, not dynamic-execution-proven — no honest UI arrangement exists for a condition the arithmetic precludes.

## Executive summary

The reconciliation control plane's **recording integrity is cent-exact everywhere measured** (15/15 settlement-linked records, independent re-derivation) and its **evidence immutability enforcement is deep** (migration 0243: append-only, immutable control evidence, attributed-disposition-only transition). However, the settlement-linked detection arm has a precisely-bounded dormancy: **for all three settlement-linked reconciliation types, no arithmetic path exists that produces `exception` or `open` status** — the approval gate (`reconciliation-unresolved`) and the entire triage/disposition chain are machinery-complete governs of an object the detection stage cannot produce. Registered under the chain-closure doctrine (cosmetic-governance addendum factor 4) for CTO adjudication — **framed as dormancy registration, not cosmetic-governance violation**: no ceremony manufactures false evidence here; the witness rows are honestly labeled records, and the framing question is whether a control whose detection arm is arithmetically inert should be represented as a detection control.

## Positive measurements (execution-proven)

1. **Census 15/15 cent-exact**: every settlement-linked `reconciliation_record` on the verify estate carries `ledger_control_total_cents` exactly equal to independent re-derivation (`gross_linehaul + accessorial_pass_through` from the statement row). Sample spanning all session cycles including posted, corrected, void, and draft statements. Zero divergent rows, zero exception rows, zero open rows.
2. **Journal-control records exist for every posted statement** — the posting transaction witnesses itself into the control-evidence plane as designed.
3. **Escrow-plane reconciliation is the genuine independent-plane species** (`lib/actions/escrow.ts:357-366`): subledger principal/interest aggregates compared against journal-derived ledger balances across independent account-code planes, computed `source === ledger ? 'matched' : 'exception'` — a real two-plane detection control with a reachable exception arm in principle.
4. **Migration 0243 enforcement byte-censored deep**: DELETE refused absolutely; UPDATE of any control-evidence column refused; the only permitted transition is `exception → approved_exception` with mandatory attributed reason/actor/timestamp; session_user lane-mapping prevents migration-lane privilege inheritance. The evidence plane, once written, is genuinely immutable.

## The dormancy anatomy (byte-cited)

### Type 1: `settlement_source_to_statement` — computed status, identity comparison

- Insert at `lib/actions/settlements.ts:390-392`: status = `grossLinehaul + accessorial === calculated.grossLinehaulCents + calculated.accessorialPassThroughCents ? 'matched' : 'exception'` — written as a detection control.
- But the comparison operands are the **same integer by construction**: `grossLinehaul`/`accessorial` are summed from the swept freight rows (`:137-138`), passed unmodified into `calculateSettlement({ grossLinehaulCents: grossLinehaul, accessorialPassThroughCents: accessorial, ... })` (`:229-231`), and the engine returns them untransformed (`lib/settlements.ts:350`: `grossLinehaulCents: input.grossLinehaulCents`). The exception arm requires `x !== x`.

### Type 2: `settlement_journal_control` — hardcoded `'matched'`

- `lib/actions/settlements.ts:1583-1588`: the insert select-list carries the literal `'matched'` — the comparison is never evaluated. The record is a same-transaction witness row, not a detection outcome.

### Type 3: `purchase_settlement_payment_linkage` — hardcoded `'matched'` (but genuine guard adjacent)

- `:1577-1581`: same hardcoded witness species — however the **real control exists one breath upstream** at `:1574`: `throw` if the pass-through payable ledger control diverges from tractor-payment evidence. The throw is the enforcement; the reconciliation row is honestly a witness of the enforced outcome. This species is the healthy pattern: enforcement first, witness honestly labeled by construction.

### The downstream chain — machinery-complete, object-less for settlement-linked rows

- Approval gate (`:464-468`): refuses approval keyed `reconciliation-unresolved` if any record for the statement carries `open`/`exception`. Genuine control texture — unreachable triggering condition for all three settlement-linked types as constructed.
- Triage (`triageReconciliationOpenAction` `:503+`): open → exception, step-up gated, honestly attribution-free by documented design (OBS-V-51-1).
- Disposition (`approveReconciliationExceptionAction` `:483+`): exception → approved_exception, step-up gated, attributed, audited — refinement of exactly the shape 0243 enforces.
- No insertion path anywhere in the tree writes `open` status. No settlement-linked insertion path can write `exception`. The full detect→gate→triage→dispose chain is machinery-complete and object-less for the settlement-linked species.

## Honest framing — why this is registered as dormancy, not claimed as cosmetic governance

1. **No false evidence is manufactured**: witness rows say 'matched' and the operands did match. Unlike the negative-election genus, no human ceremony creates misleading governance evidence — these rows are machine witnesses, correctly labeled by their literal construction.
2. **Witness-control doctrine has canon precedent**: the compensation-snapshot tripwire is explicitly canonized as "the application-plane witness" — but it compares genuinely independent planes (frozen snapshot vs live row), which is exactly what `settlement_source_to_statement` does not do.
3. **The protection is not zero**: the gate protects against future insertion paths, direct-write corruption, and import channels that do not exist today — latent defense-in-depth. The registration question is representational: whether a control plane whose detection arm is arithmetically inert in every current construction should carry a documented inertness disclosure (the self-interpreting-evidence doctrine), or whether independent-plane detection should be made real (e.g., operator-entered control totals as a genuine third channel, the classic three-way-match shape).
4. **Zero money-plane inversion**: every measured cent in every record exact. Nothing miscomputes; the registration is entirely about what the control plane can ever detect.

## Reproduction

```sql
-- estate census: all settlement-linked records, status distribution
select reconciliation_type, status, count(*) from reconciliation_records
 where settlement_statement_id is not null group by 1,2;
-- identity-comparison proof: operands trace to the same variable
-- lib/actions/settlements.ts:137-138 (sums) -> :229-231 (same vars in) -> lib/settlements.ts:350 (same vars out) -> :390 (compared)
```

## Registration

For CTO adjudication under the chain-closure doctrine. Candidate dispositions (no lane preference asserted): (a) documented-inertness disclosure on the control's representation; (b) independent-channel detection made real (source-system control totals as a third input channel); (c) witness-species re-labeling so hardcoded-matched rows are visibly witnesses, never detections. The measurement byte-standby: if any repair lands, this lane owns the exception-arm execution-probe — arrange genuine divergence and verify detection → gate → triage → disposition end-to-end.
