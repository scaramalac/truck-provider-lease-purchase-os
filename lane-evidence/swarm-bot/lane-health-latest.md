# SWARM BOT fleet lane health — 2026-12-27T05:26:02.086Z

Branch: `devin/phase11-ancillary-election-consent` at `b5f4f1cf9adf`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **34 active** / **0 idle** / **2 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **9** (hard-freeze violations: **9**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| ce14f64 | validation-surface-touch | hard-freeze-violation | merge canon | tests/fixtures/v5/08_Reference_Test_Fixtures.json<br>tests/helpers/v5-golden-executor.ts |
| 306e18f | validation-surface-touch | hard-freeze-violation | merge canon | tests/unit/lifecycle.test.ts<br>tests/unit/settlement-escrow.test.ts |
| 2fd28dc | product-runtime-touch | hard-freeze-violation | Merge pull request #191 from scaramalac/software-factory/floor-semantics-doc-closure | lib/settlements.ts |
| b120df6 | product-runtime-touch | hard-freeze-violation | merge canon | lib/settlements.ts<br>tests/unit/percent-of-cents-sign-space.test.ts |
| dd62a0c | non-product-other | hard-freeze-violation | merge canon | docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv |
| e9f9216 | product-runtime-touch | hard-freeze-violation | merge canon | lib/settlements.ts<br>tests/unit/settlement-proration.test.ts |
| fdba439 | product-runtime-touch | hard-freeze-violation | merge canon | app/(authenticated)/intelligence/compliance/page.tsx<br>app/(authenticated)/intelligence/dispatch/page.tsx<br>app/(authenticated)/intelligence/fuel/page.tsx<br>app/(authenticated)/intelligence/maintenance/page.tsx<br>app/(authenticated)/intelligence/page.tsx<br>app/(authenticated)/intelligence/profitability/page.tsx<br>app/(authenticated)/intelligence/reconciliation/page.tsx<br>app/(authenticated)/intelligence/safety/page.tsx<br>app/(authenticated)/layout.tsx<br>lib/automation/catalog/recipes/batch-001.ts<br>lib/intelligence/dispatch/read-model.ts<br>lib/intelligence/surfacing/classification-tone.ts<br>lib/intelligence/synthetic/fixtures.ts<br>lib/settlements.ts<br>tests/unit/automation-catalog-batch001.test.ts<br>tests/unit/dispatch-intelligence.test.ts<br>tests/unit/intelligence-surfacing.test.ts<br>tests/unit/settlement-proration.test.ts<br>docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv<br>components/intelligence/surface.tsx |
| c6cbe2a | product-runtime-touch | hard-freeze-violation | merge canon | lib/intelligence/compliance/read-model.ts<br>lib/intelligence/fuel/read-model.ts<br>tests/unit/compliance-intelligence.test.ts<br>tests/unit/fuel-optimization-read-model.test.ts |
| 0f24aae | product-runtime-touch | hard-freeze-violation | merge canon | lib/automation/evidence-binding/binder.ts<br>lib/intelligence/maintenance/read-model.ts<br>lib/intelligence/reconciliation/cross-plane.ts<br>tests/unit/cross-plane-reconciliation.test.ts<br>tests/unit/evidence-binding.test.ts<br>tests/unit/maintenance-intelligence.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 4 | 4 | 3 | 1 | 0 | 0 |
| 6h | 28 | 4.67 | 26 | 2 | 0 | 0 |
| 24h | 152 | 6.33 | 143 | 2 | 6 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 1m | 1m | 2026-12-27T05:24:09.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 0m | 0m | 2026-12-27T05:25:55.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 2m | 2m | 2026-12-27T05:23:44.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 2m | 7m | 2026-12-27T05:23:36.000Z | evidence-commit | round-scabiosa | — |
| arman | active | 2m | 11m | 2026-12-27T05:23:36.000Z | evidence-commit | lovely-fruitadens | — |
| arsen | active (expected-idle) | 2m | 18m | 2026-12-27T05:23:36.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 2m | 20m | 2026-12-27T05:23:36.000Z | evidence-commit | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 2m | 10m | 2026-12-27T05:23:36.000Z | evidence-commit | young-peace | Merge-train regression watch |
| ci-doctor | active | 2m | 20m | 2026-12-27T05:23:36.000Z | evidence-commit | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 3m | 3m | 2026-12-27T05:22:16.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 2m | 14m | 2026-12-27T05:23:36.000Z | evidence-commit | adjoining-fanatic | — |
| compliance | active | 2m | 17m | 2026-12-27T05:23:36.000Z | evidence-commit | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 2m | n/a | 2026-12-27T05:23:36.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 2m | 6m | 2026-12-27T05:23:36.000Z | evidence-commit | silk-field | — |
| data-analyst | active | 2m | 13m | 2026-12-27T05:23:36.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 7m | 7m | 2026-12-27T05:18:42.000Z | sessions-db | uttermost-sail | — |
| gino | active | 2m | 7m | 2026-12-27T05:23:36.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 0m | 0m | 2026-12-27T05:25:43.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 0m | 0m | 2026-12-27T05:25:57.000Z | sessions-db | necessary-chord | — |
| metric | active | 2m | 7m | 2026-12-27T05:23:36.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 9d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 15m | 15m | 2026-12-27T05:10:47.000Z | sessions-db | repeated-petalite | — |
| pat | active | 2m | 6m | 2026-12-27T05:23:36.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 3d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 2m | 20m | 2026-12-27T05:23:36.000Z | evidence-commit | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 2m | 9m | 2026-12-27T05:23:36.000Z | evidence-commit | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 2m | 14m | 2026-12-27T05:23:36.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 1m | 1m | 2026-12-27T05:24:21.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 7m | 7m | 2026-12-27T05:18:52.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 2m | n/a | 2026-12-27T05:23:36.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 3m | 3m | 2026-12-27T05:22:15.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 18m | 18m | 2026-12-27T05:07:36.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 22m | 2026-12-27T05:26:02.086Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 0m | 0m | 2026-12-27T05:25:59.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 2m | 13m | 2026-12-27T05:23:36.000Z | evidence-commit | diamond-brand | — |
| viktor | active | 0m | 0m | 2026-12-27T05:25:41.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
