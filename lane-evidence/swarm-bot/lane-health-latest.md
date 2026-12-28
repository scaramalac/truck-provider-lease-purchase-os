# SWARM BOT fleet lane health — 2026-12-28T07:31:01.601Z

Branch: `devin/phase11-ancillary-election-consent` at `56395dacb037`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **29 active** / **6 idle** / **2 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **27** (hard-freeze violations: **27**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 82bf367 | product-runtime-touch | hard-freeze-violation | fix(performance): restore em-dash mojibake in oc-lp25 worker output | app/(authenticated)/performance/page.tsx |
| f7800a6 | product-runtime-touch | hard-freeze-violation | totalCount propagation batch H: settlement-detail/performance/portal evidentiary-depth silent-cap closures | app/(authenticated)/performance/page.tsx<br>app/portal/performance/page.tsx |
| 0667efa | product-runtime-touch | hard-freeze-violation | totalCount propagation: equipment-financing plane contractor-equity-bearing silent-cap closures | app/(authenticated)/equipment-financing/page.tsx |
| 5f2ac92 | product-runtime-touch | hard-freeze-violation | m | app/(authenticated)/escrow-reserves/page.tsx<br>app/(authenticated)/settlements/page.tsx |
| 7626967 | product-runtime-touch | hard-freeze-violation | fix(compliance): uuid-shape guards before verification queries — malformed ids render silent not 500 (security minor) | app/(authenticated)/compliance/page.tsx |
| 5cd7f38 | product-runtime-touch | hard-freeze-violation | Compliance plane: multi-vector error keyed-maps + governance/workflow/supplemental event-identity conversions | app/(authenticated)/compliance/page.tsx<br>lib/actions/governance.ts<br>lib/actions/supplemental.ts |
| a27fd5e | product-runtime-touch | hard-freeze-violation | fix(prepare): restore em-dash mojibake in oc-lp20 worker output | app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx |
| 511d8c0 | product-runtime-touch | hard-freeze-violation | Direct echo kills: operating-kpis + lease-agreements/prepare keyed-maps and event-identity conversions | app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx<br>app/(authenticated)/operating-kpis/page.tsx<br>lib/actions/contracts.ts<br>lib/actions/governance.ts<br>lib/kpi.ts<br>tests/unit/admin-optimistic-concurrency.test.ts |
| 56aec27 | product-runtime-touch | hard-freeze-violation | totalCount propagation batch D: finance-plane completeness-assertion truthfulness (ancillary/finance) | app/(authenticated)/ancillary-revenue/page.tsx<br>app/(authenticated)/ownership-progress/page.tsx |
| 8b0e794 | product-runtime-touch | hard-freeze-violation | Escrow affirmations event-identity conversion: 7 presence-keyed ceremonies verify-then-render + catch-all deletion (F4 co-death) | app/(authenticated)/escrow-reserves/page.tsx<br>lib/actions/escrow.ts |
| 9c7921a | product-runtime-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into compliance-canon-sync | app/(authenticated)/settlements/page.tsx<br>app/portal/agreements/page.tsx<br>lib/actions/financing-elections.ts<br>lib/actions/settlements.ts |
| 7dec342 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | app/(authenticated)/administration/decisions/page.tsx<br>app/(authenticated)/equipment/page.tsx<br>app/(authenticated)/integrations/page.tsx<br>app/(authenticated)/operating-kpis/page.tsx |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 66 | 66 | 60 | 0 | 6 | 0 |
| 6h | 249 | 41.5 | 223 | 0 | 23 | 3 |
| 24h | 534 | 22.25 | 504 | 1 | 26 | 3 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | idle | 21m | 21m | 2026-12-28T07:09:17.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 10m | 10m | 2026-12-28T07:20:24.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 10m | 10m | 2026-12-28T07:20:12.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 11m | 11m | 2026-12-28T07:19:10.000Z | sessions-db | round-scabiosa | — |
| arman | idle | 21m | 21m | 2026-12-28T07:09:17.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 5m | 5m | 2026-12-28T07:25:13.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 17m | 17m | 2026-12-28T07:13:25.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 0m | 0m | 2026-12-28T07:31:01.601Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | idle | 21m | 21m | 2026-12-28T07:09:26.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 7m | 7m | 2026-12-28T07:23:59.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 10m | 10m | 2026-12-28T07:20:58.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 15m | 15m | 2026-12-28T07:15:33.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 18m | n/a | 2026-12-28T07:12:30.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 2m | 2m | 2026-12-28T07:28:50.000Z | sessions-db | silk-field | — |
| data-analyst | idle | 20m | 20m | 2026-12-28T07:10:56.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 0m | 0m | 2026-12-28T07:30:19.000Z | sessions-db | uttermost-sail | — |
| gino | active | 19m | 19m | 2026-12-28T07:11:33.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 15m | 15m | 2026-12-28T07:15:14.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 13m | 13m | 2026-12-28T07:17:12.000Z | sessions-db | necessary-chord | — |
| metric | active | 17m | 17m | 2026-12-28T07:13:28.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 10d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | idle | 1h 14m | n/a | 2026-12-28T06:16:45.000Z | evidence-commit | cloud/evidence-only | — |
| pablo | active | 7m | 7m | 2026-12-28T07:23:40.000Z | sessions-db | repeated-petalite | — |
| pat | active | 2m | 2m | 2026-12-28T07:28:26.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 4d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 12m | 12m | 2026-12-28T07:18:20.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 4m | 4m | 2026-12-28T07:26:57.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 0m | 0m | 2026-12-28T07:31:01.601Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 9m | 9m | 2026-12-28T07:21:58.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 5m | 5m | 2026-12-28T07:25:27.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 13m | n/a | 2026-12-28T07:17:22.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | idle | 21m | 21m | 2026-12-28T07:09:22.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 13m | 13m | 2026-12-28T07:17:26.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 21m | 2026-12-28T07:31:01.601Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 12m | 12m | 2026-12-28T07:18:13.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 0m | 0m | 2026-12-28T07:31:01.000Z | sessions-db | diamond-brand | — |
| viktor | active | 13m | 13m | 2026-12-28T07:18:01.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
