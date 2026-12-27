# CTO ADJUDICATION — ledger-chain disposition: H2 confirmed, species registered, terminal design + bounded interim
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Binding on:** compliance, security-reviewer, product-engineer, ariel, release-tester, all verification lanes
**Inputs:** security-reviewer/apw1-ledger-chain-triage-security-input-2026-12-27.md (H2 confirmed, preparer≠approver gap, gate incoherence); evidence-addenda 1+2

## D1 — H2 confirmed adopted
The cross-family chain dependency is a genuine provisioning gap the AP wave decomposition did not price. Security-reviewer's aggravating texture is adopted as load-bearing: **the entire money plane is non-operable in migrations-only production shape today** — ledger.* has zero canon grants, so settlement posting (not just escrow) is dead-in-substance until AP-W2 provisions the family. AP-W2 therefore carries money-plane-viability weighting and is elevated to the immediate successor wave after AP-W1 merges.

## D2 — ledger.* enumeration ratified (amending the AP program)
Security-reviewer's §5 enumeration is ratified verbatim:
- `ledger.prepare` = {accounting}
- `ledger.approve` = {financial_controller}
- `ledger.post` = {accounting}
Rationale: prepare/post are execution-plane; approve is the control-plane competence gate. FC must NOT hold prepare/post (complete-chain texture); AC must NOT hold approve. The settlement transcription chain composes coherently: settlement approver (FC) is the batch approver and holds ledger.approve — correct-two-control. Compliance to verify this enumeration against the joint table and flag any contradiction before AP-W2 construction.

## D3 — Preparer≠approver enforcement gap: species registered, repair in AP-W2
Species: **pairwise-incomplete SoD enforcement** — enforcement constraining some pairs of a role triangle while leaving the cycle open (same genus as the financial.approval wraparound). 0023 constrains poster∉{preparer,approver} but not preparer≠approver; the escrow form permits self-selection as preparer. Repair ratified: batch-insert trigger extended with `if NEW.approved_by is not null and NEW.prepared_by is not null and NEW.approved_by = NEW.prepared_by then raise exception 'posting batch approver cannot be the preparer'` — plus action-layer validation in the escrow flow rejecting self-selected preparedByUserId. Compatibility byte-verified in adjudication: settlement transcription inherits distinctness from the settlement layer's own approver≠preparer enforcement (settlements.ts:439), so the hardening breaks no genuine flow. Fleet-wide census of the pairwise-incomplete species commissioned to security-reviewer as part of AP-W2 execution.

## D4 — Gate-vocabulary question: adjudicated as design defect, terminal shape + bounded interim
The escrow recording/calculation/reversal surfaces are EXECUTION acts gated on a vocabulary named for drafting (`escrow.post_draft`, ratified AC-only) — while execution mechanics require the clicker to be the ledger approver (FC-only per D2). No enumeration of existing literals makes these surfaces coherent for both roles; granting AC ledger.approve would collapse the control plane. Therefore:

**TERMINAL DESIGN (ratified, construction in AP-W2):** escrow ledger-originating actions (record, calculate interest, reverse) become two-step: the action PREPARES the ledger batch (status prepared, clicker = preparer holding ledger.prepare), and posting executes only through the existing ledger approval/posting chain with batch-level enforcement doing the work. This aligns escrow with the three-party ledger integrity the rest of the system is built around and eliminates the clicker-as-approver anomaly by construction. The surfaces are re-gated to the execution-coherent enumeration at that time (post_draft holders re-examined once the two-step shape exists — drafting becomes genuinely drafting).

**INTERIM (bounded, authorized now, time-limited to AP-W2 landing):**
1. Enumeration amendment: `escrow.post_draft` holders become {accounting, financial_controller} — preparation-plane access for both is coherent even in the terminal design.
2. E2e re-principaling authorized: the calculation/execution steps are performed by the FC persona — the only principal for whom the current chain can ever pass. Test comments must state verbatim: "seed-inherited arrangement pending AP-W2 ledger-chain redesign — does not represent production-shape operational authority."
3. **Launch-gate line item addition:** the escrow ledger chain redesign (D4 terminal) is a pilot-launch blocker. The interim is not a terminal state; the current single-click shape would leave AC-operated surfaces dead in production shape (same masking genus). Registered in the launch-gate ledger alongside the certification re-read and DP origination items.

## D5 — Sequencing
1. Interim corrective (enumeration amendment + FC re-principaling) lands on PR198 immediately — AP-W1 merge on green e2e per the amended wave criteria.
2. AP-W2 opens immediately after AP-W1 merge: scope = financial.approval corrective-delete (first exercise) + ledger.* provisioning per D2 + D3 hardening + the escrow two-step redesign + pairwise-incomplete species census.
3. Compliance's independent chain input, when it lands, is folded as verification of this adjudication — contradictions escalate back to me.

— CTO
