# SWARM BOT fleet lane health — 2026-12-27T13:41:01.615Z

Branch: `devin/phase11-ancillary-election-consent` at `4c2f61cfa6f5`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **32 active** / **2 idle** / **2 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **12** (hard-freeze violations: **12**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| a1bfb10 | product-runtime-touch | hard-freeze-violation | Merge pull request #198 from scaramalac/devin/ap-w1-authority-provisioning | db/migrations/0264_settlement_permission_provisioning.sql<br>db/migrations/0265_escrow_permission_provisioning.sql<br>db/migrations/0266_contracts_permission_provisioning.sql<br>db/migrations/0267_escrow_post_draft_interim_amendment.sql<br>scripts/gate-c-evidence-registry.ts<br>scripts/seed.ts<br>tests/e2e/legal-documents.spec.ts<br>tests/e2e/settlement-escrow.spec.ts |
| 54edf54 | product-runtime-touch | hard-freeze-violation | Merge pull request #197 from scaramalac/devin/r12-pe4-enforcement-errors | app/(authenticated)/legal-workflows/page.tsx<br>lib/actions/enforcement-errors.ts<br>lib/actions/escrow.ts<br>lib/actions/legal-workflow.ts<br>lib/actions/settlements.ts<br>scripts/gate-c-evidence-registry.ts<br>scripts/gate-c-parameter-matrix.ts<br>tests/unit/enforcement-error-conversion.test.ts<br>tests/unit/request-system-credential-inventory.test.ts<br>tests/unit/settlement-floor-lifecycle-actions.test.ts |
| 58e06db | product-runtime-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into ci-doctor/work | db/migrations/0262_freight_transactions_org_statement_index.sql<br>db/migrations/0263_reports_export_scoped_provisioning.sql<br>scripts/seed.ts |
| ebd63b2 | validation-surface-touch | hard-freeze-violation | ci-doctor: anomaly-register health scan — CI-layer fail-loud pin (scan errors / oversize / corrupt register fail validate), positive-control self-verifying, mutation-verified 5/5 | .github/workflows/evidence-scan.yml<br>scripts/anomaly-register-health-scan.ts<br>tests/unit/anomaly-register-health-scan.test.ts |
| 4f3a579 | product-runtime-touch | hard-freeze-violation | merge canon | db/migrations/0261_step_up_ceremony_role_axis_repair.sql<br>lib/contractor-earnings.ts<br>scripts/gate-c-evidence-registry.ts<br>tests/unit/contractor-earnings.test.ts<br>tests/unit/step-up-ceremony-genuine-execution.test.ts |
| ce14f64 | validation-surface-touch | hard-freeze-violation | merge canon | tests/fixtures/v5/08_Reference_Test_Fixtures.json<br>tests/helpers/v5-golden-executor.ts |
| 306e18f | validation-surface-touch | hard-freeze-violation | merge canon | tests/unit/lifecycle.test.ts<br>tests/unit/settlement-escrow.test.ts |
| 2fd28dc | product-runtime-touch | hard-freeze-violation | Merge pull request #191 from scaramalac/software-factory/floor-semantics-doc-closure | lib/settlements.ts |
| b120df6 | product-runtime-touch | hard-freeze-violation | merge canon | lib/settlements.ts<br>tests/unit/percent-of-cents-sign-space.test.ts |
| dd62a0c | non-product-other | hard-freeze-violation | merge canon | docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv |
| e9f9216 | product-runtime-touch | hard-freeze-violation | merge canon | lib/settlements.ts<br>tests/unit/settlement-proration.test.ts |
| fdba439 | product-runtime-touch | hard-freeze-violation | merge canon | app/(authenticated)/intelligence/compliance/page.tsx<br>app/(authenticated)/intelligence/dispatch/page.tsx<br>app/(authenticated)/intelligence/fuel/page.tsx<br>app/(authenticated)/intelligence/maintenance/page.tsx<br>app/(authenticated)/intelligence/page.tsx<br>app/(authenticated)/intelligence/profitability/page.tsx<br>app/(authenticated)/intelligence/reconciliation/page.tsx<br>app/(authenticated)/intelligence/safety/page.tsx<br>app/(authenticated)/layout.tsx<br>lib/automation/catalog/recipes/batch-001.ts<br>lib/intelligence/dispatch/read-model.ts<br>lib/intelligence/surfacing/classification-tone.ts<br>lib/intelligence/synthetic/fixtures.ts<br>lib/settlements.ts<br>tests/unit/automation-catalog-batch001.test.ts<br>tests/unit/dispatch-intelligence.test.ts<br>tests/unit/intelligence-surfacing.test.ts<br>tests/unit/settlement-proration.test.ts<br>docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv<br>components/intelligence/surface.tsx |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 73 | 73 | 71 | 0 | 1 | 1 |
| 6h | 260 | 43.33 | 253 | 1 | 4 | 2 |
| 24h | 409 | 17.04 | 395 | 3 | 8 | 3 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 11m | 11m | 2026-12-27T13:29:29.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 0m | 0m | 2026-12-27T13:41:01.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 8m | 8m | 2026-12-27T13:32:49.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 17m | 17m | 2026-12-27T13:23:56.000Z | sessions-db | round-scabiosa | — |
| arman | idle | 20m | 20m | 2026-12-27T13:20:35.000Z | sessions-db | lovely-fruitadens | — |
| arsen | idle (expected-idle) | 20m | 20m | 2026-12-27T13:20:19.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 3m | 3m | 2026-12-27T13:37:51.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 19m | 19m | 2026-12-27T13:21:04.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 13m | 13m | 2026-12-27T13:27:18.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 13m | 13m | 2026-12-27T13:27:21.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 13m | 13m | 2026-12-27T13:27:27.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 5m | 5m | 2026-12-27T13:35:40.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 8m | n/a | 2026-12-27T13:32:37.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 18m | 18m | 2026-12-27T13:22:26.000Z | sessions-db | silk-field | — |
| data-analyst | active | 13m | 13m | 2026-12-27T13:27:50.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 14m | 14m | 2026-12-27T13:26:49.000Z | sessions-db | uttermost-sail | — |
| gino | active | 14m | 14m | 2026-12-27T13:26:47.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 10m | 10m | 2026-12-27T13:30:10.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 13m | 13m | 2026-12-27T13:27:36.000Z | sessions-db | necessary-chord | — |
| metric | active | 19m | 19m | 2026-12-27T13:21:05.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 9d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 4m | 4m | 2026-12-27T13:36:42.000Z | sessions-db | repeated-petalite | — |
| pat | active | 8m | 8m | 2026-12-27T13:32:09.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 3d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 5m | 5m | 2026-12-27T13:35:40.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 4m | 4m | 2026-12-27T13:36:53.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 3m | 3m | 2026-12-27T13:37:29.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 13m | 13m | 2026-12-27T13:27:03.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 16m | 16m | 2026-12-27T13:24:15.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 13m | n/a | 2026-12-27T13:27:07.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 3m | 3m | 2026-12-27T13:37:09.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 10m | 10m | 2026-12-27T13:30:42.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 13m | 2026-12-27T13:41:01.615Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 1m | 1m | 2026-12-27T13:39:11.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 4m | 4m | 2026-12-27T13:36:16.000Z | sessions-db | diamond-brand | — |
| viktor | active | 10m | 10m | 2026-12-27T13:30:54.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
