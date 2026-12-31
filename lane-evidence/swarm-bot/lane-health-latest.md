# SWARM BOT fleet lane health — 2026-12-31T09:26:07.555Z

Branch: `devin/phase11-ancillary-election-consent` at `042d86fb2518`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **30 active** / **4 idle** / **2 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **11** (hard-freeze violations: **10**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 3ffcc38 | product-runtime-touch | hard-freeze-violation | Merge pull request #212 from scaramalac/devin/portal-ancillary-refusal-narration-2a | app/portal/page.tsx<br>tests/unit/portal-ancillary-refusal-copy.test.ts |
| 65bf826 | product-runtime-touch | hard-freeze-violation | Merge pull request #211 from scaramalac/devin/pe-level-payment-disclosure-line | app/portal/page.tsx |
| 08426b4 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | app/(authenticated)/settlements/[id]/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>app/api/audit/export/route.ts<br>app/api/documents/[documentId]/download/route.ts<br>app/api/finance/general-ledger.csv/route.ts<br>app/api/finance/profitability-pdf/route.ts<br>app/api/legal-documents/package-zip/route.ts<br>app/api/legal-documents/template/[templateId]/redline/route.ts<br>app/api/legal-documents/version/[versionId]/docx/route.ts<br>app/api/legal-documents/version/[versionId]/pdf/route.ts<br>app/api/legal-workflows/[report]/[format]/route.ts<br>app/api/portal/performance-report.pdf/route.ts<br>app/api/reports/ancillary/route.ts<br>app/api/reports/performance.csv/route.ts<br>app/api/reports/performance.pdf/route.ts<br>app/api/reports/performance.xlsx/route.ts<br>app/portal/page.tsx<br>app/portal/settlements/[id]/page.tsx<br>app/portal/statement.csv/route.ts<br>db/migrations/0291_negative_balance_recovery_machinery.sql<br>db/migrations/0292_negative_balance_writeoff_closure.sql<br>db/migrations/0293_step_up_attempt_audit_visibility.sql<br>db/migrations/0294_step_up_throttle_action_class_keying.sql<br>lib/actions/integrations.ts<br>lib/actions/settlements.ts<br>lib/actions/step-up.ts<br>lib/cut-call-path-inventory.ts<br>lib/export-governance.ts<br>lib/settlements.ts<br>scripts/gate-c-evidence-registry.ts |
| 79327fb | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into HEAD | app/(authenticated)/compliance/page.tsx<br>app/(authenticated)/escrow-reserves/page.tsx<br>app/(authenticated)/ownership-progress/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>tests/unit/refusal-narration-legibility.test.ts |
| fe9478c | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into HEAD | app/(authenticated)/compliance/page.tsx<br>app/(authenticated)/escrow-reserves/page.tsx<br>app/(authenticated)/integrations/page.tsx<br>app/(authenticated)/lease-agreements/page.tsx<br>app/(authenticated)/legal-documents/page.tsx<br>app/(authenticated)/ownership-progress/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>app/portal/performance/page.tsx<br>lib/refusal-narration.ts<br>tests/unit/refusal-narration-legibility.test.ts |
| 015c853 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into HEAD | scripts/cross-lane-write-census.mjs |
| 5dcd64d | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into HEAD | scripts/gate-c-evidence-registry.ts<br>tests/unit/auth-control-plane-foundation.test.ts |
| 265b3cb | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | scripts/cross-lane-write-census.mjs |
| e97be23 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/cross-lane-write-census.mjs |
| e980b77 | validation-surface-touch | unratified-validation-touch | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | .github/workflows/ci.yml |
| 0b08235 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | scripts/ci-workflow-red-witness.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 33 | 33 | 30 | 0 | 3 | 0 |
| 6h | 88 | 14.67 | 83 | 0 | 5 | 0 |
| 24h | 273 | 11.38 | 259 | 6 | 5 | 3 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 7m | 7m | 2026-12-31T09:18:11.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 14m | 14m | 2026-12-31T09:11:38.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 10m | 10m | 2026-12-31T09:15:31.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 3m | 3m | 2026-12-31T09:22:14.000Z | sessions-db | round-scabiosa | — |
| arman | active | 3m | 3m | 2026-12-31T09:23:05.000Z | sessions-db | lovely-fruitadens | — |
| arsen | idle (expected-idle) | 55m | 1h 11m | 2026-12-31T08:30:34.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-31T09:25:11.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 11m | 11m | 2026-12-31T09:14:42.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-31T09:25:53.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 3m | 3m | 2026-12-31T09:22:09.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 0m | 0m | 2026-12-31T09:25:41.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 4m | 4m | 2026-12-31T09:22:06.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 10m | n/a | 2026-12-31T09:15:20.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 17m | 17m | 2026-12-31T09:09:03.000Z | evidence-commit | silk-field | — |
| data-analyst | active | 11m | 11m | 2026-12-31T09:14:53.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | idle | 35m | 35m | 2026-12-31T08:50:30.000Z | sessions-db | uttermost-sail | — |
| gino | active | 0m | 0m | 2026-12-31T09:25:20.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 1m | 1m | 2026-12-31T09:25:05.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 7m | 7m | 2026-12-31T09:18:58.000Z | sessions-db | necessary-chord | — |
| metric | active | 11m | 11m | 2026-12-31T09:14:57.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 13d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 14d | n/a | — | — | cloud/evidence-only | — |
| pablo | idle | 36m | 36m | 2026-12-31T08:49:34.000Z | sessions-db | repeated-petalite | — |
| pat | active | 15m | 15m | 2026-12-31T09:11:01.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 7d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 1m | 1m | 2026-12-31T09:25:06.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 13m | 13m | 2026-12-31T09:12:50.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 1m | 1m | 2026-12-31T09:24:38.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 0m | 0m | 2026-12-31T09:26:07.555Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 3m | 3m | 2026-12-31T09:22:46.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 11m | n/a | 2026-12-31T09:14:41.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 4m | 4m | 2026-12-31T09:21:53.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | idle | 23m | 23m | 2026-12-31T09:03:04.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 3m | 2026-12-31T09:26:07.555Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 14m | 14m | 2026-12-31T09:11:46.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 0m | 0m | 2026-12-31T09:26:02.000Z | sessions-db | diamond-brand | — |
| viktor | active | 1m | 1m | 2026-12-31T09:24:11.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
