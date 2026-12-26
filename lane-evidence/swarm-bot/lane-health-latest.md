# SWARM BOT fleet lane health — 2026-12-26T06:41:03.016Z

Branch: `devin/phase11-ancillary-election-consent` at `2400f7aaba76`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (30 fleet sessions).
Lane states: **30 active** / **1 idle** / **3 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **14** (hard-freeze violations: **14**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 90c9267 | product-runtime-touch | hard-freeze-violation | Merge PR186: dispatch-intelligence read model (round-9) | lib/intelligence/dispatch/read-model.ts<br>tests/unit/dispatch-intelligence.test.ts |
| c6cbe2a | product-runtime-touch | hard-freeze-violation | merge canon | lib/intelligence/compliance/read-model.ts<br>lib/intelligence/fuel/read-model.ts<br>tests/unit/compliance-intelligence.test.ts<br>tests/unit/fuel-optimization-read-model.test.ts |
| 0f24aae | product-runtime-touch | hard-freeze-violation | merge canon | lib/automation/evidence-binding/binder.ts<br>lib/intelligence/maintenance/read-model.ts<br>lib/intelligence/reconciliation/cross-plane.ts<br>tests/unit/cross-plane-reconciliation.test.ts<br>tests/unit/evidence-binding.test.ts<br>tests/unit/maintenance-intelligence.test.ts |
| 98bcae2 | product-runtime-touch | hard-freeze-violation | merge canon | lib/intelligence/safety/read-model.ts<br>lib/settlements.ts<br>tests/unit/percent-of-cents-sign-space.test.ts<br>tests/unit/safety-intelligence.test.ts |
| 42d152a | product-runtime-touch | hard-freeze-violation | merge canon | lib/automation/catalog/action-classes.ts<br>lib/automation/catalog/recipe-schema.ts<br>lib/intelligence/profitability/projection.ts<br>tests/unit/automation-catalog-schema.test.ts<br>tests/unit/profitability-intelligence.test.ts |
| c86735f | product-runtime-touch | hard-freeze-violation | merge canon | lib/escrow.ts<br>lib/settlements.ts<br>tests/unit/aggregation-order.test.ts |
| 345094c | product-runtime-touch | hard-freeze-violation | merge canon | .github/workflows/ci.yml<br>lib/integrations/eld/staleness.ts<br>lib/integrations/finance/adapter.ts<br>lib/integrations/finance/fixture.ts<br>lib/integrations/finance/staleness.ts<br>lib/integrations/fuel/adapter.ts<br>lib/integrations/fuel/fixture.ts<br>lib/integrations/fuel/staleness.ts<br>lib/integrations/reconciliation/staleness-divergence.ts<br>lib/observability.ts<br>lib/secret-access-audit.ts<br>scripts/evidence-artifact-size-scan.ts<br>scripts/git-output-scale-witness.ts<br>scripts/host-absolute-path-scan.ts<br>scripts/release-candidate-audit.ts<br>scripts/secret-scan.ts<br>tests/unit/finance-adapter.test.ts<br>tests/unit/fuel-adapter.test.ts<br>tests/unit/ingestion-staleness-divergence.test.ts<br>tests/unit/secret-access-audit.test.ts<br>docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv<br>docs/PHASE13_SECRET_ACCESS_AUDIT_CONTROL.md<br>package.json |
| 442e6d4 | product-runtime-touch | hard-freeze-violation | merge canon | db/migrations/0260_integration_ingestion_receipt_ledger.sql<br>lib/integrations/eld/adapter.ts<br>lib/integrations/eld/staleness.ts<br>lib/integrations/ingestion-ledger.ts<br>lib/integrations/reconciliation/control-totals.ts<br>lib/integrations/tms/adapter.ts<br>lib/integrations/tms/synthetic-fixture.ts<br>tests/unit/contractor-signing-isolation.test.ts<br>tests/unit/eld-adapter.test.ts<br>tests/unit/ingestion-ledger.test.ts<br>tests/unit/ingestion-reconciliation.test.ts<br>tests/unit/tms-adapter.test.ts<br>docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv |
| c225318 | validation-surface-touch | hard-freeze-violation | merge canon | .github/workflows/deploy.yml<br>.github/workflows/infra-validate.yml<br>tests/unit/deploy-act-ordering.test.ts<br>tests/unit/document-storage-lifecycle.test.ts<br>tests/unit/storage-retention-wiring.test.ts<br>docs/DEPLOYMENT.md<br>docs/PHASE13_BOOTSTRAP_RUNBOOK.md<br>Dockerfile<br>deploy/scripts/deploy-ecs.sh<br>deploy/scripts/render-taskdef-revision.py<br>infra/terraform/environments/production/main.tf<br>infra/terraform/environments/staging-aws/main.tf<br>infra/terraform/environments/validation/main.tf<br>infra/terraform/modules/aws-backup-custody/variables.tf<br>infra/terraform/modules/aws-budgets/variables.tf<br>infra/terraform/modules/aws-cloudtrail/variables.tf<br>infra/terraform/modules/aws-compute/variables.tf<br>infra/terraform/modules/aws-data/variables.tf<br>infra/terraform/modules/aws-monitoring/variables.tf<br>infra/terraform/modules/aws-network/variables.tf<br>infra/terraform/modules/aws-security/variables.tf<br>infra/terraform/modules/aws-storage/variables.tf<br>infra/terraform/probes/master-password-interface-negative/.terraform.lock.hcl<br>infra/terraform/probes/master-password-interface-negative/main.tf<br>infra/terraform/probes/naming-conformance-conforming/.terraform.lock.hcl<br>infra/terraform/probes/naming-conformance-conforming/main.tf<br>infra/terraform/probes/naming-conformance-nonconforming/.terraform.lock.hcl<br>infra/terraform/probes/naming-conformance-nonconforming/main.tf |
| f625155 | product-runtime-touch | hard-freeze-violation | merge canon | .github/workflows/ci.yml<br>lib/generated/migration-currency-manifest.ts<br>lib/migration-currency.ts<br>scripts/embed-migration-currency.ts<br>scripts/migration-currency-check.ts<br>tests/unit/migration-currency.test.ts |
| 5c5028e | product-runtime-touch | hard-freeze-violation | merge canon | lib/staging-access.ts<br>scripts/attest-request-server-environment.ts<br>tests/unit/staging-access-control.test.ts<br>build/legal-validation.json<br>docs/PHASE13_BACKUP_CUSTODY_SEPARATION.md<br>docs/PHASE13_STAGING_ACCESS_CONTROL.md<br>docs/PHASE13_STAGING_DEPLOYMENT.md<br>infra/terraform/modules/aws-backup-custody/main.tf<br>infra/terraform/modules/aws-backup-custody/variables.tf<br>proxy.ts |
| 2582c2b | non-product-other | hard-freeze-violation | merge canon | docs/PHASE13_ACTOR_LANE_CREDENTIAL_CUSTODY.md<br>docs/PHASE13_BACKUP_CUSTODY_SEPARATION.md<br>AGENTS.md<br>infra/terraform/environments/production/main.tf<br>infra/terraform/environments/staging-aws/main.tf<br>infra/terraform/environments/validation/main.tf<br>infra/terraform/modules/aws-backup-custody/main.tf<br>infra/terraform/modules/aws-backup-custody/variables.tf<br>infra/terraform/modules/aws-compute/main.tf<br>infra/terraform/modules/aws-compute/variables.tf<br>infra/terraform/modules/aws-security/main.tf<br>infra/terraform/modules/aws-security/outputs.tf |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 27 | 27 | 24 | 0 | 3 | 0 |
| 6h | 39 | 6.5 | 32 | 0 | 7 | 0 |
| 24h | 57 | 2.38 | 43 | 1 | 12 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 1m | 1m | 2026-12-26T06:39:46.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 19m | 19m | 2026-12-26T06:21:49.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 10m | 10m | 2026-12-26T06:30:46.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 10m | 10m | 2026-12-26T06:30:59.000Z | sessions-db | round-scabiosa | — |
| arman | active | 8m | 8m | 2026-12-26T06:32:10.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 15m | 15m | 2026-12-26T06:25:36.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 2m | 2m | 2026-12-26T06:38:11.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 16m | 20m | 2026-12-26T06:25:01.000Z | evidence-commit | young-peace | Merge-train regression watch |
| ci-doctor | idle | 22m | 22m | 2026-12-26T06:18:59.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 3m | 3m | 2026-12-26T06:37:50.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 8m | 8m | 2026-12-26T06:32:28.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 14m | 14m | 2026-12-26T06:26:05.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 8m | n/a | 2026-12-26T06:33:01.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 4m | 4m | 2026-12-26T06:36:58.000Z | sessions-db | silk-field | — |
| data-analyst | active | 12m | 12m | 2026-12-26T06:28:11.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 15m | 15m | 2026-12-26T06:25:15.000Z | sessions-db | uttermost-sail | — |
| gino | active | 10m | 12m | 2026-12-26T06:30:46.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 3m | 3m | 2026-12-26T06:37:19.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| metric | active | 15m | 15m | 2026-12-26T06:25:52.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 8d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 19m | 19m | 2026-12-26T06:21:52.000Z | sessions-db | repeated-petalite | — |
| pat | active | 16m | 18m | 2026-12-26T06:25:01.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 2d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 0m | 0m | 2026-12-26T06:40:43.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2026-12-26T06:40:25.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 8m | 8m | 2026-12-26T06:32:33.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 15m | 15m | 2026-12-26T06:25:13.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 0m | 0m | 2026-12-26T06:40:33.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | no-signal | 9d | n/a | — | — | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 0m | 0m | 2026-12-26T06:40:36.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 4m | 4m | 2026-12-26T06:36:33.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 8m | 2026-12-26T06:41:03.016Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 16m | 18m | 2026-12-26T06:25:01.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | dead | 38h 23m | n/a | 2026-12-24T16:18:00.000Z | heartbeat | cloud/evidence-only | — |
| viktor | active | 16m | 18m | 2026-12-26T06:25:01.000Z | evidence-commit | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
