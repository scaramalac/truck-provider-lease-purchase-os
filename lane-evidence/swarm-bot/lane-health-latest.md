# SWARM BOT fleet lane health — 2026-12-29T17:41:28.591Z

Branch: `devin/phase11-ancillary-election-consent` at `387c0695be42`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **32 active** / **1 idle** / **3 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **15** (hard-freeze violations: **15**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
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
| f7981d0 | validation-surface-touch | hard-freeze-violation | metric: daily-report machinery v2 — mechanical roster, merge separation, max-signal utilization, fleet-order detection, CO register repaired | scripts/daily-report.mjs |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 21 | 21 | 21 | 0 | 0 | 0 |
| 6h | 231 | 38.5 | 224 | 6 | 0 | 1 |
| 24h | 499 | 20.79 | 483 | 13 | 2 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 0m | 0m | 2026-12-29T17:40:53.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 15m | 15m | 2026-12-29T17:25:55.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 10m | 19m | 2026-12-29T17:30:36.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 0m | 0m | 2026-12-29T17:40:44.000Z | sessions-db | round-scabiosa | — |
| arman | active | 9m | 9m | 2026-12-29T17:32:10.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 10m | 24m | 2026-12-29T17:30:36.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-29T17:40:55.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 10m | 14m | 2026-12-29T17:30:36.000Z | evidence-commit | young-peace | Merge-train regression watch |
| ci-doctor | active | 10m | 18m | 2026-12-29T17:30:36.000Z | evidence-commit | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 10m | 15m | 2026-12-29T17:30:36.000Z | evidence-commit | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 10m | 18m | 2026-12-29T17:30:36.000Z | evidence-commit | adjoining-fanatic | — |
| compliance | active | 3m | 3m | 2026-12-29T17:38:20.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 15h 37m | n/a | 2026-12-29T02:03:34.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 0m | 0m | 2026-12-29T17:41:21.000Z | sessions-db | silk-field | — |
| data-analyst | active | 10m | 22m | 2026-12-29T17:30:36.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 15m | 15m | 2026-12-29T17:26:05.000Z | sessions-db | uttermost-sail | — |
| gino | active | 10m | 21m | 2026-12-29T17:30:36.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 10m | 17m | 2026-12-29T17:30:36.000Z | evidence-commit | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 13m | 13m | 2026-12-29T17:28:04.000Z | sessions-db | necessary-chord | — |
| metric | active | 10m | 23m | 2026-12-29T17:30:36.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 11d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 12d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 15m | 15m | 2026-12-29T17:25:46.000Z | sessions-db | repeated-petalite | — |
| pat | active | 8m | 8m | 2026-12-29T17:33:22.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 5d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 4m | 4m | 2026-12-29T17:37:26.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 8m | 8m | 2026-12-29T17:32:46.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 10m | 20m | 2026-12-29T17:30:36.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 19m | 19m | 2026-12-29T17:22:04.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 4m | 4m | 2026-12-29T17:37:05.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 10m | n/a | 2026-12-29T17:30:36.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | idle | 24m | 24m | 2026-12-29T17:16:51.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 11m | 11m | 2026-12-29T17:30:06.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 0m | 2026-12-29T17:41:28.591Z | sessions-db | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 10m | 14m | 2026-12-29T17:30:36.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 0m | 0m | 2026-12-29T17:40:40.000Z | sessions-db | diamond-brand | — |
| viktor | active | 10m | 23m | 2026-12-29T17:30:36.000Z | evidence-commit | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
