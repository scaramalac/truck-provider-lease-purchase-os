# SWARM BOT fleet lane health — 2026-12-27T04:21:01.956Z

Branch: `devin/phase11-ancillary-election-consent` at `eec930594a0c`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **32 active** / **1 idle** / **3 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **12** (hard-freeze violations: **12**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| f58a373 | validation-surface-touch | hard-freeze-violation | F02 gen-2 scaffold coupling repair — canon-red atomic-coupling restoration | tests/helpers/v5-golden-executor.ts |
| dfefd94 | validation-surface-touch | hard-freeze-violation | lane-evidence(angel): F02 regeneration — provenance correct-by-construction outside artifact boundary, generation-2 floor semantics, canon-tip engine execution witness exact-match all three edges | tests/fixtures/v5/08_Reference_Test_Fixtures.json |
| 306e18f | validation-surface-touch | hard-freeze-violation | merge canon | tests/unit/lifecycle.test.ts<br>tests/unit/settlement-escrow.test.ts |
| 2fd28dc | product-runtime-touch | hard-freeze-violation | Merge pull request #191 from scaramalac/software-factory/floor-semantics-doc-closure | lib/settlements.ts |
| b120df6 | product-runtime-touch | hard-freeze-violation | merge canon | lib/settlements.ts<br>tests/unit/percent-of-cents-sign-space.test.ts |
| dd62a0c | non-product-other | hard-freeze-violation | merge canon | docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv |
| e9f9216 | product-runtime-touch | hard-freeze-violation | merge canon | lib/settlements.ts<br>tests/unit/settlement-proration.test.ts |
| fdba439 | product-runtime-touch | hard-freeze-violation | merge canon | app/(authenticated)/intelligence/compliance/page.tsx<br>app/(authenticated)/intelligence/dispatch/page.tsx<br>app/(authenticated)/intelligence/fuel/page.tsx<br>app/(authenticated)/intelligence/maintenance/page.tsx<br>app/(authenticated)/intelligence/page.tsx<br>app/(authenticated)/intelligence/profitability/page.tsx<br>app/(authenticated)/intelligence/reconciliation/page.tsx<br>app/(authenticated)/intelligence/safety/page.tsx<br>app/(authenticated)/layout.tsx<br>lib/automation/catalog/recipes/batch-001.ts<br>lib/intelligence/dispatch/read-model.ts<br>lib/intelligence/surfacing/classification-tone.ts<br>lib/intelligence/synthetic/fixtures.ts<br>lib/settlements.ts<br>tests/unit/automation-catalog-batch001.test.ts<br>tests/unit/dispatch-intelligence.test.ts<br>tests/unit/intelligence-surfacing.test.ts<br>tests/unit/settlement-proration.test.ts<br>docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv<br>components/intelligence/surface.tsx |
| c6cbe2a | product-runtime-touch | hard-freeze-violation | merge canon | lib/intelligence/compliance/read-model.ts<br>lib/intelligence/fuel/read-model.ts<br>tests/unit/compliance-intelligence.test.ts<br>tests/unit/fuel-optimization-read-model.test.ts |
| 0f24aae | product-runtime-touch | hard-freeze-violation | merge canon | lib/automation/evidence-binding/binder.ts<br>lib/intelligence/maintenance/read-model.ts<br>lib/intelligence/reconciliation/cross-plane.ts<br>tests/unit/cross-plane-reconciliation.test.ts<br>tests/unit/evidence-binding.test.ts<br>tests/unit/maintenance-intelligence.test.ts |
| 98bcae2 | product-runtime-touch | hard-freeze-violation | merge canon | lib/intelligence/safety/read-model.ts<br>lib/settlements.ts<br>tests/unit/percent-of-cents-sign-space.test.ts<br>tests/unit/safety-intelligence.test.ts |
| 42d152a | product-runtime-touch | hard-freeze-violation | merge canon | lib/automation/catalog/action-classes.ts<br>lib/automation/catalog/recipe-schema.ts<br>lib/intelligence/profitability/projection.ts<br>tests/unit/automation-catalog-schema.test.ts<br>tests/unit/profitability-intelligence.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 32 | 32 | 30 | 2 | 0 | 0 |
| 6h | 102 | 17 | 99 | 3 | 0 | 0 |
| 24h | 217 | 9.04 | 205 | 3 | 8 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 2m | 18m | 2026-12-27T04:18:56.000Z | evidence-commit | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 12m | 12m | 2026-12-27T04:08:29.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 2m | 11m | 2026-12-27T04:18:56.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 2m | 6m | 2026-12-27T04:18:56.000Z | evidence-commit | round-scabiosa | — |
| arman | active | 2m | 20m | 2026-12-27T04:18:56.000Z | evidence-commit | lovely-fruitadens | — |
| arsen | active (expected-idle) | 1m | 1m | 2026-12-27T04:19:15.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-27T04:20:46.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 1m | 1m | 2026-12-27T04:19:29.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 2m | 5m | 2026-12-27T04:18:56.000Z | evidence-commit | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 12m | 12m | 2026-12-27T04:08:15.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 2m | 24m | 2026-12-27T04:18:56.000Z | evidence-commit | adjoining-fanatic | — |
| compliance | active | 2m | 9m | 2026-12-27T04:18:56.000Z | evidence-commit | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 6h 13m | n/a | 2026-12-26T22:07:38.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 2m | 16m | 2026-12-27T04:18:56.000Z | evidence-commit | silk-field | — |
| data-analyst | active | 2m | 22m | 2026-12-27T04:18:56.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 16m | 16m | 2026-12-27T04:04:13.000Z | sessions-db | uttermost-sail | — |
| gino | active | 0m | 0m | 2026-12-27T04:20:43.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 16m | 16m | 2026-12-27T04:04:35.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 0m | 0m | 2026-12-27T04:20:49.000Z | sessions-db | necessary-chord | — |
| metric | active | 2m | 16m | 2026-12-27T04:18:56.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 9d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | idle | 24m | 24m | 2026-12-27T03:56:43.000Z | sessions-db | repeated-petalite | — |
| pat | active | 2m | 15m | 2026-12-27T04:18:56.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 3d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 2m | 3m | 2026-12-27T04:18:56.000Z | evidence-commit | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 8m | 8m | 2026-12-27T04:12:36.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 0m | 0m | 2026-12-27T04:20:23.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 12m | 12m | 2026-12-27T04:08:14.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 15m | 15m | 2026-12-27T04:05:42.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 0m | n/a | 2026-12-27T04:20:44.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 12m | 12m | 2026-12-27T04:08:39.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 2m | 2m | 2026-12-27T04:18:47.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 5m | 2026-12-27T04:21:01.956Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 2m | 9m | 2026-12-27T04:18:56.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 2m | 24m | 2026-12-27T04:18:56.000Z | evidence-commit | diamond-brand | — |
| viktor | active | 2m | 8m | 2026-12-27T04:18:56.000Z | evidence-commit | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
