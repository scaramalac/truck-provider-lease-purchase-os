# SWARM BOT fleet lane health — 2026-12-26T01:01:02.002Z

Branch: `devin/phase11-ancillary-election-consent` at `52dd2c44171f`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (30 fleet sessions).
Lane states: **28 active** / **3 idle** / **4 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **18** (hard-freeze violations: **16**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 83e22fd | non-product-other | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv |
| 3a3da29 | validation-surface-touch | hard-freeze-violation | Merge pull request #172 — ENOBUFS genus repair + git-output-scale utilization witness | .github/workflows/ci.yml<br>scripts/evidence-artifact-size-scan.ts<br>scripts/git-output-scale-witness.ts<br>scripts/host-absolute-path-scan.ts<br>scripts/release-candidate-audit.ts<br>scripts/secret-scan.ts |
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

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 26 | 26 | 24 | 1 | 0 | 1 |
| 6h | 175 | 29.17 | 168 | 1 | 4 | 2 |
| 24h | 233 | 9.71 | 215 | 5 | 10 | 3 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 2m | 2m | 2026-12-26T00:58:18.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 2m | 2m | 2026-12-26T00:59:01.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 10m | 20m | 2026-12-26T00:50:04.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 10m | 17m | 2026-12-26T00:50:04.000Z | evidence-commit | round-scabiosa | — |
| arman | active | 10m | 21m | 2026-12-26T00:50:04.000Z | evidence-commit | lovely-fruitadens | — |
| arsen | active (expected-idle) | 4m | 4m | 2026-12-26T00:56:08.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 17m | 17m | 2026-12-26T00:43:05.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 10m | 10m | 2026-12-26T00:50:21.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 14m | 14m | 2026-12-26T00:46:39.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 17m | 17m | 2026-12-26T00:43:33.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 10m | 21m | 2026-12-26T00:50:04.000Z | evidence-commit | adjoining-fanatic | — |
| compliance | active | 4m | 4m | 2026-12-26T00:56:17.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 10m | n/a | 2026-12-26T00:50:04.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 10m | 16m | 2026-12-26T00:50:04.000Z | evidence-commit | silk-field | — |
| data-analyst | active | 10m | 22m | 2026-12-26T00:50:04.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | idle | 21m | 21m | 2026-12-26T00:39:19.000Z | sessions-db | uttermost-sail | — |
| gino | active | 10m | 13m | 2026-12-26T00:50:04.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 18m | 18m | 2026-12-26T00:42:58.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| metric | active | 4m | 4m | 2026-12-26T00:56:15.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 19h 32m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 2m | 2m | 2026-12-26T00:58:58.000Z | sessions-db | repeated-petalite | — |
| pat | active | 7m | 7m | 2026-12-26T00:53:19.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 19h 32m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 4m | 4m | 2026-12-26T00:57:01.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 7m | 7m | 2026-12-26T00:53:07.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 10m | 21m | 2026-12-26T00:50:04.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | idle | 22m | 22m | 2026-12-26T00:38:46.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 19m | 19m | 2026-12-26T00:41:14.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | dead | 19h 32m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | idle | 21m | 21m | 2026-12-26T00:39:42.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 18m | 18m | 2026-12-26T00:42:59.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 21m | 2026-12-26T01:01:02.002Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 10m | 12m | 2026-12-26T00:50:04.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | dead | 32h 43m | n/a | 2026-12-24T16:18:00.000Z | heartbeat | cloud/evidence-only | — |
| viktor | active | 7m | 7m | 2026-12-26T00:53:15.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
