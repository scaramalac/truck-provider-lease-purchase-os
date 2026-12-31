# SWARM BOT fleet lane health — 2026-12-31T11:07:20.269Z

Branch: `devin/phase11-ancillary-election-consent` at `f7e257279803`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **27 active** / **7 idle** / **2 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **8** (hard-freeze violations: **8**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| d82d086 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | app/portal/page.tsx<br>lib/observability.ts<br>scripts/migrate.ts<br>tests/unit/portal-ancillary-refusal-copy.test.ts |
| 40437b4 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | app/(authenticated)/settlements/[id]/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>app/api/audit/export/route.ts<br>app/api/documents/[documentId]/download/route.ts<br>app/api/finance/general-ledger.csv/route.ts<br>app/api/finance/profitability-pdf/route.ts<br>app/api/legal-documents/package-zip/route.ts<br>app/api/legal-documents/template/[templateId]/redline/route.ts<br>app/api/legal-documents/version/[versionId]/docx/route.ts<br>app/api/legal-documents/version/[versionId]/pdf/route.ts<br>app/api/legal-workflows/[report]/[format]/route.ts<br>app/api/portal/performance-report.pdf/route.ts<br>app/api/reports/ancillary/route.ts<br>app/api/reports/performance.csv/route.ts<br>app/api/reports/performance.pdf/route.ts<br>app/api/reports/performance.xlsx/route.ts<br>app/portal/page.tsx<br>app/portal/settlements/[id]/page.tsx<br>app/portal/statement.csv/route.ts<br>db/migrations/0291_negative_balance_recovery_machinery.sql<br>db/migrations/0292_negative_balance_writeoff_closure.sql<br>db/migrations/0293_step_up_attempt_audit_visibility.sql<br>db/migrations/0294_step_up_throttle_action_class_keying.sql<br>lib/actions/integrations.ts<br>lib/actions/settlements.ts<br>lib/actions/step-up.ts<br>lib/cut-call-path-inventory.ts<br>lib/export-governance.ts<br>lib/settlements.ts<br>scripts/gate-c-evidence-registry.ts |
| 661db3b | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | app/(authenticated)/compliance/page.tsx<br>app/(authenticated)/escrow-reserves/page.tsx<br>app/(authenticated)/ownership-progress/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>tests/unit/refusal-narration-legibility.test.ts |
| b34ae9b | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | app/(authenticated)/compliance/page.tsx<br>app/(authenticated)/escrow-reserves/page.tsx<br>app/(authenticated)/integrations/page.tsx<br>app/(authenticated)/lease-agreements/page.tsx<br>app/(authenticated)/legal-documents/page.tsx<br>app/(authenticated)/ownership-progress/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>app/portal/performance/page.tsx<br>lib/refusal-narration.ts<br>tests/unit/refusal-narration-legibility.test.ts |
| 8a0e2be | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/cross-lane-write-census.mjs |
| 82eeb27 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/gate-c-evidence-registry.ts<br>tests/unit/auth-control-plane-foundation.test.ts |
| fedbdba | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/cross-lane-write-census.mjs |
| e97be23 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/cross-lane-write-census.mjs |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 19 | 19 | 19 | 0 | 0 | 0 |
| 6h | 31 | 5.17 | 29 | 0 | 2 | 0 |
| 24h | 151 | 6.29 | 142 | 4 | 4 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | idle | 1h 28m | 1h 49m | 2026-12-31T09:38:50.000Z | evidence-commit | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 1m | 2m | 2026-12-31T11:05:37.000Z | evidence-commit | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 0m | 0m | 2026-12-31T11:06:39.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 1m | 6m | 2026-12-31T11:05:37.000Z | evidence-commit | round-scabiosa | — |
| arman | active | 0m | 0m | 2026-12-31T11:07:07.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 1m | 13m | 2026-12-31T11:05:37.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 17m | 17m | 2026-12-31T10:49:30.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 0m | 0m | 2026-12-31T11:07:20.269Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 5m | 5m | 2026-12-31T11:01:40.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 10m | 10m | 2026-12-31T10:57:04.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 1m | 1m | 2026-12-31T11:06:08.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 0m | 0m | 2026-12-31T11:06:49.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | idle | 40m | n/a | 2026-12-31T10:27:06.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 1m | 9m | 2026-12-31T11:05:37.000Z | evidence-commit | silk-field | — |
| data-analyst | idle | 52m | 54m | 2026-12-31T10:15:03.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 11m | 11m | 2026-12-31T10:56:00.000Z | sessions-db | uttermost-sail | — |
| gino | active | 0m | 0m | 2026-12-31T11:06:38.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 1m | 4m | 2026-12-31T11:05:37.000Z | evidence-commit | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 9m | 9m | 2026-12-31T10:58:03.000Z | sessions-db | necessary-chord | — |
| metric | active | 1m | 17m | 2026-12-31T11:05:37.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 13d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 14d | n/a | — | — | cloud/evidence-only | — |
| pablo | idle | 1h 8m | 1h 8m | 2026-12-31T09:58:22.000Z | sessions-db | repeated-petalite | — |
| pat | active | 1m | 11m | 2026-12-31T11:05:37.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 7d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 6m | 6m | 2026-12-31T11:01:00.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | idle (expected-idle) | 59m | 59m | 2026-12-31T10:07:35.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 1m | 15m | 2026-12-31T11:05:37.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 7m | 7m | 2026-12-31T10:59:57.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 2m | 2m | 2026-12-31T11:05:06.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 1m | n/a | 2026-12-31T11:05:37.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | idle | 23m | 23m | 2026-12-31T10:43:33.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 0m | 0m | 2026-12-31T11:07:20.269Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 3m | 2026-12-31T11:07:20.269Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 1m | 11m | 2026-12-31T11:05:37.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 2m | 2m | 2026-12-31T11:04:36.000Z | sessions-db | diamond-brand | — |
| viktor | idle | 1h 28m | 1h 43m | 2026-12-31T09:38:50.000Z | evidence-commit | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
