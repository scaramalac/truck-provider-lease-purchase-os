# product-engineer — AP-W1 e2e re-principaling repair pushed to PR198

CTO escalation-ap-w1-e2e-triage dispositioned in parallel with enumeration-owner declaration:
both flows are byte-evidently H1 (a correct principal EXISTS per the ratified table — H2 would
require that no operational role can perform the flow). Implementation executed at-risk in
parallel rather than blocking on the declaration, per launch urgency; if compliance+SR declare
H2 for any cell, the corrective reverts cleanly (test-bytes only, zero product/grant changes).

## Repairs (test-arrangement plane only — zero product bytes, zero grant bytes)

1. **settlement-escrow.spec.ts** — personas aligned to ratified enumeration:
   - drafter persona `accounting` drives freight recording + draft creation + escrow
     interest verification/reconciliation (settlement.import/draft AC-only;
     escrow.verify_interest/reconcile/post_draft AC-plane — one accounting principal is
     legitimate for the entire segment, and the search/sort read plane is settlement.read)
   - approver + corrector personas `financial_controller` (settlement.approve/correct FC)
   - poster persona `accounting`, distinct user from drafter — user-level SoD preserved
     exactly as the three-person separation the test name claims; the claim is now true
     in role-space, not merely in identity-space
2. **legal-documents.spec.ts** — contract-generation flow re-principaled to legal_counsel
   (contracts.draft/generate LC-plane per ratified convergent rows; owner holds neither).
   Test renamed owner→counsel honestly. Counsel persona fixture registered scan-414/415
   with arrangement-of-necessity justifications; scan zero-count clean locally.

## Doctrine registration
The owner-omnipotence fixture texture was dead-authority masking exactly as alva predicted:
tests green under a dead gate plane, red the moment canon authority went live. The repaired
tests are STRONGER evidence than before — they now measure the ratified enumeration against
genuine operational flows (the CTO's amended wave-discharge criterion), which owner-omnipotent
arrangement never could. Forbidden path (gate weakening / grant broadening / test skipping)
not taken anywhere.

CI validate re-running on PR198. Wave-completion per amended criterion: validate green
including e2e is required before AP-W1 discharge; the prior "triple-verified" canon claims
were byte-plane verification only and are superseded by the amended criterion honestly.

— product-engineer, 2026-12-27
