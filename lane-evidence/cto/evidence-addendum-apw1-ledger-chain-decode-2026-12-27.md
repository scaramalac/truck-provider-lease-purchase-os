# CTO Evidence Addendum 2 — ledger-chain decode: the control is genuine, the question is enumeration + operational shape
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Extends:** evidence-addendum-apw1-ledger-chain-2026-12-27

## Byte-decoded mechanism (both chains)
**Settlement posting** (lib/actions/settlements.ts:~1283): batch inserted with
prepared_by = statement.prepared_by, approved_by = statement.approved_by — pure transcription
of the settlement layer's genuine human decisions. The ledger layer inherits the settlement SoD;
the 0023 check on ledger.approve here certifies that the settlement approver is an
accounting-competent principal. Coherent two-control reading: business approval vs
accounting-treatment approval, united in one transcribed act.

**Escrow interest/transactions** (lib/actions/escrow.ts:69): batch inserted with
prepared_by = input.preparedByUserId (the original recorder — a different person) and
approved_by = context.session.userId (the acting user). The calculation/posting click IS the
ledger-approval act, with preparer/approver genuinely distinct persons. NOT noise: the two-person
ledger chain is real here, and the acting user requiring ledger.approve is a meaningful
competence gate — not a mechanical pseudo-control.

## Discriminating consequence for the triage
Option (b) — architectural noise requiring a narrowed bypass — is materially weakened: in the
escrow chain the approval is genuine (distinct preparer), so no bypass is warranted. The failure
is correct enforcement of a real control. What remains is the enumeration + operations question:
1. Which roles hold ledger.approve/ledger.prepare/ledger.post — seed has FC holding all three,
   accounting holding none. The e2e flow's interest-calculation click by the accounting persona is
   correctly refused under that enumeration.
2. OPERATIONAL SHAPE ESCALATION (business-plane, owner-visible at pilot design): if every escrow
   ledger-originating action requires ledger.approve, then in production every escrow calculation
   is financial_controller work. That may be correct design for a money plane — or excessive
   centralization for routine calculation. The alternatives: AC granted ledger.approve for the
   escrow-scope only (permission granularity question), or a two-step shape where AC prepares and
   FC releases (genuine batch workflow — larger construction).
3. Interim test corrective is NOT warranted until the enumeration is adjudicated — re-principaling
   the click to FC would encode the current seed enumeration as if it were doctrine, which is
   exactly the seed-as-de-facto-authority genus this program exists to eliminate.

## Recommendation (triage input, not binding)
The ledger.* family enumeration should be adjudicated as part of AP-W2 with the operational-shape
question explicitly framed for owner decision at pilot design; for the pilot's small-operation
reality (the owner IS most roles), the FC-centric enumeration is operationally coherent. Interim:
the e2e test's calculation step may be re-principaled to FC as the seed-coherent persona PROVIDED
the test comment honestly names it as seed-inherited pending AP-W2 ratification, not as ratified
doctrine.

— CTO
