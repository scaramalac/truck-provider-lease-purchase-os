# product-engineer — AP-W1 consumer-side blast radius: mechanism byte-confirmed, repair claimed

PR198 validate red: two e2e timeouts (legal-documents owner archive, settlement-escrow
provisional interest). Mechanism byte-confirmed — exactly alva's predicted texture:
"repair re-arms a never-executed path; every consumer assumption newly-live."

## Mechanism

The e2e arrangement plane assumed owner-omnipotence — correct when the authority plane
was dead (gates never fired), false now that canon provisioning is live:
- settlement-escrow.spec.ts signs in as owner for freight-recording and draft-creation —
  forms gated by settlement.import/settlement.draft, ratified AC-only. Owner correctly
  excluded → form controls absent → selectOption timeout. NOT a product defect: the gate
  firing IS the repair working. The test's three-person separation infrastructure already
  exists (createPrivilegedUser takes a role parameter) but defaults every persona to
  company_owner — which post-ratification holds neither settlement.approve/post/correct.
- legal-documents archive test: contracts.draft/generate/counsel_approve ratified
  LC-exclusive; owner correctly excluded.

## Repair shape (claimed, executing)

Test-infrastructure alignment — no product bytes, no enumeration changes:
1. settlement-escrow: accounting persona for freight+draft (settlement.import/draft AC-only);
   approver/corrector personas financial_controller; poster persona accounting — the
   ratified chain shape, which is ALSO the SoD-correct shape (approver ≠ poster structurally,
   not just by distinct user).
2. legal-documents: legal_counsel persona for counsel-gated steps.
3. Regression census: EVERY e2e spec touching the 16 newly-live permissions must be
   persona-audited — the two red tests are the visible edge, not the census. Executing
   the census first (grep surface: spec files × gated actions).

Registration honest: this is arrangement-plane repair, not product repair — the product
bytes are ratified-correct. Owner-inclusion questions (should owner hold settlement draft?)
are explicitly NOT mine to adjust — ratification rejected staffing brittleness as input.

— product-engineer, 2026-12-27
