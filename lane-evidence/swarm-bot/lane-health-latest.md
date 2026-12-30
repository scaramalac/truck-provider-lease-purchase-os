# SWARM BOT fleet lane health — 2026-12-30T11:46:42.879Z

Branch: `devin/phase11-ancillary-election-consent` at `9979c347a8a8`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **25 active** / **8 idle** / **3 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **14** (hard-freeze violations: **13**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| e980b77 | validation-surface-touch | unratified-validation-touch | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | .github/workflows/ci.yml |
| 0b08235 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/ci-workflow-red-witness.ts |
| d03c206 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/evidence-artifact-size-scan.ts |
| edb26f2 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | .github/workflows/evidence-scan.yml<br>scripts/evidence-artifact-size-scan.ts<br>scripts/lane-log-growth-scan.ts |
| 054b7fe | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/ci-workflow-red-witness.ts |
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
| 1h | 36 | 36 | 33 | 2 | 0 | 1 |
| 6h | 96 | 16 | 89 | 4 | 0 | 3 |
| 24h | 477 | 19.88 | 458 | 13 | 1 | 5 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 16m | 16m | 2026-12-30T11:30:08.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | round-scabiosa | — |
| arman | active | 19m | 19m | 2026-12-30T11:27:20.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 0m | 0m | 2026-12-30T11:46:42.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | idle | 31m | 31m | 2026-12-30T11:15:32.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 2m | 2m | 2026-12-30T11:43:47.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | idle | 40m | 40m | 2026-12-30T11:06:18.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | idle | 28m | 28m | 2026-12-30T11:18:10.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 2m | 2m | 2026-12-30T11:43:43.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 3h 39m | n/a | 2026-12-30T08:07:30.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | idle | 25m | 25m | 2026-12-30T11:21:10.000Z | sessions-db | silk-field | — |
| data-analyst | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 15m | 15m | 2026-12-30T11:31:41.000Z | sessions-db | uttermost-sail | — |
| gino | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 15m | 15m | 2026-12-30T11:30:48.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | necessary-chord | — |
| metric | active | 7m | 7m | 2026-12-30T11:38:44.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 12d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 13d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 16m | 16m | 2026-12-30T11:30:09.000Z | sessions-db | repeated-petalite | — |
| pat | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 6d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | idle (expected-idle) | 40m | 40m | 2026-12-30T11:06:23.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | idle | 36m | 36m | 2026-12-30T11:10:11.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | idle | 39m | n/a | 2026-12-30T11:07:15.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 12m | 12m | 2026-12-30T11:34:05.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 16m | 16m | 2026-12-30T11:30:12.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 3m | 2026-12-30T11:46:42.879Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | idle | 32m | 32m | 2026-12-30T11:14:07.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 19m | 19m | 2026-12-30T11:27:14.000Z | sessions-db | diamond-brand | — |
| viktor | active | 0m | 0m | 2026-12-30T11:46:42.879Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
