# SWARM BOT fleet lane health — 2026-12-17T07:20:55.526Z

Branch: `devin/phase11-ancillary-election-consent` at `5bc3d1cf1aba`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (25 fleet sessions).
Lane states: **25 active** / **3 idle** / **0 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- Unratified product/validation touches: **4**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Subject | Product files |
|---|---|---|---|
| 177121a | product-runtime-touch | test(performance): pin trailing-window synthesis contract — METRIC-EDGE-1 adjudication 1c148df | lib/performance/calculation-service.ts<br>tests/unit/performance-trailing-window-contract.test.ts |
| 2d3f950 | validation-surface-touch | lane-evidence(metric): validation-witness machinery — interference-exclusion attestations per pluto doctrine | scripts/validation-witness.mjs |
| f6ac479 | product-runtime-touch | merge remote integration before pr-shepherd publish | lib/integrated-validation-collector.ts<br>scripts/integrated-validation-collect.ts<br>tests/unit/integrated-validation-collector.test.ts |
| 6ac16f7 | product-runtime-touch | release-tester: repair pluto collector residuals IVC-R1..R4 — containment, authority/matrix binding, shallow refusal, output boundary | lib/integrated-validation-collector.ts<br>lib/integrated-validation-gate.ts<br>scripts/integrated-validation-collect.ts<br>scripts/validate-integrated-validation-pack.ts<br>tests/unit/integrated-validation-collector.test.ts<br>tests/unit/integrated-validation-gate.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 37 | 37 | 34 | 1 | 2 | 0 |
| 6h | 281 | 46.83 | 246 | 22 | 12 | 1 |
| 24h | 931 | 38.79 | 768 | 87 | 62 | 14 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 0m | 0m | 2026-12-17T07:20:55.526Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | idle | 24m | 24m | 2026-12-17T06:56:11.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 0m | 0m | 2026-12-17T07:20:55.526Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| arsen | active (expected-idle) | 0m | 0m | 2026-12-17T07:20:55.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-17T07:20:55.526Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 0m | 0m | 2026-12-17T07:20:55.526Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-17T07:20:23.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 0m | 0m | 2026-12-17T07:20:55.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| compliance | active | 0m | 0m | 2026-12-17T07:20:55.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 14m | n/a | 2026-12-17T07:06:36.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| data-analyst | idle | 24m | 24m | 2026-12-17T06:56:17.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 0m | 0m | 2026-12-17T07:20:39.000Z | sessions-db | uttermost-sail | — |
| gino | active | 0m | 0m | 2026-12-17T07:20:53.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 0m | 0m | 2026-12-17T07:20:34.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| metric | active | 8m | 8m | 2026-12-17T07:12:55.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | active | 3m | n/a | 2026-12-17T07:17:25.000Z | evidence-commit | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 8m | 8m | 2026-12-17T07:12:52.000Z | sessions-db | repeated-petalite | — |
| pat | active | 0m | 0m | 2026-12-17T07:20:55.526Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | active | 2m | n/a | 2026-12-17T07:18:23.000Z | evidence-commit | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 0m | 0m | 2026-12-17T07:20:37.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2026-12-17T07:20:55.526Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | idle (expected-idle) | 21m | 21m | 2026-12-17T06:59:46.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 1m | 1m | 2026-12-17T07:19:50.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 0m | 0m | 2026-12-17T07:20:55.526Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | no-signal | 45m | n/a | — | — | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 0m | 0m | 2026-12-17T07:20:55.526Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| swarm-bot | active | 0m | 0m | 2026-12-17T07:20:55.526Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 0m | 0m | 2026-12-17T07:19:58.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| viktor | active | 13m | 13m | 2026-12-17T07:07:10.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
