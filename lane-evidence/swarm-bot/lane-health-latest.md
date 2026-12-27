# SWARM BOT fleet lane health — 2026-12-27T09:46:01.749Z

Branch: `devin/phase11-ancillary-election-consent` at `80de3c2fd1f1`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **33 active** / **1 idle** / **2 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **10** (hard-freeze violations: **10**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 58e06db | product-runtime-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into ci-doctor/work | db/migrations/0262_freight_transactions_org_statement_index.sql<br>db/migrations/0263_reports_export_scoped_provisioning.sql<br>scripts/seed.ts |
| ebd63b2 | validation-surface-touch | hard-freeze-violation | ci-doctor: anomaly-register health scan — CI-layer fail-loud pin (scan errors / oversize / corrupt register fail validate), positive-control self-verifying, mutation-verified 5/5 | .github/workflows/evidence-scan.yml<br>scripts/anomaly-register-health-scan.ts<br>tests/unit/anomaly-register-health-scan.test.ts |
| 4f3a579 | product-runtime-touch | hard-freeze-violation | merge canon | db/migrations/0261_step_up_ceremony_role_axis_repair.sql<br>lib/contractor-earnings.ts<br>scripts/gate-c-evidence-registry.ts<br>tests/unit/contractor-earnings.test.ts<br>tests/unit/step-up-ceremony-genuine-execution.test.ts |
| ce14f64 | validation-surface-touch | hard-freeze-violation | merge canon | tests/fixtures/v5/08_Reference_Test_Fixtures.json<br>tests/helpers/v5-golden-executor.ts |
| 306e18f | validation-surface-touch | hard-freeze-violation | merge canon | tests/unit/lifecycle.test.ts<br>tests/unit/settlement-escrow.test.ts |
| 2fd28dc | product-runtime-touch | hard-freeze-violation | Merge pull request #191 from scaramalac/software-factory/floor-semantics-doc-closure | lib/settlements.ts |
| b120df6 | product-runtime-touch | hard-freeze-violation | merge canon | lib/settlements.ts<br>tests/unit/percent-of-cents-sign-space.test.ts |
| dd62a0c | non-product-other | hard-freeze-violation | merge canon | docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv |
| e9f9216 | product-runtime-touch | hard-freeze-violation | merge canon | lib/settlements.ts<br>tests/unit/settlement-proration.test.ts |
| fdba439 | product-runtime-touch | hard-freeze-violation | merge canon | app/(authenticated)/intelligence/compliance/page.tsx<br>app/(authenticated)/intelligence/dispatch/page.tsx<br>app/(authenticated)/intelligence/fuel/page.tsx<br>app/(authenticated)/intelligence/maintenance/page.tsx<br>app/(authenticated)/intelligence/page.tsx<br>app/(authenticated)/intelligence/profitability/page.tsx<br>app/(authenticated)/intelligence/reconciliation/page.tsx<br>app/(authenticated)/intelligence/safety/page.tsx<br>app/(authenticated)/layout.tsx<br>lib/automation/catalog/recipes/batch-001.ts<br>lib/intelligence/dispatch/read-model.ts<br>lib/intelligence/surfacing/classification-tone.ts<br>lib/intelligence/synthetic/fixtures.ts<br>lib/settlements.ts<br>tests/unit/automation-catalog-batch001.test.ts<br>tests/unit/dispatch-intelligence.test.ts<br>tests/unit/intelligence-surfacing.test.ts<br>tests/unit/settlement-proration.test.ts<br>docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv<br>components/intelligence/surface.tsx |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 22 | 22 | 19 | 1 | 2 | 0 |
| 6h | 27 | 4.5 | 23 | 2 | 2 | 0 |
| 24h | 171 | 7.13 | 161 | 3 | 6 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 7m | 10m | 2026-12-27T09:38:58.000Z | evidence-commit | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | idle | 21m | 21m | 2026-12-27T09:24:22.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 7m | 8m | 2026-12-27T09:38:58.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 4m | 4m | 2026-12-27T09:41:30.000Z | sessions-db | round-scabiosa | — |
| arman | active | 13m | 18m | 2026-12-27T09:32:45.000Z | evidence-commit | lovely-fruitadens | — |
| arsen | active (expected-idle) | 13m | 21m | 2026-12-27T09:32:45.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 13m | 17m | 2026-12-27T09:32:45.000Z | evidence-commit | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 0m | 0m | 2026-12-27T09:45:56.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 7m | 11m | 2026-12-27T09:38:58.000Z | evidence-commit | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 12m | 12m | 2026-12-27T09:33:58.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 12m | 12m | 2026-12-27T09:33:40.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 6m | 6m | 2026-12-27T09:39:38.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 13m | n/a | 2026-12-27T09:32:45.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 7m | 7m | 2026-12-27T09:38:58.000Z | evidence-commit | silk-field | — |
| data-analyst | active | 13m | 14m | 2026-12-27T09:32:45.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 16m | 16m | 2026-12-27T09:29:56.000Z | sessions-db | uttermost-sail | — |
| gino | active | 7m | 11m | 2026-12-27T09:38:58.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 2m | 2m | 2026-12-27T09:43:53.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 0m | 0m | 2026-12-27T09:45:55.000Z | sessions-db | necessary-chord | — |
| metric | active | 13m | 19m | 2026-12-27T09:32:45.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 9d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 2m | 2m | 2026-12-27T09:43:15.000Z | sessions-db | repeated-petalite | — |
| pat | active | 7m | 7m | 2026-12-27T09:38:58.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 3d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 7m | 11m | 2026-12-27T09:38:58.000Z | evidence-commit | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 12m | 12m | 2026-12-27T09:33:50.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 1m | 1m | 2026-12-27T09:44:15.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 13m | 17m | 2026-12-27T09:32:45.000Z | evidence-commit | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 15m | 15m | 2026-12-27T09:30:40.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 1m | n/a | 2026-12-27T09:44:37.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 2m | 2m | 2026-12-27T09:44:01.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 8m | 8m | 2026-12-27T09:37:32.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 12m | 2026-12-27T09:46:01.749Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 13m | 16m | 2026-12-27T09:32:45.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 1m | 1m | 2026-12-27T09:44:22.000Z | sessions-db | diamond-brand | — |
| viktor | active | 7m | 8m | 2026-12-27T09:38:58.000Z | evidence-commit | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
