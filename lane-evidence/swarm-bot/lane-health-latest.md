# SWARM BOT fleet lane health — 2026-12-17T07:47:44.647Z

Branch: `devin/phase11-ancillary-election-consent` at `a56ddbc67d3e`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (25 fleet sessions).
Lane states: **22 active** / **6 idle** / **0 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- Unratified product/validation touches: **6**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Subject | Product files |
|---|---|---|---|
| ee7e8cb | validation-surface-touch | fix(validation-witness): de-hardcode host user-profile path — repair scan:host-paths gate failure | scripts/validation-witness.mjs |
| 71f7469 | product-runtime-touch | release-tester: repair pluto IVC-R5..R8 — write-time containment, TOCTOU-free input copies, mkdtemp staging, debris quarantine | lib/integrated-validation-collector.ts<br>scripts/integrated-validation-collect.ts<br>tests/unit/integrated-validation-collector.test.ts |
| 177121a | product-runtime-touch | test(performance): pin trailing-window synthesis contract — METRIC-EDGE-1 adjudication 1c148df | lib/performance/calculation-service.ts<br>tests/unit/performance-trailing-window-contract.test.ts |
| 2d3f950 | validation-surface-touch | lane-evidence(metric): validation-witness machinery — interference-exclusion attestations per pluto doctrine | scripts/validation-witness.mjs |
| f6ac479 | product-runtime-touch | merge remote integration before pr-shepherd publish | lib/integrated-validation-collector.ts<br>scripts/integrated-validation-collect.ts<br>tests/unit/integrated-validation-collector.test.ts |
| 6ac16f7 | product-runtime-touch | release-tester: repair pluto collector residuals IVC-R1..R4 — containment, authority/matrix binding, shallow refusal, output boundary | lib/integrated-validation-collector.ts<br>lib/integrated-validation-gate.ts<br>scripts/integrated-validation-collect.ts<br>scripts/validate-integrated-validation-pack.ts<br>tests/unit/integrated-validation-collector.test.ts<br>tests/unit/integrated-validation-gate.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 38 | 38 | 34 | 1 | 2 | 1 |
| 6h | 287 | 47.83 | 249 | 23 | 13 | 2 |
| 24h | 904 | 37.67 | 761 | 82 | 46 | 15 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 0m | 0m | 2026-12-17T07:47:43.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 17m | 17m | 2026-12-17T07:30:20.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 0m | 0m | 2026-12-17T07:47:09.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| arsen | active (expected-idle) | 0m | 0m | 2026-12-17T07:47:38.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | idle | 23m | 23m | 2026-12-17T07:24:44.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | idle | 22m | 23m | 2026-12-17T07:25:24.000Z | evidence-commit | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-17T07:47:23.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 12m | 12m | 2026-12-17T07:35:26.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| compliance | idle | 20m | 20m | 2026-12-17T07:27:04.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 19m | n/a | 2026-12-17T07:28:20.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| data-analyst | active | 0m | 0m | 2026-12-17T07:47:37.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 0m | 0m | 2026-12-17T07:47:44.647Z | sessions-db | uttermost-sail | — |
| gino | idle | 22m | 22m | 2026-12-17T07:25:24.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 0m | 0m | 2026-12-17T07:46:45.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| metric | active | 7m | 7m | 2026-12-17T07:39:45.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | active | 6m | n/a | 2026-12-17T07:41:18.000Z | evidence-commit | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 12m | 12m | 2026-12-17T07:35:23.000Z | sessions-db | repeated-petalite | — |
| pat | idle | 20m | 20m | 2026-12-17T07:27:44.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | active | 1m | n/a | 2026-12-17T07:46:43.000Z | evidence-commit | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 19m | 19m | 2026-12-17T07:28:18.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2026-12-17T07:47:42.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 0m | 0m | 2026-12-17T07:47:25.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 16m | 16m | 2026-12-17T07:31:37.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | idle | 20m | 20m | 2026-12-17T07:26:45.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | no-signal | 1h 12m | n/a | — | — | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 13m | 13m | 2026-12-17T07:34:13.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| swarm-bot | active | 0m | 23m | 2026-12-17T07:47:44.647Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 0m | 0m | 2026-12-17T07:47:36.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| viktor | active | 14m | 14m | 2026-12-17T07:33:38.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
