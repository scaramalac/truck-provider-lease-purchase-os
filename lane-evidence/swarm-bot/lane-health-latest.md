# SWARM BOT fleet lane health — 2026-12-17T18:42:11.862Z

Branch: `devin/phase11-ancillary-election-consent` at `195f3144c95e`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (30 fleet sessions).
Lane states: **33 active** / **0 idle** / **0 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **batch-queue-active** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **0** (hard-freeze violations: **0**); batch-adjudicated items pending batch action/review: **8**; adjudicated procedural/conditional exceptions still requiring attention: **3**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 6c00fa1 | validation-surface-touch | batch-adjudicated-keep | fix(gate-c): dedupe concurrent scan-371 registration — remove duplicate performance-trailing-window users-insert entry (covered by arsen scan-373) | scripts/gate-c-evidence-registry.ts |
| 59150cb | validation-surface-touch | batch-adjudicated-split-artifact-restore | disbursement-site catch-binding deterministic evidence + Gate-C zero-count closure | docs/evidence/gate-c-final-zero-count-scan.json<br>scripts/gate-c-evidence-registry.ts<br>tests/unit/escrow-posting-batch-source-unique-binding.test.ts |
| de97367 | product-runtime-touch | batch-adjudicated-keep | release-tester: first real probe executors — provenance, surface separation, harness input presence | lib/integrated-validation-executors.ts<br>scripts/integrated-validation-collect.ts<br>tests/unit/integrated-validation-executors.test.ts |
| 6a0de20 | validation-surface-touch | batch-adjudicated-repair-forward | fix(validation-witness): remove hardcoded PGPASSWORD fallback — viktor PARTIAL-FAIL residual, CTO 5d3fcd79 | scripts/validation-witness.mjs |
| ee7e8cb | validation-surface-touch | batch-adjudicated-repair-forward | fix(validation-witness): de-hardcode host user-profile path — repair scan:host-paths gate failure | scripts/validation-witness.mjs |
| 71f7469 | product-runtime-touch | batch-adjudicated-repair-forward | release-tester: repair pluto IVC-R5..R8 — write-time containment, TOCTOU-free input copies, mkdtemp staging, debris quarantine | lib/integrated-validation-collector.ts<br>scripts/integrated-validation-collect.ts<br>tests/unit/integrated-validation-collector.test.ts |
| 177121a | product-runtime-touch | batch-adjudicated-keep | test(performance): pin trailing-window synthesis contract — METRIC-EDGE-1 adjudication 1c148df | lib/performance/calculation-service.ts<br>tests/unit/performance-trailing-window-contract.test.ts |
| 6ac16f7 | product-runtime-touch | batch-adjudicated-repair-forward | release-tester: repair pluto collector residuals IVC-R1..R4 — containment, authority/matrix binding, shallow refusal, output boundary | lib/integrated-validation-collector.ts<br>lib/integrated-validation-gate.ts<br>scripts/integrated-validation-collect.ts<br>scripts/validate-integrated-validation-pack.ts<br>tests/unit/integrated-validation-collector.test.ts<br>tests/unit/integrated-validation-gate.test.ts |
| 04f06c3 | validation-surface-touch | procedural-violation-repair-forward | fix(gate-c): reanchor scan-304/305 (+10 line drift) + register scan-371 performance-trailing-window users fixture insert — rescan 0 violations | scripts/gate-c-evidence-registry.ts |
| 2d3f950 | validation-surface-touch | procedural-violation-repair-forward | lane-evidence(metric): validation-witness machinery — interference-exclusion attestations per pluto doctrine | scripts/validation-witness.mjs |
| f6ac479 | product-runtime-touch | conditional-ratified-procedure-violation | merge remote integration before pr-shepherd publish | lib/integrated-validation-collector.ts<br>scripts/integrated-validation-collect.ts<br>tests/unit/integrated-validation-collector.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 16 | 16 | 14 | 0 | 0 | 2 |
| 6h | 210 | 35 | 203 | 0 | 0 | 7 |
| 24h | 858 | 35.75 | 800 | 29 | 15 | 14 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 1m | 1m | 2026-12-17T18:40:48.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 2m | 8m | 2026-12-17T18:39:27.000Z | evidence-commit | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 0m | 0m | 2026-12-17T18:42:10.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 0m | 0m | 2026-12-17T18:42:11.000Z | sessions-db | round-scabiosa | — |
| arman | active | 0m | 0m | 2026-12-17T18:41:55.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 2m | 5m | 2026-12-17T18:39:27.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 2m | 3m | 2026-12-17T18:39:27.000Z | evidence-commit | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 2m | 17m | 2026-12-17T18:39:27.000Z | evidence-commit | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-17T18:42:11.862Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 0m | 0m | 2026-12-17T18:41:20.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 0m | 0m | 2026-12-17T18:42:11.862Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 0m | 0m | 2026-12-17T18:42:01.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 2m | n/a | 2026-12-17T18:39:27.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 0m | 0m | 2026-12-17T18:41:39.000Z | sessions-db | silk-field | — |
| data-analyst | active | 0m | 0m | 2026-12-17T18:42:00.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 2m | 23m | 2026-12-17T18:39:27.000Z | evidence-commit | uttermost-sail | — |
| gino | active | 2m | 7m | 2026-12-17T18:39:27.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 0m | 0m | 2026-12-17T18:42:06.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| metric | active | 2m | 14m | 2026-12-17T18:39:27.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | active | 0m | n/a | 2026-12-17T18:42:11.862Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 19m | 19m | 2026-12-17T18:22:31.000Z | sessions-db | repeated-petalite | — |
| pat | active | 2m | 17m | 2026-12-17T18:39:27.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | active | 0m | n/a | 2026-12-17T18:42:11.862Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 0m | 0m | 2026-12-17T18:42:01.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2026-12-17T18:42:11.862Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 0m | 0m | 2026-12-17T18:41:55.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 2m | 19m | 2026-12-17T18:39:27.000Z | evidence-commit | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 13m | 13m | 2026-12-17T18:28:36.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | no-signal | 12h 7m | n/a | — | — | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 0m | 0m | 2026-12-17T18:41:18.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 1m | 1m | 2026-12-17T18:40:36.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 25m | 2026-12-17T18:42:11.862Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 0m | 0m | 2026-12-17T18:42:09.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| viktor | active | 0m | 0m | 2026-12-17T18:42:11.862Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
