# SWARM BOT fleet lane health — 2026-12-26T00:41:02.869Z

Branch: `devin/phase11-ancillary-election-consent` at `dcfa9e108e17`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (30 fleet sessions).
Lane states: **24 active** / **7 idle** / **4 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **15** (hard-freeze violations: **13**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 3a3da29 | validation-surface-touch | hard-freeze-violation | Merge pull request #172 — ENOBUFS genus repair + git-output-scale utilization witness | .github/workflows/ci.yml<br>scripts/evidence-artifact-size-scan.ts<br>scripts/git-output-scale-witness.ts<br>scripts/host-absolute-path-scan.ts<br>scripts/release-candidate-audit.ts<br>scripts/secret-scan.ts |
| e32c1c2 | product-runtime-touch | hard-freeze-violation | Merge pull request #171 — ingestion reconciliation: independent control-total recomputation + divergence detection (round-5) | lib/integrations/reconciliation/control-totals.ts<br>tests/unit/ingestion-reconciliation.test.ts |
| f970d5f | product-runtime-touch | hard-freeze-violation | Merge pull request #167 — TMS adapter contract: provenance-by-type ingestion envelopes (round-5) | lib/integrations/tms/adapter.ts<br>lib/integrations/tms/synthetic-fixture.ts<br>tests/unit/tms-adapter.test.ts |
| ddaae19 | product-runtime-touch | hard-freeze-violation | Merge pull request #168 — ingestion receipt ledger: control-total refusal, idempotent re-import, append-only receipts (round-5) | db/migrations/0260_integration_ingestion_receipt_ledger.sql<br>lib/integrations/ingestion-ledger.ts<br>tests/unit/contractor-signing-isolation.test.ts<br>tests/unit/ingestion-ledger.test.ts |
| 4eb4998 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | lib/integrations/eld/adapter.ts<br>lib/integrations/eld/staleness.ts<br>tests/unit/eld-adapter.test.ts |
| db92232 | validation-surface-touch | unratified-validation-touch | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/infra-validate.yml |
| f3f0b27 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/deploy.yml<br>tests/unit/document-storage-lifecycle.test.ts<br>tests/unit/storage-retention-wiring.test.ts |
| c5853f1 | validation-surface-touch | unratified-validation-touch | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/infra-validate.yml |
| a106d91 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/deploy.yml<br>tests/unit/deploy-act-ordering.test.ts |
| cdb5722 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/ci.yml<br>lib/generated/migration-currency-manifest.ts<br>lib/migration-currency.ts<br>scripts/embed-migration-currency.ts<br>scripts/migration-currency-check.ts<br>tests/unit/migration-currency.test.ts |
| 89bcc6c | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | lib/staging-access.ts<br>scripts/attest-request-server-environment.ts<br>tests/unit/staging-access-control.test.ts |
| 5324023 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | lib/audit.ts<br>lib/auth/token-issuance.ts<br>lib/observability.ts<br>lib/storage.ts<br>scripts/migrate.ts<br>tests/unit/observability.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 45 | 45 | 44 | 1 | 0 | 0 |
| 6h | 178 | 29.67 | 172 | 1 | 4 | 1 |
| 24h | 236 | 9.83 | 219 | 5 | 10 | 2 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 1m | 1m | 2026-12-26T00:39:12.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 4m | 4m | 2026-12-26T00:36:34.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 0m | 0m | 2026-12-26T00:40:33.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | idle | 28m | 28m | 2026-12-26T00:12:54.000Z | sessions-db | round-scabiosa | — |
| arman | active | 1m | 1m | 2026-12-26T00:39:22.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 8m | 8m | 2026-12-26T00:32:23.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | idle | 23m | 23m | 2026-12-26T00:17:25.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 14m | 14m | 2026-12-26T00:26:57.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 18m | 18m | 2026-12-26T00:23:00.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | idle | 23m | 23m | 2026-12-26T00:17:28.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 1m | 1m | 2026-12-26T00:39:15.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 7m | 7m | 2026-12-26T00:33:30.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | idle | 21m | n/a | 2026-12-26T00:19:40.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | idle | 22m | 22m | 2026-12-26T00:18:41.000Z | sessions-db | silk-field | — |
| data-analyst | active | 2m | 2m | 2026-12-26T00:38:04.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 1m | 1m | 2026-12-26T00:39:19.000Z | sessions-db | uttermost-sail | — |
| gino | active | 17m | 17m | 2026-12-26T00:23:17.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | idle | 23m | 23m | 2026-12-26T00:17:21.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| metric | active | 8m | 8m | 2026-12-26T00:32:56.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 19h 12m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 3m | 3m | 2026-12-26T00:37:40.000Z | sessions-db | repeated-petalite | — |
| pat | active | 10m | 10m | 2026-12-26T00:30:38.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 19h 12m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 8m | 8m | 2026-12-26T00:32:29.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 11m | 11m | 2026-12-26T00:29:05.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 1m | 1m | 2026-12-26T00:40:00.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 2m | 2m | 2026-12-26T00:38:46.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 0m | 0m | 2026-12-26T00:41:02.869Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | dead | 19h 12m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 1m | 1m | 2026-12-26T00:39:42.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 0m | 0m | 2026-12-26T00:40:45.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 1m | 2026-12-26T00:41:02.869Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | idle | 27m | 27m | 2026-12-26T00:13:05.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | dead | 32h 23m | n/a | 2026-12-24T16:18:00.000Z | heartbeat | cloud/evidence-only | — |
| viktor | active | 12m | 12m | 2026-12-26T00:28:54.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
