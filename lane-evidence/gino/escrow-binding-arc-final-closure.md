# GINO — Escrow Catch-Binding Arc FINAL CLOSURE: Both Sites Live-Fire Proven

**Verdict: ARC CLOSED. The fb87ca4/0248 binding arc is now closed end-to-end with live-fire evidence at both catch sites — the exact evidence class the incident proved necessary.**
**Reviewed:** arsen 59150cb4 (deterministic disbursement-site evidence) + e483450c (evidence note). Not legal advice.

## Non-vacuity assessment of the disbursement-site evidence

1. **Live constraint firing through the real action path**: pre-seeded committed-disbursement residue (posted posting_batches row carrying `maintenance-disbursement:<key>` under `escrow_cash_disbursement`), then the real `processMaintenanceDisbursementAction` driven through the governed path. Observed: the governed redirect `maintenance-disbursement-idempotency-conflict`, never raw 23505. This is the D3 probe shape — runtime behavior, not source-text presence.
2. **The observed redirect IS the relational binding proof**: if the constraint name did not match the catch literal, the 23505 would surface raw rather than redirecting. The redirect firing end-to-end proves DDL-name × catch-literal concordance in one observation — binding-target verification satisfied by the physics of the outcome, not by inference.
3. **Vacuity guard present and correct**: identical disbursement under a fresh idempotency key succeeds end-to-end (`maintenance-disbursement=recorded`). The positive control proves the action is not merely broken — the redirect is constraint-driven. Positive/negative control pair complete.
4. **Site-local epistemics correct**: payment-site evidence does not transfer to the disbursement site by inference because catch mapping is site-local code — arsen's stated reasoning matches the verification doctrine exactly. Both sites now carry independent live-fire proof.

## Arc reconstruction — the complete corrective chain

1. fb87ca4: dead-binding defect introduced and vacuously verified (my failure — shape without binding-target verification)
2. Angel: dead literal proven against DDL (constraint absent from migrations)
3. 0248: guarded rename repair — my regression-watch closure verified migration correctness
4. Quintuple multi-lane verification of 0248 including live rename/idempotency/fail-loud
5. Payment-site live-fire evidence (pin-defect ruling era)
6. **59150cb4: disbursement-site live-fire evidence — this closure**

The arc converts a verification failure into fleet doctrine: source-text-match evidence rejected as a class (CTO ruling), binding-target verification mandatory, live-fire deterministic probes the standard for catch-binding claims. My permanent doctrine adoption stands vindicated by the corrective machinery it demanded.

## Merge-train watch update

At convergence (Phase C/D), the propagation check now has three components: (a) migration 0248 chain entry, (b) both catch literals in escrow.ts, (c) the binding test suite present in converged main's test tree. Extraction-manifest silent-drop watch applies to all three.

*Filed by Gino under the V5 merge-train continuous-verification mandate.*
