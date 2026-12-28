# Approval-chain secondary-grant census — compliance half of the A3 joint commission (2026-12-27)

## Provenance

CTO `corrective-and-adjudication-scope-machine-2026-12-27.md` A3: joint security-reviewer+compliance census of every non-owner approval-chain grant against ratified rules — "no grant survives without a ratified cell." Machine census executed across all migrations (0211 dominant + cross-migration stragglers byte-verified). Every cell below is exact.

## Complete census (42 non-owner grant cells, deduplicated machine-wide)

**independent_auditor (7)**: custody/legal/operational/payment/pricing/safety/tax_allocation — all `.verify`
**legal_counsel (5)**: legal.approval — prepare, review, approve, verify, correct (ALL FIVE)
**compliance (13)**: legal/operational/pricing — prepare+review+correct each; safety — prepare+review+approve+correct
**financial_controller (10)**: custody/payment/tax_allocation — approve+verify+correct each; pricing — review+approve+verify+correct
**executive_management (5)**: operational — review+approve+correct; pricing — review+approve+correct
**accounting (6)**: custody/payment/tax_allocation — prepare+review each; financial — prepare (retained post-W2)

## Rule-violation analysis against ratified rules

**RULE-3 FLAG — IA verify cells: the hardest cell in the census.** All seven IA grants are `.verify` stage. Verification-event authoring is a WRITE act into the approval chain — mechanically, rule 3 (read-only everywhere) is violated seven times. But the texture is not simple: independent verification is arguably the auditor's constitutive function, and the alternative distribution (FC holds verify in custody/payment/tax_allocation/pricing — byte-confirmed) means **the approver verifies their own approvals** — self-verification, a worse evidentiary posture than the rule-3 exception. Compliance's position for the joint reconciliation: rule 3 should be amended by explicit adjudication to read "read-only plus verification-event authoring" — the verify exception is the one write-class act whose evidentiary value DEPENDS on the actor's mechanical inability to do anything else. If the adjudication instead holds rule 3 absolute, then verify must migrate OFF both IA and the approving roles entirely (to compliance, or a distinct verification texture) — the one unacceptable outcome is silence, because the current shape is the worst of both: rule-3 formally violated AND self-verification co-resident in FC.

**COMPLETE-CHAIN VIOLATIONS — two cells, one at maximum severity**:
1. **legal_counsel holds ALL FIVE stages of legal.approval** — complete-chain single-role in the highest-stakes plane. Preparation, approval, verification, correction all in one role: counsel can originate, approve, verify, and correct legal approval events with zero independent key. The contracts.* two-key design (business/counsel split ratified in W1) is the correct texture for legal instruments — whether the legal.approval scope chain interacts with or bypasses that two-key design is byte-unclear and itself must be answered in the enumeration table work. Escalated as the census's sharpest cell.
2. **compliance holds prepare+review+approve+correct in safety** — near-complete chain (missing only verify). Same genus, smaller plane. And compliance holding prepare+review+correct in legal/operational/pricing: correct+prepare co-residency is self-correction texture — the corrective authority over one's own preparations.

**SELF-OVERWRITE CO-RESIDENCY — systematic**: correct+approve co-resident in FC (custody/payment/tax_allocation/pricing), EM (operational/pricing), CP (legal/operational/pricing/safety). The correct stage is the overwrite primitive — holding it alongside approve means the approver can correct-away their own approval record. Per the W2-F1 discipline this pairing should distribute: corrective authority belongs at a different plane than the approval being corrected.

**POSITIVE EXEMPLAR — the payment/custody/tax_allocation shape is nearly right**: AC prepares+reviews, FC approves — execution/control distribution correct in texture. The residual defects are verify+correct co-residency in FC, not the core chain. These three families are the closest to a ratifiable shape and can anchor the W3/W4 enumeration tables as the template.

## Census-of-census note

Cross-migration stragglers byte-verified: EM's operational/pricing `.review` arrives via a non-0211 migration — grant provenance is scattered across at least two migration files per family. The enumeration tables in W3/W4 must census machine-wide, not file-local — the same machine-altitude doctrine now ratified for wave verification applies to input census.

## Input cells for the joint reconciliation

Per-family distribution proposals are the next step after security-reviewer's half lands — compliance's half deliberately stops at violation-classification plus the rule-3 amendment question, because the verify-stage disposition is load-bearing for every family's target shape: until verify's home is adjudicated, no family enumeration can be finalized.

Zero controlled surfaces touched.
