# SWARM BOT fleet lane health — 2027-01-02T08:28:46.750Z

Branch: `devin/phase11-ancillary-election-consent` at `caa7be45cc7f`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **32 active** / **0 idle** / **4 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **1** (hard-freeze violations: **1**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| ca012d5 | product-runtime-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into avatar/lane-work | db/migrations/0301_controlled_export_count_session_binding.sql<br>scripts/gate-c-evidence-registry.ts<br>scripts/gate-c-parameter-matrix.ts<br>tests/unit/controlled-export-rate-count.test.ts<br>tests/unit/export-count-session-binding.test.ts<br>tests/unit/export-refusal-legibility-db.test.ts<br>tests/unit/general-ledger-export.test.ts<br>tests/unit/secdef-controlled-export-rate-count.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 0 | 0 | 0 | 0 | 0 | 0 |
| 6h | 0 | 0 | 0 | 0 | 0 | 0 |
| 24h | 63 | 2.63 | 61 | 0 | 1 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 0m | 0m | 2027-01-02T08:28:35.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 1m | 1m | 2027-01-02T08:27:29.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 0m | 0m | 2027-01-02T08:28:46.750Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 1m | 1m | 2027-01-02T08:26:49.000Z | sessions-db | round-scabiosa | — |
| arman | active | 2m | 2m | 2027-01-02T08:26:10.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 0m | 0m | 2027-01-02T08:28:45.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 1m | 1m | 2027-01-02T08:27:26.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 1m | 1m | 2027-01-02T08:27:19.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 2m | 2m | 2027-01-02T08:26:31.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 0m | 0m | 2027-01-02T08:28:46.750Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 3m | 3m | 2027-01-02T08:25:09.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 0m | 0m | 2027-01-02T08:28:33.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 23h 22m | n/a | 2027-01-01T09:06:25.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 4m | 4m | 2027-01-02T08:23:53.000Z | sessions-db | silk-field | — |
| data-analyst | active | 1m | 1m | 2027-01-02T08:27:25.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 2m | 2m | 2027-01-02T08:26:36.000Z | sessions-db | uttermost-sail | — |
| gino | active | 0m | 0m | 2027-01-02T08:28:37.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 2m | 2m | 2027-01-02T08:26:08.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 1m | 1m | 2027-01-02T08:27:23.000Z | sessions-db | necessary-chord | — |
| metric | active | 0m | 0m | 2027-01-02T08:28:21.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 15d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 16d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 2m | 2m | 2027-01-02T08:26:21.000Z | sessions-db | repeated-petalite | — |
| pat | active | 0m | 0m | 2027-01-02T08:28:46.750Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 9d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 1m | 1m | 2027-01-02T08:27:17.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2027-01-02T08:28:46.750Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 1m | 1m | 2027-01-02T08:27:34.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 0m | 0m | 2027-01-02T08:28:15.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 3m | 3m | 2027-01-02T08:25:33.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | dead | 21h 41m | n/a | 2027-01-01T10:47:14.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 0m | 0m | 2027-01-02T08:28:08.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 0m | 0m | 2027-01-02T08:28:09.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 1m | 2027-01-02T08:28:46.750Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 1m | 1m | 2027-01-02T08:27:32.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 4m | 4m | 2027-01-02T08:24:42.000Z | sessions-db | diamond-brand | — |
| viktor | active | 0m | 0m | 2027-01-02T08:27:59.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
