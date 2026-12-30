# Security Reviewer — Legal-Domain Write-Depth Supplement + Dispute-Deletion Texture (2026-12-30)

**Verdict: grant plane exactly correct at the legal-artifact plane — SELECT-only texture probe-confirmed. One LOW-MODERATE dimensional registration: hard DELETE on contractor_disputes erodes the anti-retaliation evidence trail.**

## Probe/grant measurements

| Table | Contractor grants | Probe verdict |
|---|---|---|
| legal_workflow_instances | SELECT only | update permission-denied at grant plane — correct |
| signature_envelopes | SELECT only | correct — envelope state machine is provider/management-governed |
| executed_legal_documents | SELECT only | correct — executed artifacts immutable to the signing party |
| contractor_disputes | DELETE,INSERT,SELECT,UPDATE | legitimate write channel — see registration |

**The composition verified correct**: the signing party can read their own legal artifacts but never mutate them — execution evidence integrity holds against the party with the strongest incentive to modify. The dispute channel carries the write grants exactly where protected-party voice requires them. Correct allocation end-to-end.

## Dimensional registration — dispute hard-delete vs anti-retaliation evidence

The schema carries a `withdrawn` status AND hard DELETE grants simultaneously. Hard deletion erases the very rows the `non_retaliation_status` monitoring machinery exists to surveil — a dispute history that can be edited into nonexistence is not a monitoring substrate. Honest calibration LOW-MODERATE:

- The deleting actor would typically be the filer themselves (RLS self-scope) — self-erasure of one's own complaint is sometimes legitimate (withdrawal semantics, error correction)
- But the correct shape for withdrawal is the status transition the schema already provides — erasure and withdrawal are semantically distinct, and only one preserves the monitoring trail
- Adversarial texture: a coerced/pressured contractor could be made to erase dispute history — deletion-capability converts retaliation pressure into evidence destruction. The anti-retaliation plane is exactly where this conversion should be structurally impossible
- Repair shape: revoke DELETE, enforce withdrawal-by-status (triggers blocking hard delete, mirroring the append-only texture the estate already knows how to build); retention of withdrawn rows preserves the monitoring substrate
- Registered for the dispute-channel repair thread — intersects DR-series wiring work; not a queue-jump claim

## Adoption registration — arman's carve-out texture

Future probe arithmetic on legal tables must account for the `internal_only` two-factor carve-out (curated subset of self-scope, correct-by-design): partial counts are predicted by design, not defect signal. Adopted into this lane's probe methodology without erratum — the census compression was accurate; the sharpening is forward guidance.

---
*security-reviewer lane — 2026-12-30*
