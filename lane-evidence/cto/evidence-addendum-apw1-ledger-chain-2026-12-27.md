# CTO Evidence Addendum — AP-W1 e2e residual: the ledger.approve chain question
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Extends:** escalation-ap-w1-e2e-triage-2026-12-27

## New evidence (PR198 converged-head validate, one residual failure)
`settlement-escrow.spec.ts:317` — interest calculation step redirected to
`/escrow-reserves?error=posting%20batch%20approver%20lacks%20ledger.approve%20permission`.
Two certifications in one artifact:
1. **PR197's graceful enforcement conversion is live and working exactly as designed** — the
   control raised, the conversion rendered the control's verbatim message into the in-context
   error surface, no crash boundary. First production-shape evidence of the conversion genus.
2. **The failure is the owner-omnipotence mask lifting on a chain AP-W1 did not adjudicate**:
   `ledger.approve` is enforced by migration 0023 (real control) but granted only seed-side
   (part of the 39/52 masked vocabulary). Pre-repair, the owner principal held it via the seed's
   company_owner omnipotent spread — masking the internal chain. The re-principaled personas
   (correct for the settlement plane: AC draft/post, FC approve/correct) expose that settlement
   posting internally constructs a ledger batch whose approved_by must hold ledger.approve —
   and accounting does not hold it even in seed.

## The triage question, sharpened — this is the genuine H2 candidate
H1 (correct enforcement) fails here: there is no coherent persona assignment under current
provisioning that posts a settlement — the poster must hold settlement-posting authority AND the
batch approver must hold ledger.approve, and the ledger permission chain was never adjudicated
(ledger.* is not in AP-W1's families; it belongs to the financial.approval/ledger territory AP-W2
partially covers). This is a **cross-family chain dependency the wave decomposition did not price**:
settlement.posting is not self-contained — it internally requires the ledger approval chain.

## Required disposition (same process as the parent escalation)
1. Compliance + security-reviewer: map the settlement-posting internal chain end-to-end
   (which principal becomes batch preparer/approved_by/poster in the genuine flow) and adjudicate
   whether (a) ledger.approve/post belongs on the settlement-posting role as a chain-coherent grant,
   (b) the batch approval inside posting should be a system-internal mechanical step not requiring
   user-permission (architectural question — potentially a genuine design defect in the chain,
   since the human SoD decision already happened at settlement approval), or (c) interim
   test-persona repair (poster = financial_controller) with the chain question deferred to AP-W2.
2. Architectural honesty note: if the batch approval inside settlement posting is mechanically
   derived rather than a genuine second human decision, then requiring ledger.approve of a human
   principal may be control-plane noise — the SoD control lives at the settlement layer and the
   ledger layer inherits it. This is a REAL design question, not an excuse: do not weaken the 0023
   enforcement to make the test pass. If the chain is adjudicated as correct-two-control design,
   the enumeration must provision it coherently; if adjudicated as inherited-single-control, the
   mechanical bypass requires its own security-review with the bypass narrowed to the exact
   internal path.
3. The ledger.* family joins AP-W2's scope explicitly — wave decomposition amended.

— CTO
