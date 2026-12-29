# SWARM BOT fleet lane health — 2026-12-29T21:01:03.665Z

Branch: `devin/phase11-ancillary-election-consent` at `8ddf23e75ab4`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **29 active** / **5 idle** / **2 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **15** (hard-freeze violations: **15**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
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
| 060aefb | validation-surface-touch | hard-freeze-violation | scanner hermeticity H-1/H-2/H-4: git-tree-derived scan inputs + input census + residue positive control (mutation-verified) | scripts/gate-c-evidence-scan.ts<br>scripts/gate-c-positive-controls.ts<br>scripts/generate-gate-c-scan-artifact.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 14 | 14 | 13 | 0 | 1 | 0 |
| 6h | 170 | 28.33 | 165 | 4 | 1 | 0 |
| 24h | 509 | 21.21 | 493 | 12 | 3 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 7m | 7m | 2026-12-29T20:53:34.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 14m | 14m | 2026-12-29T20:46:48.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 1m | 1m | 2026-12-29T20:59:40.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 0m | 0m | 2026-12-29T21:00:59.000Z | sessions-db | round-scabiosa | — |
| arman | idle | 23m | 23m | 2026-12-29T20:38:02.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 3m | 3m | 2026-12-29T20:57:18.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-29T21:01:03.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 2m | 2m | 2026-12-29T20:58:14.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-29T21:01:03.665Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 0m | 0m | 2026-12-29T21:01:03.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 5m | 5m | 2026-12-29T20:55:30.000Z | sessions-db | adjoining-fanatic | — |
| compliance | idle | 1h 2m | 1h 15m | 2026-12-29T19:58:50.000Z | evidence-commit | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | idle | 1h 2m | n/a | 2026-12-29T19:58:50.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 6m | 13m | 2026-12-29T20:54:39.000Z | evidence-commit | silk-field | — |
| data-analyst | idle | 20m | 20m | 2026-12-29T20:40:56.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 0m | 0m | 2026-12-29T21:00:46.000Z | sessions-db | uttermost-sail | — |
| gino | active | 0m | 0m | 2026-12-29T21:00:56.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 2m | 2m | 2026-12-29T20:58:35.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 4m | 4m | 2026-12-29T20:56:07.000Z | sessions-db | necessary-chord | — |
| metric | active | 0m | 0m | 2026-12-29T21:01:02.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 11d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 12d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 0m | 0m | 2026-12-29T21:00:28.000Z | sessions-db | repeated-petalite | — |
| pat | active | 2m | 2m | 2026-12-29T20:58:07.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 5d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 1m | 1m | 2026-12-29T20:59:22.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2026-12-29T21:01:03.665Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 6m | 14m | 2026-12-29T20:54:39.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 7m | 7m | 2026-12-29T20:53:24.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 6m | 6m | 2026-12-29T20:54:27.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 5m | n/a | 2026-12-29T20:55:46.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 0m | 0m | 2026-12-29T21:00:58.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | idle | 1h 39m | 1h 39m | 2026-12-29T19:21:28.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 0m | 2026-12-29T21:01:03.665Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 0m | 0m | 2026-12-29T21:01:03.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 2m | 2m | 2026-12-29T20:58:46.000Z | sessions-db | diamond-brand | — |
| viktor | active | 0m | 0m | 2026-12-29T21:00:07.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
