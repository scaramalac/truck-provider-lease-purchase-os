# SWARM BOT fleet lane health — 2026-12-30T00:56:03.496Z

Branch: `devin/phase11-ancillary-election-consent` at `327fa1789a05`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **26 active** / **2 idle** / **8 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **15** (hard-freeze violations: **15**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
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
| 28b0bc0 | product-runtime-touch | hard-freeze-violation | CO21-A species-1/2 repair: expiry-aware compliance status + verification age at all three render surfaces | app/(authenticated)/contractors/[id]/page.tsx<br>app/(authenticated)/contractors/page.tsx<br>app/portal/page.tsx<br>lib/compliance-display.ts<br>tests/unit/compliance-display.test.ts |
| 54d8b36 | validation-surface-touch | hard-freeze-violation | scanner hermeticity H-3: exclusion-list registry honesty — scan-input exclusions registered, justified, staleness-verified every scan, gating positive control (mutation-verified) | scripts/gate-c-evidence-scan.ts<br>scripts/gate-c-positive-controls.ts<br>scripts/generate-gate-c-scan-artifact.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 26 | 26 | 26 | 0 | 0 | 0 |
| 6h | 135 | 22.5 | 133 | 1 | 1 | 0 |
| 24h | 566 | 23.58 | 550 | 12 | 3 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 0m | 0m | 2026-12-30T00:56:03.496Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 9m | 9m | 2026-12-30T00:46:56.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | dead | 3h 15m | 3h 15m | 2026-12-29T21:40:13.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 0m | 0m | 2026-12-30T00:56:03.496Z | sessions-db | round-scabiosa | — |
| arman | active | 0m | 0m | 2026-12-30T00:55:44.000Z | sessions-db | lovely-fruitadens | — |
| arsen | idle (expected-idle) | 20m | 20m | 2026-12-30T00:35:06.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-30T00:55:11.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 2m | 2m | 2026-12-30T00:54:01.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | dead | 2h 58m | 2h 58m | 2026-12-29T21:58:00.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 12m | 12m | 2026-12-30T00:43:47.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 0m | 0m | 2026-12-30T00:56:03.496Z | sessions-db | adjoining-fanatic | — |
| compliance | dead | 3h 32m | 3h 32m | 2026-12-29T21:23:34.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 2h 30m | n/a | 2026-12-29T22:25:34.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 15m | 15m | 2026-12-30T00:40:26.000Z | sessions-db | silk-field | — |
| data-analyst | active | 19m | 19m | 2026-12-30T00:36:45.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | dead | 3h 3m | 3h 3m | 2026-12-29T21:53:00.000Z | sessions-db | uttermost-sail | — |
| gino | active | 6m | 6m | 2026-12-30T00:49:28.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 7m | 7m | 2026-12-30T00:48:13.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 6m | 6m | 2026-12-30T00:49:04.000Z | sessions-db | necessary-chord | — |
| metric | active | 4m | 4m | 2026-12-30T00:51:08.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 12d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 12d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 16m | 16m | 2026-12-30T00:39:18.000Z | sessions-db | repeated-petalite | — |
| pat | dead | 2h 58m | 2h 58m | 2026-12-29T21:57:53.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 5d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 2m | 2m | 2026-12-30T00:53:09.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2026-12-30T00:56:03.496Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 3m | 3m | 2026-12-30T00:52:36.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 2m | 2m | 2026-12-30T00:53:12.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | idle | 22m | 22m | 2026-12-30T00:33:28.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 7m | n/a | 2026-12-30T00:48:48.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 9m | 9m | 2026-12-30T00:46:20.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 3m | 3m | 2026-12-30T00:52:39.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 0m | 2026-12-30T00:56:03.496Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 4m | 4m | 2026-12-30T00:51:45.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 0m | 0m | 2026-12-30T00:55:39.000Z | sessions-db | diamond-brand | — |
| viktor | active | 10m | 10m | 2026-12-30T00:45:46.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
