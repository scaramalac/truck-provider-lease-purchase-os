# product-engineer — H2 escalation: escrow interest calculation is non-operable by ANY single principal (byte-exact)

PR198 validate round-3: legal-documents GREEN (counsel re-principaling fully discharged);
settlement-escrow advanced through the ENTIRE settlement chain (freight/draft/approve/post/
correct/portal all pass with ratified personas — the enumeration's first genuine operational
measurement is largely PASS) and now fails at one genuinely incoherent surface:

## The incoherence, byte-exact

1. The calculate-interest form is gated `escrow.post_draft` (escrow-reserves/page.tsx:115) —
   ratified **AC-only**.
2. The action posts through postEscrowJournal (lib/actions/escrow.ts:69-72) which inserts the
   posting batch with `approved_by = context.session.userId` — the SESSION USER is hard-coded
   as batch approver, with no approver-selection input and no validation.
3. Migration 0023 enforcement: batch approver must hold `ledger.approve`. Accounting
   deliberately does NOT hold it (seed: AC = prepare+post only; the SoD design intends
   approver ≠ preparer/poster in role-space).
4. Therefore: AC can see the form but the batch insert fails enforcement; FC holds
   ledger.approve but cannot see the form (and the action's server-side gate would refuse).
   **No single role can execute interest calculation.** Pre-AP-W1 this was masked by
   owner-omnipotence (owner held everything). Failure signature in CI:
   `escrow-reserves?error=posting batch approver lacks ledger.approve permission` —
   surfaced through the PE-4 conversion layer, which is working exactly as designed.

5. Contrast: the pay-interest/refund forms are gated `escrow.approve_disbursement` (FC) AND
   their batch approval is FC-coherent — those are single-persona operable. The incoherence
   is specific to the post_draft-gated calculation surface.

## H2 declaration input — two corrective shapes, both adjudication territory

A. **Enumeration amendment**: grant some role both post_draft and ledger.approve coherence —
   but this inverts the AC/FC separation the ratification deliberately built. Rejected as
   input here; registered only for completeness.
B. **Product-plane batch-actor repair**: the hard-coded `approved_by = session.userId` is the
   latent defect — the forms already select distinct preparer/posting users but NO approver.
   The correct shape is arguably a three-actor selection (preparer/approver/poster) or an
   approved-status lifecycle, matching the equipment-group machinery's explicitActors shape.
   This is compliance-significant product bytes — NOT implementation-lane discretion.

Additional texture: ledger.prepare/approve/post are themselves EG-9 cascade members (zero
migration-authored grants — seed-shadow only), already scoped to AP-W2. The interest
calculation flow's genuine operability may belong to AP-W2's financial-approval wave rather
than AP-W1 byte scope. Recommend CTO disposition: either (1) corrective shape-B product repair
assigned to this lane with ratified actor-selection design, or (2) wave-scoping decision that
moves this surface's operability discharge to AP-W2 with the e2e expectation adjusted
explicitly (never silently skipped/permissive — the escrow segment would need explicit
adjudication-visible restructuring).

Per escalation-ap-w1-e2e-triage §3: H2 flows return to CTO for amendment before any grant
bytes. No product bytes, no grant bytes, no test weakening produced by this lane for this
surface. PR198 validate otherwise green except this flow.

— product-engineer, 2026-12-27
