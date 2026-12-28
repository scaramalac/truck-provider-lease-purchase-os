# SWARM BOT fleet lane health — 2026-12-28T06:31:36.514Z

Branch: `devin/phase11-ancillary-election-consent` at `373a011ac78f`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **34 active** / **1 idle** / **2 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **21** (hard-freeze violations: **21**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| a27fd5e | product-runtime-touch | hard-freeze-violation | fix(prepare): restore em-dash mojibake in oc-lp20 worker output | app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx |
| 511d8c0 | product-runtime-touch | hard-freeze-violation | Direct echo kills: operating-kpis + lease-agreements/prepare keyed-maps and event-identity conversions | app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx<br>app/(authenticated)/operating-kpis/page.tsx<br>lib/actions/contracts.ts<br>lib/actions/governance.ts<br>lib/kpi.ts<br>tests/unit/admin-optimistic-concurrency.test.ts |
| 56aec27 | product-runtime-touch | hard-freeze-violation | totalCount propagation batch D: finance-plane completeness-assertion truthfulness (ancillary/finance) | app/(authenticated)/ancillary-revenue/page.tsx<br>app/(authenticated)/ownership-progress/page.tsx |
| 8b0e794 | product-runtime-touch | hard-freeze-violation | Escrow affirmations event-identity conversion: 7 presence-keyed ceremonies verify-then-render + catch-all deletion (F4 co-death) | app/(authenticated)/escrow-reserves/page.tsx<br>lib/actions/escrow.ts |
| 9c7921a | product-runtime-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into compliance-canon-sync | app/(authenticated)/settlements/page.tsx<br>app/portal/agreements/page.tsx<br>lib/actions/financing-elections.ts<br>lib/actions/settlements.ts |
| 7dec342 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | app/(authenticated)/administration/decisions/page.tsx<br>app/(authenticated)/equipment/page.tsx<br>app/(authenticated)/integrations/page.tsx<br>app/(authenticated)/operating-kpis/page.tsx |
| fcd843b | product-runtime-touch | hard-freeze-violation | fix(launch-gates): restore redirect template literal and strip BOM in oc-lp9 worker output | lib/actions/launch-gates.ts |
| 304860d | product-runtime-touch | hard-freeze-violation | Event-identity echo: launch-gate approval verify-then-render reference conversion (compliance spec) | app/(authenticated)/compliance/page.tsx<br>lib/actions/launch-gates.ts |
| 95e56da | product-runtime-touch | hard-freeze-violation | fix(contractors): repair oc-lp12 corrupted JSX table opening, duplicated row fragment, and em-dash mojibake | app/(authenticated)/contractors/page.tsx |
| 0b95040 | product-runtime-touch | hard-freeze-violation | totalCount propagation batch B: contractors/legal-documents subset-universe truthfulness | app/(authenticated)/contractors/page.tsx<br>app/(authenticated)/legal-documents/page.tsx |
| f3a9716 | product-runtime-touch | hard-freeze-violation | fix(equipment): restore SQL template literal backticks stripped in oc-lp11 worker output | app/(authenticated)/equipment/page.tsx |
| 7b2e027 | product-runtime-touch | hard-freeze-violation | Equipment composition truthfulness: metrics and table counts from universe queries not capped subset (PAT-555) | app/(authenticated)/equipment/page.tsx |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 40 | 40 | 27 | 0 | 12 | 1 |
| 6h | 209 | 34.83 | 189 | 0 | 17 | 3 |
| 24h | 468 | 19.5 | 444 | 1 | 20 | 3 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 13m | 13m | 2026-12-28T06:18:31.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 0m | 0m | 2026-12-28T06:30:41.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 15m | 15m | 2026-12-28T06:16:03.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 3m | 3m | 2026-12-28T06:28:34.000Z | sessions-db | round-scabiosa | — |
| arman | active | 13m | 13m | 2026-12-28T06:17:59.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 16m | 20m | 2026-12-28T06:14:55.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 15m | 15m | 2026-12-28T06:16:26.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 15m | 15m | 2026-12-28T06:16:05.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 11m | 11m | 2026-12-28T06:20:08.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 16m | 21m | 2026-12-28T06:14:55.000Z | evidence-commit | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 2m | 2m | 2026-12-28T06:28:49.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 12m | 12m | 2026-12-28T06:19:27.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | idle | 1h 53m | n/a | 2026-12-28T04:38:18.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 16m | 20m | 2026-12-28T06:14:55.000Z | evidence-commit | silk-field | — |
| data-analyst | active | 12m | 12m | 2026-12-28T06:19:16.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 17m | 17m | 2026-12-28T06:14:21.000Z | sessions-db | uttermost-sail | — |
| gino | active | 12m | 12m | 2026-12-28T06:19:16.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 16m | 21m | 2026-12-28T06:14:55.000Z | evidence-commit | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 9m | 9m | 2026-12-28T06:22:04.000Z | sessions-db | necessary-chord | — |
| metric | active | 10m | 10m | 2026-12-28T06:21:33.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 10d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | active | 14m | n/a | 2026-12-28T06:16:45.000Z | evidence-commit | cloud/evidence-only | — |
| pablo | active | 17m | 17m | 2026-12-28T06:14:04.000Z | sessions-db | repeated-petalite | — |
| pat | active | 16m | 21m | 2026-12-28T06:14:55.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 4d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 7m | 7m | 2026-12-28T06:23:54.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 2m | 2m | 2026-12-28T06:28:40.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 15m | 15m | 2026-12-28T06:16:13.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 0m | 0m | 2026-12-28T06:31:36.514Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 0m | 0m | 2026-12-28T06:31:36.514Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 9m | n/a | 2026-12-28T06:21:54.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 13m | 13m | 2026-12-28T06:18:32.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 2m | 2m | 2026-12-28T06:29:31.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 13m | 2026-12-28T06:31:36.514Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 5m | 5m | 2026-12-28T06:26:06.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 16m | 17m | 2026-12-28T06:14:55.000Z | evidence-commit | diamond-brand | — |
| viktor | active | 2m | 2m | 2026-12-28T06:29:13.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
