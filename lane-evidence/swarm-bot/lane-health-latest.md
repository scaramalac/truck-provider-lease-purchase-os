# SWARM BOT fleet lane health — 2026-12-17T07:53:11.157Z

Branch: `devin/phase11-ancillary-election-consent` at `6b9cb7f29c0d`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (25 fleet sessions).
Lane states: **23 active** / **5 idle** / **0 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- Unratified product/validation touches: **5**; adjudicated procedural/conditional exceptions still requiring attention: **1**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| ee7e8cb | validation-surface-touch | unratified-validation-touch | fix(validation-witness): de-hardcode host user-profile path — repair scan:host-paths gate failure | scripts/validation-witness.mjs |
| 71f7469 | product-runtime-touch | unratified-product-touch | release-tester: repair pluto IVC-R5..R8 — write-time containment, TOCTOU-free input copies, mkdtemp staging, debris quarantine | lib/integrated-validation-collector.ts<br>scripts/integrated-validation-collect.ts<br>tests/unit/integrated-validation-collector.test.ts |
| 177121a | product-runtime-touch | unratified-product-touch | test(performance): pin trailing-window synthesis contract — METRIC-EDGE-1 adjudication 1c148df | lib/performance/calculation-service.ts<br>tests/unit/performance-trailing-window-contract.test.ts |
| f6ac479 | product-runtime-touch | unratified-product-touch | merge remote integration before pr-shepherd publish | lib/integrated-validation-collector.ts<br>scripts/integrated-validation-collect.ts<br>tests/unit/integrated-validation-collector.test.ts |
| 6ac16f7 | product-runtime-touch | unratified-product-touch | release-tester: repair pluto collector residuals IVC-R1..R4 — containment, authority/matrix binding, shallow refusal, output boundary | lib/integrated-validation-collector.ts<br>lib/integrated-validation-gate.ts<br>scripts/integrated-validation-collect.ts<br>scripts/validate-integrated-validation-pack.ts<br>tests/unit/integrated-validation-collector.test.ts<br>tests/unit/integrated-validation-gate.test.ts |
| 2d3f950 | validation-surface-touch | procedural-violation-repair-forward | lane-evidence(metric): validation-witness machinery — interference-exclusion attestations per pluto doctrine | scripts/validation-witness.mjs |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 35 | 35 | 30 | 1 | 2 | 2 |
| 6h | 290 | 48.33 | 251 | 23 | 13 | 3 |
| 24h | 906 | 37.75 | 763 | 81 | 46 | 16 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 0m | 0m | 2026-12-17T07:53:08.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 0m | 0m | 2026-12-17T07:53:11.157Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 0m | 0m | 2026-12-17T07:53:11.157Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| arsen | active (expected-idle) | 0m | 0m | 2026-12-17T07:53:11.157Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-17T07:52:59.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 0m | 0m | 2026-12-17T07:53:02.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-17T07:53:11.157Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 17m | 17m | 2026-12-17T07:35:26.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| compliance | idle | 26m | 26m | 2026-12-17T07:27:04.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | idle | 24m | n/a | 2026-12-17T07:28:20.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| data-analyst | active | 0m | 0m | 2026-12-17T07:53:04.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 0m | 0m | 2026-12-17T07:53:11.000Z | sessions-db | uttermost-sail | — |
| gino | active | 1m | 1m | 2026-12-17T07:52:06.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 0m | 0m | 2026-12-17T07:53:11.157Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| metric | active | 13m | 13m | 2026-12-17T07:39:45.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | active | 2m | n/a | 2026-12-17T07:50:18.000Z | evidence-commit | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 17m | 17m | 2026-12-17T07:35:23.000Z | sessions-db | repeated-petalite | — |
| pat | idle | 25m | 25m | 2026-12-17T07:27:44.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | active | 3m | n/a | 2026-12-17T07:49:57.000Z | evidence-commit | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | idle | 24m | 24m | 2026-12-17T07:28:18.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 1m | 1m | 2026-12-17T07:51:14.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 1m | 1m | 2026-12-17T07:51:50.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | idle | 21m | 21m | 2026-12-17T07:31:37.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 0m | 0m | 2026-12-17T07:53:11.157Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | no-signal | 1h 18m | n/a | — | — | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 18m | 18m | 2026-12-17T07:34:13.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| swarm-bot | active | 0m | 0m | 2026-12-17T07:53:11.157Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 0m | 0m | 2026-12-17T07:52:29.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| viktor | active | 19m | 19m | 2026-12-17T07:33:38.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
