# SWARM BOT fleet lane health — 2026-12-30T02:51:07.931Z

Branch: `devin/phase11-ancillary-election-consent` at `e3efb79958e0`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **29 active** / **5 idle** / **2 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **16** (hard-freeze violations: **16**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 13e4535 | non-product-other | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into ci-doctor/work | AGENTS.md |
| 32830b0 | validation-surface-touch | hard-freeze-violation | m | scripts/daily-report.mjs |
| b729264 | validation-surface-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into compliance-canon-sync | scripts/anomaly-register-health-scan.ts<br>scripts/ci-concurrency-scan.ts |
| a579a87 | product-runtime-touch | hard-freeze-violation | repair: audit-darkness — throttled login attempts recorded without lockout re-anchoring (0288 + dual-direction atoms) | db/migrations/0288_auth_throttled_attempt_audit_visibility.sql<br>scripts/gate-c-evidence-registry.ts<br>tests/unit/auth-control-plane-foundation.test.ts |
| e1af076 | validation-surface-touch | hard-freeze-violation | ci-doctor: evidence-dependency-scan hermetic conversion (SH-2) + Windows entrypoint repair | scripts/evidence-dependency-scan.ts |
| 31b22de | validation-surface-touch | hard-freeze-violation | ci-doctor: uat-harness-scan hermetic conversion (SH-2), mutation-verified | scripts/uat-harness-scan.ts |
| 2fb4741 | validation-surface-touch | hard-freeze-violation | ci-doctor: secret-scan hermetic conversion (SH-2), mutation-verified | scripts/secret-scan.ts |
| 657e933 | validation-surface-touch | hard-freeze-violation | ci-doctor: evidence-artifact-size-scan hermetic conversion (SH-2) + violation surfacing evidence | scripts/evidence-artifact-size-scan.ts<br>scripts/git-tree-inputs.ts |
| e2fa8fd | validation-surface-touch | hard-freeze-violation | fix(metric): regression-of-repair — remove reintroduced host-specific v5-docs default | scripts/daily-report.mjs |
| 2882b30 | validation-surface-touch | hard-freeze-violation | scan-estate hermeticity: shared git-tree-inputs module + host-absolute-path-scan conversion (proof-of-pattern) | scripts/git-tree-inputs.ts<br>scripts/host-absolute-path-scan.ts |
| 23bce0c | validation-surface-touch | hard-freeze-violation | corruption scan self-reference repair: representation-escaped specimens — watcher does not exempt itself | scripts/corruption-scan.ts |
| 645982d | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | .github/workflows/ci.yml<br>scripts/corruption-scan.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 20 | 20 | 20 | 0 | 0 | 0 |
| 6h | 178 | 29.67 | 174 | 2 | 1 | 1 |
| 24h | 613 | 25.54 | 596 | 13 | 2 | 2 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 14m | 14m | 2026-12-30T02:36:08.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 1m | 1m | 2026-12-30T02:49:27.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | idle | 1h 8m | 1h 8m | 2026-12-30T01:42:53.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 14m | 14m | 2026-12-30T02:37:05.000Z | sessions-db | round-scabiosa | — |
| arman | active | 9m | 9m | 2026-12-30T02:42:06.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 3m | 3m | 2026-12-30T02:47:21.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-30T02:51:07.931Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 3m | 3m | 2026-12-30T02:47:11.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 1m | 1m | 2026-12-30T02:49:23.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 1m | 1m | 2026-12-30T02:50:05.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 9m | 9m | 2026-12-30T02:41:26.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 2m | 2m | 2026-12-30T02:48:18.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | idle | 1h 2m | n/a | 2026-12-30T01:48:25.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 1m | 1m | 2026-12-30T02:49:33.000Z | sessions-db | silk-field | — |
| data-analyst | active | 8m | 8m | 2026-12-30T02:42:55.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | idle | 56m | 56m | 2026-12-30T01:55:06.000Z | sessions-db | uttermost-sail | — |
| gino | active | 0m | 0m | 2026-12-30T02:51:07.931Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 3m | 3m | 2026-12-30T02:47:26.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 0m | 0m | 2026-12-30T02:51:07.931Z | sessions-db | necessary-chord | — |
| metric | active | 19m | 19m | 2026-12-30T02:31:43.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 12d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 12d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 19m | 19m | 2026-12-30T02:31:58.000Z | sessions-db | repeated-petalite | — |
| pat | active | 1m | 1m | 2026-12-30T02:49:57.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 5d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 1m | 1m | 2026-12-30T02:50:03.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 3m | 3m | 2026-12-30T02:47:44.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 3m | 3m | 2026-12-30T02:47:59.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 4m | 4m | 2026-12-30T02:46:19.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 4m | 4m | 2026-12-30T02:46:31.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | idle | 1h 2m | n/a | 2026-12-30T01:48:25.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | idle | 22m | 22m | 2026-12-30T02:29:04.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 0m | 0m | 2026-12-30T02:50:18.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 4m | 2026-12-30T02:51:07.931Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 4m | 4m | 2026-12-30T02:46:19.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 1m | 1m | 2026-12-30T02:49:45.000Z | sessions-db | diamond-brand | — |
| viktor | active | 0m | 0m | 2026-12-30T02:50:18.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
