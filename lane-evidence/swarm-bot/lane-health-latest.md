# SWARM BOT fleet lane health — 2026-12-27T16:46:02.078Z

Branch: `devin/phase11-ancillary-election-consent` at `ec131b8e34c2`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **34 active** / **0 idle** / **2 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **8** (hard-freeze violations: **8**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| ffbd53f | product-runtime-touch | hard-freeze-violation | merge canon | app/(authenticated)/legal-workflows/page.tsx<br>db/migrations/0264_settlement_permission_provisioning.sql<br>db/migrations/0265_escrow_permission_provisioning.sql<br>db/migrations/0266_contracts_permission_provisioning.sql<br>db/migrations/0267_escrow_post_draft_interim_amendment.sql<br>lib/actions/enforcement-errors.ts<br>lib/actions/escrow.ts<br>lib/actions/legal-workflow.ts<br>lib/actions/settlements.ts<br>scripts/gate-c-evidence-registry.ts<br>scripts/gate-c-parameter-matrix.ts<br>scripts/seed.ts<br>tests/e2e/legal-documents.spec.ts<br>tests/e2e/settlement-escrow.spec.ts<br>tests/unit/enforcement-error-conversion.test.ts<br>tests/unit/request-system-credential-inventory.test.ts<br>tests/unit/settlement-floor-lifecycle-actions.test.ts |
| f1009c4 | validation-surface-touch | hard-freeze-violation | merge canon | .github/workflows/evidence-scan.yml<br>scripts/anomaly-register-health-scan.ts<br>tests/unit/anomaly-register-health-scan.test.ts |
| 6479945 | product-runtime-touch | hard-freeze-violation | lane-evidence(release-tester): PR196 scope-completion — export_scoped delta PASS; scope-miss erratum + re-fetch discipline registered | db/migrations/0262_freight_transactions_org_statement_index.sql<br>db/migrations/0263_reports_export_scoped_provisioning.sql<br>scripts/seed.ts |
| 4f3a579 | product-runtime-touch | hard-freeze-violation | merge canon | db/migrations/0261_step_up_ceremony_role_axis_repair.sql<br>lib/contractor-earnings.ts<br>scripts/gate-c-evidence-registry.ts<br>tests/unit/contractor-earnings.test.ts<br>tests/unit/step-up-ceremony-genuine-execution.test.ts |
| ce14f64 | validation-surface-touch | hard-freeze-violation | merge canon | tests/fixtures/v5/08_Reference_Test_Fixtures.json<br>tests/helpers/v5-golden-executor.ts |
| 306e18f | validation-surface-touch | hard-freeze-violation | merge canon | tests/unit/lifecycle.test.ts<br>tests/unit/settlement-escrow.test.ts |
| 2fd28dc | product-runtime-touch | hard-freeze-violation | Merge pull request #191 from scaramalac/software-factory/floor-semantics-doc-closure | lib/settlements.ts |
| b120df6 | product-runtime-touch | hard-freeze-violation | merge canon | lib/settlements.ts<br>tests/unit/percent-of-cents-sign-space.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 12 | 12 | 12 | 0 | 0 | 0 |
| 6h | 68 | 11.33 | 67 | 0 | 1 | 0 |
| 24h | 218 | 9.08 | 210 | 3 | 5 | 0 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 4m | 10m | 2026-12-27T16:41:03.000Z | evidence-commit | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 19m | 19m | 2026-12-27T16:26:58.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 4m | 15m | 2026-12-27T16:41:03.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 4m | 14m | 2026-12-27T16:41:03.000Z | evidence-commit | round-scabiosa | — |
| arman | active | 4m | 18m | 2026-12-27T16:41:03.000Z | evidence-commit | lovely-fruitadens | — |
| arsen | active (expected-idle) | 4m | 18m | 2026-12-27T16:41:03.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 4m | 16m | 2026-12-27T16:41:03.000Z | evidence-commit | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 4m | 4m | 2026-12-27T16:41:20.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 5m | 5m | 2026-12-27T16:40:47.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 11m | 11m | 2026-12-27T16:34:20.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 4m | 11m | 2026-12-27T16:41:03.000Z | evidence-commit | adjoining-fanatic | — |
| compliance | active | 4m | 13m | 2026-12-27T16:41:03.000Z | evidence-commit | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 0m | n/a | 2026-12-27T16:45:07.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 0m | 0m | 2026-12-27T16:45:12.000Z | sessions-db | silk-field | — |
| data-analyst | active | 4m | 4m | 2026-12-27T16:41:51.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 11m | 11m | 2026-12-27T16:34:11.000Z | sessions-db | uttermost-sail | — |
| gino | active | 4m | 5m | 2026-12-27T16:41:03.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 2m | 2m | 2026-12-27T16:43:18.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 18m | 18m | 2026-12-27T16:27:41.000Z | sessions-db | necessary-chord | — |
| metric | active | 4m | 15m | 2026-12-27T16:41:03.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 9d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 2m | 2m | 2026-12-27T16:43:45.000Z | sessions-db | repeated-petalite | — |
| pat | active | 0m | 0m | 2026-12-27T16:45:10.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 3d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 4m | 17m | 2026-12-27T16:41:03.000Z | evidence-commit | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 0m | 0m | 2026-12-27T16:46:02.078Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 4m | 14m | 2026-12-27T16:41:03.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 8m | 8m | 2026-12-27T16:37:27.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 15m | 15m | 2026-12-27T16:30:35.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 4m | n/a | 2026-12-27T16:41:03.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 1m | 1m | 2026-12-27T16:44:24.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 8m | 8m | 2026-12-27T16:37:21.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 12m | 2026-12-27T16:46:02.078Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 4m | 11m | 2026-12-27T16:41:03.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 4m | 14m | 2026-12-27T16:41:03.000Z | evidence-commit | diamond-brand | — |
| viktor | active | 4m | 8m | 2026-12-27T16:41:03.000Z | evidence-commit | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
