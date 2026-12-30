# SWARM BOT fleet lane health — 2026-12-30T08:46:04.828Z

Branch: `devin/phase11-ancillary-election-consent` at `58069b1434dd`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **33 active** / **1 idle** / **2 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **19** (hard-freeze violations: **19**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| d03c206 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/evidence-artifact-size-scan.ts |
| 0eb8e53 | non-product-other | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | AGENTS.md |
| edb26f2 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | .github/workflows/evidence-scan.yml<br>scripts/evidence-artifact-size-scan.ts<br>scripts/lane-log-growth-scan.ts |
| 054b7fe | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/ci-workflow-red-witness.ts |
| fd0ec16 | non-product-other | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | AGENTS.md |
| 0e17f9a | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/daily-report.mjs |
| b729264 | validation-surface-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into compliance-canon-sync | scripts/anomaly-register-health-scan.ts<br>scripts/ci-concurrency-scan.ts |
| a579a87 | product-runtime-touch | hard-freeze-violation | repair: audit-darkness — throttled login attempts recorded without lockout re-anchoring (0288 + dual-direction atoms) | db/migrations/0288_auth_throttled_attempt_audit_visibility.sql<br>scripts/gate-c-evidence-registry.ts<br>tests/unit/auth-control-plane-foundation.test.ts |
| e1af076 | validation-surface-touch | hard-freeze-violation | ci-doctor: evidence-dependency-scan hermetic conversion (SH-2) + Windows entrypoint repair | scripts/evidence-dependency-scan.ts |
| 31b22de | validation-surface-touch | hard-freeze-violation | ci-doctor: uat-harness-scan hermetic conversion (SH-2), mutation-verified | scripts/uat-harness-scan.ts |
| 2fb4741 | validation-surface-touch | hard-freeze-violation | ci-doctor: secret-scan hermetic conversion (SH-2), mutation-verified | scripts/secret-scan.ts |
| 657e933 | validation-surface-touch | hard-freeze-violation | ci-doctor: evidence-artifact-size-scan hermetic conversion (SH-2) + violation surfacing evidence | scripts/evidence-artifact-size-scan.ts<br>scripts/git-tree-inputs.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 17 | 17 | 16 | 1 | 0 | 0 |
| 6h | 52 | 8.67 | 48 | 3 | 0 | 1 |
| 24h | 540 | 22.5 | 520 | 15 | 2 | 3 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 9m | 9m | 2026-12-30T08:36:34.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 2m | 6m | 2026-12-30T08:43:21.000Z | evidence-commit | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 1m | 1m | 2026-12-30T08:44:50.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 2m | 10m | 2026-12-30T08:43:21.000Z | evidence-commit | round-scabiosa | — |
| arman | active | 9m | 9m | 2026-12-30T08:36:46.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 1m | 3m | 2026-12-30T08:44:17.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 5m | 5m | 2026-12-30T08:40:58.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 0m | 0m | 2026-12-30T08:46:04.828Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-30T08:45:37.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 9m | 9m | 2026-12-30T08:36:25.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 2m | 10m | 2026-12-30T08:43:21.000Z | evidence-commit | adjoining-fanatic | — |
| compliance | active | 2m | 7m | 2026-12-30T08:43:21.000Z | evidence-commit | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | idle | 38m | n/a | 2026-12-30T08:07:30.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 1m | 2m | 2026-12-30T08:44:17.000Z | evidence-commit | silk-field | — |
| data-analyst | active | 1m | 2m | 2026-12-30T08:44:17.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 10m | 10m | 2026-12-30T08:35:22.000Z | sessions-db | uttermost-sail | — |
| gino | active | 1m | 1m | 2026-12-30T08:44:36.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 2m | 8m | 2026-12-30T08:43:21.000Z | evidence-commit | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 3m | 3m | 2026-12-30T08:42:28.000Z | sessions-db | necessary-chord | — |
| metric | active | 2m | 4m | 2026-12-30T08:43:21.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 12d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 13d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 10m | 10m | 2026-12-30T08:35:48.000Z | sessions-db | repeated-petalite | — |
| pat | active | 1m | 2m | 2026-12-30T08:44:17.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 6d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 2m | 9m | 2026-12-30T08:43:21.000Z | evidence-commit | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2026-12-30T08:46:04.828Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 2m | 3m | 2026-12-30T08:43:21.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 5m | 5m | 2026-12-30T08:40:10.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 0m | 0m | 2026-12-30T08:45:49.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 2m | n/a | 2026-12-30T08:43:21.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 10m | 10m | 2026-12-30T08:35:59.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 9m | 9m | 2026-12-30T08:36:50.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 10m | 2026-12-30T08:46:04.828Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 2m | 9m | 2026-12-30T08:43:21.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 0m | 0m | 2026-12-30T08:45:51.000Z | sessions-db | diamond-brand | — |
| viktor | active | 1m | 1m | 2026-12-30T08:44:17.000Z | evidence-commit | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
