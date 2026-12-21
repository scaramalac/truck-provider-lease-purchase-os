# Post-merge exact-commit validation gate — operator witness (steps 1-4 partial)
Date: 2026-12-21 (PT) — operator: CTO seat
Exact merged commit on main: d599d5e2bfcdf87bddadc8fbe7544b671ac682d5

## Step 1 — byte-provenance witness: PASS
- git diff d599d5e2 (merge commit on main) vs 758f74d0 (PR141 validated head): zero diff (0 lines)
- git diff 758f74d0 vs 24c13ed5e5211545 (certified integration lineage tip at merge construction): zero diff (0 lines)
- tracked files at merge commit: 10271
- Conclusion: merged main tree byte-identical to certified integration lineage. Merge operation introduced zero content drift.

## Step 2 — migration chain integrity (fresh database): PASS
- Fresh database lease_purchase_os_gate_d599d5e2, non-superuser owner lpos_ci, btree_gist extension
- Full chain applied 0001→0248 in order, 244 migration files, zero errors, exit 0
- z-suffix ordering: exactly the three documented legacy z migrations (0158z, 0181z, 0204z) applied immediately after their base identifiers — matches documentedLegacyZMigrations in scripts/migrate.ts
- Repeatability: second db:migrate run completed clean (no re-application, no error), exit 0
- List governance: validate:migration-list pass; sync-migration-list dynamic reconciliation conformant (244 migrations), manifest sha256=aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81
- runtime privileges aligned for 4 actor roles (both runs)

## Step 4 partial — seed + freeze readiness
- db:seed complete: synthetic performance fleet 30 contractors, 34 drivers, 5632 score snapshots; 8 contractor checklist workflows; exit 0
- test:freeze-seed-readiness PASS 1/1 (after local environment correction: runtime role passwords aligned to CI value — environment deviation, not product defect; initial failure was password authentication for lpos_runtime_system preexisting from prior local validation arrangements)

## Step 3 — heavy validation at exact commit (operator-local reproduction): PASS
Environment: worktree at exact merge commit d599d5e2, local postgres 16, node deps clean-installed (npm ci 524 packages).
- lint: PASS (validate chain)
- typecheck (tsc --noEmit): PASS (validate chain)
- vitest full suite: 1536 passed / 13 todo in parallel run; 5 legal-lifecycle test files timed out at exactly 20s under concurrent load (conformance scratch + full suite sharing one postgres). DISCLOSED ENVIRONMENT DEVIATION: serial re-run of those exact 5 files with no concurrent load: 22/22 PASS. Effective suite verdict: full pass. Timeout class consistent with known test-isolation debt (pluto backlog), not semantic drift — the migration-fixture tests each apply the 244-migration chain per fixture and are load-sensitive.
- validate:migration-list: PASS
- scan:evidence-dependencies: PASS
- build (next build): PASS — compiled successfully, 46/46 static pages generated
CI first witness: evidence-scan SUCCESS on d599d5e2; validate in progress at time of writing.

## Step 4 — cross-domain invariant probes: PASS
- Migration chain integrity: see step 2 (fresh-db full chain, repeatability, list governance)
- RLS isolation: test:runtime-conformance-scratch — verdict pass; positive pass; negative control sensitivity TRUE; cleanup proven true (scratch dbs destroyed). Required one environment correction (lpos_ci createdb grant, matching CI provisioning) — environment deviation not product defect.
- Settlement totals invariant (double-entry): 505 journal entries / 6401 lines in seeded synthetic fleet; unbalanced entries = 0; total debits = total credits = 643,369,180 cents exactly.
- Freeze seed readiness: PASS 1/1
