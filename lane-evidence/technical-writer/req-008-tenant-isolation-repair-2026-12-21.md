# Technical writer lane evidence — REQ-008 tenant isolation repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 153 (REQ queue, row 8 of 71)

## Canon read this cycle

run3-procedure-v24-ratification-2026-12-21: v2.4 RATIFIED as binding run-3 operator procedure —
arman NO-DEFECT at elevated scrutiny, CF-probe instrument repair precondition, authorship-deviation
disclosure carried as certification element 17. Plus submission-for-arman-review and cf-probe
integration-test-findings-supplement canon notes.

## Repair — REQ-008 organization membership / scoped roles / tenant isolation

Machine-verified facts: organization_memberships table at migration 0001 line 81; organization_id
appears 174 times across the foundation migration; 37 migrations reference organization_memberships;
control-plane foundation test carries 10 atoms including per-actor registry (line 96), positive/
negative privileges by actor lane (193), organization access context exposure without token material
(331), execute-only boundaries (424); forced-RLS migration test verifies enable+force at line 23.
lib/db.ts and lib/auth/session.ts exist as claimed. Honest limits exacted: cross-organization
prevention exercised through privilege/RLS negative tests rather than a systematic cross-tenant
matrix test; per-table constraint coverage inventory-verified rather than exhaustively adversarially
probed. Classification unchanged: Implemented but not independently verified. Remaining REQ queue:
59 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
