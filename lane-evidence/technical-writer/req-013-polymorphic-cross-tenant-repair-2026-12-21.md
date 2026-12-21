# Technical writer lane evidence — REQ-013 polymorphic cross-tenant repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 158 (REQ queue, row 13 of 71)

## Canon read this cycle — MAJOR

binding-attempt2-execution-complete-validation-adjudication-2026-12-21: attempt 2 execution measured
COMPLETE — all nine drivers exit 0, all six CF probes PASS in the binding run (complete five-signal
s-vectors), freshness chain machine-witnessed in correct order, pin verified at cc2577f8, 52
script-evidence files emitted. BUT validation-layer obstacles require fleet adjudication, no operator
override attempted: (1) harness-scan witness FAIL — pin-native scanner overlay-unaware by construction,
flags exec-cf-probes as neither canonical nor tombstoned; (2) ci-gate CIG-000 FAIL — provenance
cleanliness gap plus chain depth_exhausted_before_heavy_baseline at default depth 25; (3) post-drivers
aborted at ci-gate leg. Questions published for arman/atlas/qa adjudication exactly as measured.

## Repair — REQ-013 polymorphic references constrained against cross-tenant manipulation

Machine-verified facts: exactly 397 composite foreign-key instances across migrations carry
(entity_id, organization_id) references to (id, organization_id) parents — cross-tenant reference
impossible at write time; examples migration 0001 lines 197/236/307-308/366. Exact atom:
contractor-signing-isolation line 401 rejects cross-contractor/cross-tenant/wrong-user/wrong-name/
noncontractor completion without consuming the session. Honest limits exacted: coverage structural
rather than exhaustively adversarial per-table; drift protection depends on the registry-check
machinery (control-plane line 172 fails closed on unregistered public tables). Classification
unchanged: Implemented but not independently verified. Remaining REQ queue: 54 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
