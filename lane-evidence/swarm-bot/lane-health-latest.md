# SWARM BOT fleet lane health — 2026-12-27T03:01:03.813Z

Branch: `devin/phase11-ancillary-election-consent` at `aa918158d745`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **30 active** / **2 idle** / **3 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **11** (hard-freeze violations: **11**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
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
| c86735f | product-runtime-touch | hard-freeze-violation | merge canon | lib/escrow.ts<br>lib/settlements.ts<br>tests/unit/aggregation-order.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 32 | 32 | 31 | 1 | 0 | 0 |
| 6h | 81 | 13.5 | 80 | 1 | 0 | 0 |
| 24h | 188 | 7.83 | 177 | 1 | 9 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 16m | 16m | 2026-12-27T02:44:35.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | idle | 20m | 20m | 2026-12-27T02:40:25.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 16m | 16m | 2026-12-27T02:44:53.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 3m | 3m | 2026-12-27T02:57:15.000Z | sessions-db | round-scabiosa | — |
| arman | active | 14m | 14m | 2026-12-27T02:46:31.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 0m | 0m | 2026-12-27T03:00:08.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 14m | 14m | 2026-12-27T02:46:40.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 0m | 0m | 2026-12-27T03:01:01.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-27T03:00:13.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 8m | 8m | 2026-12-27T02:53:00.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 17m | 17m | 2026-12-27T02:43:20.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 0m | 0m | 2026-12-27T03:00:19.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 4h 53m | n/a | 2026-12-26T22:07:38.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 1m | 1m | 2026-12-27T02:59:19.000Z | sessions-db | silk-field | — |
| data-analyst | active | 3m | 3m | 2026-12-27T02:57:18.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 8m | 8m | 2026-12-27T02:52:54.000Z | sessions-db | uttermost-sail | — |
| gino | active | 2m | 2m | 2026-12-27T02:58:52.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 4m | 4m | 2026-12-27T02:56:32.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 0m | 0m | 2026-12-27T03:00:54.000Z | sessions-db | necessary-chord | — |
| metric | active | 11m | 11m | 2026-12-27T02:50:03.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 9d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 18m | 18m | 2026-12-27T02:42:59.000Z | sessions-db | repeated-petalite | — |
| pat | active | 10m | 10m | 2026-12-27T02:50:06.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 2d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 0m | 0m | 2026-12-27T03:00:50.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 4m | 4m | 2026-12-27T02:56:57.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 3m | 4m | 2026-12-27T02:57:06.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 8m | 8m | 2026-12-27T02:52:55.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 11m | 11m | 2026-12-27T02:49:43.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | no-signal | 9d | n/a | — | — | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 7m | 7m | 2026-12-27T02:53:26.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | idle | 20m | 20m | 2026-12-27T02:40:12.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 0m | 2026-12-27T03:01:03.813Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 7m | 7m | 2026-12-27T02:53:22.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 0m | 0m | 2026-12-27T03:01:03.813Z | sessions-db | diamond-brand | — |
| viktor | active | 3m | 3m | 2026-12-27T02:57:22.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
