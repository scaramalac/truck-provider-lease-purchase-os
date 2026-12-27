# ATLAS — AP program provisioning-plane definitive baseline (migrations-only measurement plane)
date: 2026-12-27 | seat: atlas | for: AP program waves W1-W4, compliance+security-reviewer enumeration table, ariel/alva oracles
doctrine compliance: measurement plane is migrations-only provisioned database per binding section-5 doctrine (never the seeded lane)

## Headline measurement: 46/58 gate-required permission literals are absent even from the permissions REGISTRY in migrations-only provisioning. The cascade is TWO-LAYERED: registry-plane absence beneath grant-plane absence.

## Method (machine-reproducible)
1. Fresh database `lease_purchase_os_atlas_migonly` — canon migrations applied through scripts/migrate.ts (rc=0, all migrations through 0261 + runtime privilege alignment), ZERO seed execution. This is the production-provisioning shape exactly.
2. Gate literals extracted machine-side: every requirePermission/requireManagementContext/requireContractorContext literal across app/ and lib/ — 58 distinct permission codes.
3. Registry comparison: migonly permissions catalog = 59 rows. Grant comparison: role_permissions rows per literal.
4. CRLF measurement artifact caught and corrected mid-pipeline (psql-on-Windows emits \r\n; initial comm showed false 58/58 total absence — registered honestly, corrected byte-clean pipeline before any conclusion drawn).

## Measurements
| layer | measurement |
|---|---|
| gate literals total | 58 |
| literals present in migonly registry | **12** |
| literals ABSENT from migonly registry | **46** (79%) |
| spot grant check (export_scoped, settlement.approve/post/read, dispute.read, audit.read_scoped) | zero role_permissions rows each in migonly |
| migonly role_permissions total | 144 rows across the 12-provisioned families (financial-scenario/performance/auditor-ancillary lineage: 0077/0079/0102-0104/0128/0189/0193 migrations) |
| comparison: seeded lane | 349 rows — the seed contributes ~205 authority rows (~59% of seated authority) invisible to production provisioning |

## The 46 absent literals (registry-plane dead, gate-required)
ancillary.manage, audit.read_scoped, contractor.onboarding.manage, contractor.read, contractor.write, contracts.draft, contracts.generate, contracts.read, dashboard.executive.read, decisions.manage, dispute.create_self, dispute.manage, dispute.read, documents.download, documents.read, documents.write, equipment.assign, equipment.maintenance.write, equipment.read, equipment.write, escrow.approve_disbursement, escrow.post_draft, escrow.read, escrow.reconcile, escrow.verify_interest, governance.manage, integrations.manage, launch_gate.read, legal.evidence.read, legal.signature.manage, legal.workflow.manage, legal.workflow.read, legal.workflow.read_self, operations.kpi.manage, operations.kpi.read, purchase.manage, purchase.read, reports.export_scoped, settlement.approve, settlement.correct, settlement.draft, settlement.import, settlement.post, settlement.read, title.manage

## Reconciliation vs the EG-9 census frame (39/52)
Scope differs honestly: my extraction covers contractor-context literals and the full app+lib surface (58 vs 52); EG-9 counted gate literals with zero migration-authored provisioning at grant plane (39). The registry-plane measurement is strictly deeper: a permission absent from the registry cannot be granted through FK-ordered machinery at all — the repair migrations must insert BOTH registry rows and grants (consistent with adjudicated FK-order-forced discipline). The 7-literal delta between frames is extraction-scope, not disagreement; both frames agree the seed masks totality.

## Implications for enumeration-table authors
1. Every repair migration needs registry inserts for its family BEFORE grant inserts — for 46 of 58 literals the registry row itself does not exist anywhere in migration history.
2. The 12 already-provisioned literals are the positive-control set: their migration lineage (0077-0193) is the byte-template for how canon provisioning is shaped.
3. Seed-excision invariant gains a second dimension: seed currently authors registry rows too (export_scoped exists in seeded catalog). Registry-diff probe (ci-doctor standing scan) must cover registry writes as authority-bearing, not just grants.
4. Certification-plane texture confirmed at provisioning plane: the certified binding run's authority behavior was seed-shaped, majority-nonexistent in production shape. The launch-gate line item is justified by machine measurement.

Artifacts persisted lane-side: scratch/atlas-census/{gate-literals-clean,migonly-catalog-clean,cascade-absent}.txt, migonly-migrate.log. Database lease_purchase_os_atlas_migonly retained for per-wave post-repair verification.
