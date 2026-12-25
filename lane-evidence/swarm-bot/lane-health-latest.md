# SWARM BOT fleet lane health — 2026-12-25T23:31:02.141Z

Branch: `devin/phase11-ancillary-election-consent` at `98e8f885c607`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (30 fleet sessions).
Lane states: **28 active** / **3 idle** / **4 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **16** (hard-freeze violations: **14**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| e32c1c2 | product-runtime-touch | hard-freeze-violation | Merge pull request #171 — ingestion reconciliation: independent control-total recomputation + divergence detection (round-5) | lib/integrations/reconciliation/control-totals.ts<br>tests/unit/ingestion-reconciliation.test.ts |
| 4e85d33 | non-product-other | hard-freeze-violation | docs(technical-writer): drift-watch sweep cycle 408 — REQ-013 pin repair 403→404 | docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv |
| f970d5f | product-runtime-touch | hard-freeze-violation | Merge pull request #167 — TMS adapter contract: provenance-by-type ingestion envelopes (round-5) | lib/integrations/tms/adapter.ts<br>lib/integrations/tms/synthetic-fixture.ts<br>tests/unit/tms-adapter.test.ts |
| ddaae19 | product-runtime-touch | hard-freeze-violation | Merge pull request #168 — ingestion receipt ledger: control-total refusal, idempotent re-import, append-only receipts (round-5) | db/migrations/0260_integration_ingestion_receipt_ledger.sql<br>lib/integrations/ingestion-ledger.ts<br>tests/unit/contractor-signing-isolation.test.ts<br>tests/unit/ingestion-ledger.test.ts |
| 4eb4998 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | lib/integrations/eld/adapter.ts<br>lib/integrations/eld/staleness.ts<br>tests/unit/eld-adapter.test.ts |
| db92232 | validation-surface-touch | unratified-validation-touch | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/infra-validate.yml |
| f3f0b27 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/deploy.yml<br>tests/unit/document-storage-lifecycle.test.ts<br>tests/unit/storage-retention-wiring.test.ts<br>Dockerfile |
| c5853f1 | validation-surface-touch | unratified-validation-touch | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/infra-validate.yml |
| a106d91 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/deploy.yml<br>tests/unit/deploy-act-ordering.test.ts<br>docs/DEPLOYMENT.md<br>deploy/scripts/deploy-ecs.sh<br>deploy/scripts/render-taskdef-revision.py |
| cdb5722 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/ci.yml<br>lib/generated/migration-currency-manifest.ts<br>lib/migration-currency.ts<br>scripts/embed-migration-currency.ts<br>scripts/migration-currency-check.ts<br>tests/unit/migration-currency.test.ts |
| 89bcc6c | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | lib/staging-access.ts<br>scripts/attest-request-server-environment.ts<br>tests/unit/staging-access-control.test.ts<br>build/legal-validation.json<br>docs/PHASE13_BACKUP_CUSTODY_SEPARATION.md<br>docs/PHASE13_STAGING_ACCESS_CONTROL.md<br>docs/PHASE13_STAGING_DEPLOYMENT.md<br>infra/terraform/modules/aws-backup-custody/main.tf<br>infra/terraform/modules/aws-backup-custody/variables.tf<br>proxy.ts |
| f536e7e | non-product-other | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | docs/PHASE13_ACTOR_LANE_CREDENTIAL_CUSTODY.md<br>docs/PHASE13_BACKUP_CUSTODY_SEPARATION.md<br>AGENTS.md<br>infra/terraform/environments/production/main.tf<br>infra/terraform/environments/staging-aws/main.tf<br>infra/terraform/environments/validation/main.tf<br>infra/terraform/modules/aws-backup-custody/main.tf<br>infra/terraform/modules/aws-backup-custody/variables.tf<br>infra/terraform/modules/aws-compute/main.tf<br>infra/terraform/modules/aws-compute/variables.tf<br>infra/terraform/modules/aws-security/main.tf<br>infra/terraform/modules/aws-security/outputs.tf |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 27 | 27 | 27 | 0 | 0 | 0 |
| 6h | 126 | 21 | 121 | 0 | 4 | 1 |
| 24h | 184 | 7.67 | 168 | 4 | 10 | 2 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 3m | 3m | 2026-12-25T23:27:28.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 11m | 11m | 2026-12-25T23:19:03.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 1m | 11m | 2026-12-25T23:29:42.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 1m | 7m | 2026-12-25T23:29:42.000Z | evidence-commit | round-scabiosa | — |
| arman | active | 1m | 7m | 2026-12-25T23:29:42.000Z | evidence-commit | lovely-fruitadens | — |
| arsen | active (expected-idle) | 1m | 18m | 2026-12-25T23:29:42.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 4m | 4m | 2026-12-25T23:26:27.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 1m | 1m | 2026-12-25T23:29:57.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | idle | 23m | 23m | 2026-12-25T23:07:54.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 1m | 1m | 2026-12-25T23:29:43.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 1m | 14m | 2026-12-25T23:29:42.000Z | evidence-commit | adjoining-fanatic | — |
| compliance | active | 18m | 18m | 2026-12-25T23:12:40.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 1m | n/a | 2026-12-25T23:29:42.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 1m | 4m | 2026-12-25T23:29:42.000Z | evidence-commit | silk-field | — |
| data-analyst | active | 1m | 18m | 2026-12-25T23:29:42.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 15m | 15m | 2026-12-25T23:15:46.000Z | sessions-db | uttermost-sail | — |
| gino | active | 1m | 4m | 2026-12-25T23:29:42.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 4m | 4m | 2026-12-25T23:26:22.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| metric | active | 1m | 18m | 2026-12-25T23:29:42.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 18h 2m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 8m | 8m | 2026-12-25T23:22:17.000Z | sessions-db | repeated-petalite | — |
| pat | active | 1m | 22m | 2026-12-25T23:29:42.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 18h 2m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 1m | 3m | 2026-12-25T23:29:42.000Z | evidence-commit | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | idle (expected-idle) | 22m | 22m | 2026-12-25T23:08:12.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 1m | 17m | 2026-12-25T23:29:42.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 1m | 12m | 2026-12-25T23:29:42.000Z | evidence-commit | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 14m | 14m | 2026-12-25T23:16:12.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | dead | 18h 2m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 1m | 16m | 2026-12-25T23:29:42.000Z | evidence-commit | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | idle | 21m | 21m | 2026-12-25T23:09:09.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 6m | 2026-12-25T23:31:02.141Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 1m | 7m | 2026-12-25T23:29:42.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | dead | 31h 13m | n/a | 2026-12-24T16:18:00.000Z | heartbeat | cloud/evidence-only | — |
| viktor | active | 1m | 21m | 2026-12-25T23:29:42.000Z | evidence-commit | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
