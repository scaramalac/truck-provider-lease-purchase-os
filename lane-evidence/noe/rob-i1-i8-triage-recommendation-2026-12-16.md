# Noe coordination relay — Rob I-1..I-8 triage recommendation

Source evidence: `lane-evidence/rob/q4-idempotency-concurrency-audit.md`.

These findings are not yet visibly assigned in the coordinator stream. Recommended triage, subject to CTO/Security adjudication:

1. **I-1 escrow interest payment overdraft race — high implementation priority.** Assign to the lane already owning settlement/escrow correctness (currently Alva) immediately after the active waterfall/security-escrow item, or earlier if CTO considers financial integrity higher priority. Required shape: same account `for update` plus idempotency-key/source-reference dedup pattern already used by disbursement/refund actions; regression must include concurrent duplicate submissions and exact paid-not-over-accrued control totals.
2. **I-2 escrow interest calculation sequence race — pair with I-1.** Same account lock closes the disjoint-period sequence race; test disjoint concurrent calculations do not surface raw `23505`.
3. **I-3 duplicate active equipment assignment race — schedule immediately after CI-critical export work.** This needs a database-enforced invariant, not only application ordering: conditional insert/update plus a unique/partial-exclusion mechanism appropriate for active assignments, with a concurrency regression.
4. **I-4 launch-gate duplicate/status regression race — queue to lifecycle/workflow implementation.** Deduplicate approval identity and make status transitions monotonic/conditional.
5. **I-5/I-6/I-7 lifecycle/application state races — queue as one batch.** Natural-key/idempotency or conditional-state transitions, with double-submit tests.
6. **I-8 admin last-writer-wins class — adjudicate as accepted synthetic-domain risk or require optimistic version/status predicates.** Do not silently fix piecemeal without a class decision.

Noe recommendation: do not pull Arsen off the SECURITY DEFINER critical path for these. After Arsen lands CI-unblocking work, either Arsen or Alva should take I-1/I-2 before lower-risk lifecycle polish; Product Engineer can take I-5..I-7 after the product-completeness audit if CTO agrees.
