# SWARM BOT fleet lane health — 2026-12-29T11:16:04.731Z

Branch: `devin/phase11-ancillary-election-consent` at `8ace08ef09c6`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **29 active** / **4 idle** / **3 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **22** (hard-freeze violations: **22**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 645982d | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | .github/workflows/ci.yml<br>scripts/corruption-scan.ts |
| 28b0bc0 | product-runtime-touch | hard-freeze-violation | CO21-A species-1/2 repair: expiry-aware compliance status + verification age at all three render surfaces | app/(authenticated)/contractors/[id]/page.tsx<br>app/(authenticated)/contractors/page.tsx<br>app/portal/page.tsx<br>lib/compliance-display.ts<br>tests/unit/compliance-display.test.ts |
| 54d8b36 | validation-surface-touch | hard-freeze-violation | scanner hermeticity H-3: exclusion-list registry honesty — scan-input exclusions registered, justified, staleness-verified every scan, gating positive control (mutation-verified) | scripts/gate-c-evidence-scan.ts<br>scripts/gate-c-positive-controls.ts<br>scripts/generate-gate-c-scan-artifact.ts |
| 060aefb | validation-surface-touch | hard-freeze-violation | scanner hermeticity H-1/H-2/H-4: git-tree-derived scan inputs + input census + residue positive control (mutation-verified) | scripts/gate-c-evidence-scan.ts<br>scripts/gate-c-positive-controls.ts<br>scripts/generate-gate-c-scan-artifact.ts |
| f7981d0 | validation-surface-touch | hard-freeze-violation | metric: daily-report machinery v2 — mechanical roster, merge separation, max-signal utilization, fleet-order detection, CO register repaired | scripts/daily-report.mjs |
| 3c62e07 | product-runtime-touch | hard-freeze-violation | Merge pull request #199 from scaramalac/devin/ap-w2-authority-provisioning | app/(authenticated)/lease-agreements/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>db/migrations/0268_financial_approval_corrective_delete.sql<br>db/migrations/0269_ledger_permission_provisioning.sql<br>db/migrations/0270_users_permission_provisioning.sql<br>db/migrations/0271_contractor_permission_provisioning.sql<br>db/migrations/0272_dispute_permission_provisioning.sql<br>db/migrations/0273_documents_permission_provisioning.sql<br>db/migrations/0274_legal_permission_provisioning.sql<br>db/migrations/0275_purchase_title_permission_provisioning.sql<br>db/migrations/0276_audit_read_scoped_permission_provisioning.sql<br>db/migrations/0277_dormant_approval_scope_retirement.sql<br>db/migrations/0278_equipment_permission_provisioning.sql<br>db/migrations/0279_enumeration_vacuum_wave_completion.sql<br>db/migrations/0280_performance_dispute_review_segregation.sql<br>lib/actions/ancillary.ts<br>lib/actions/contracts.ts<br>lib/actions/enforcement-errors.ts<br>lib/actions/escrow.ts<br>lib/actions/integrations.ts<br>scripts/gate-c-evidence-registry.ts<br>scripts/performance-seed.ts<br>scripts/seed.ts<br>scripts/simulate-lifecycle.ts<br>tests/e2e/ancillary-services.spec.ts<br>tests/e2e/auth-shell.spec.ts<br>tests/e2e/kpi-governance.spec.ts<br>tests/e2e/legal-documents.spec.ts<br>tests/e2e/legal-signing.spec.ts<br>tests/e2e/legal-workflows.spec.ts |
| 5ec3177 | validation-surface-touch | hard-freeze-violation | cut-conformance: align login actor_hint expectation with 0287 org-scoped derivation | tests/contracts/auth-cut-conformance.test.ts |
| f2e1ad3 | validation-surface-touch | hard-freeze-violation | gate-c scan-454 registration: 0287 actor-class fixture users insert | scripts/gate-c-evidence-registry.ts |
| 0fbe939 | product-runtime-touch | hard-freeze-violation | 0287 actor-class unclassified-provenance repair (certification-blocking, adjudication lane-evidence/cto/adjudication-0225-728) | db/migrations/0287_actor_class_unclassified_provenance.sql<br>tests/unit/auth-control-plane-foundation.test.ts |
| 7ba582a | product-runtime-touch | hard-freeze-violation | m | lib/actions/financial-scenarios.ts<br>lib/finance/scenario-store.ts<br>tests/unit/financial-scenarios.test.ts |
| 1000748 | product-runtime-touch | hard-freeze-violation | m | app/api/audit/export/route.ts<br>app/api/reports/ancillary/route.ts<br>lib/auth/api-guard.ts |
| c551940 | product-runtime-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into devin/phase11-ancillary-election-consent | lib/auth/guard.ts<br>lib/auth/session.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 33 | 33 | 32 | 1 | 0 | 0 |
| 6h | 113 | 18.83 | 108 | 4 | 1 | 0 |
| 24h | 483 | 20.13 | 460 | 10 | 12 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 13m | 13m | 2026-12-29T11:02:39.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 2m | 2m | 2026-12-29T11:13:51.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | idle | 1h 25m | 1h 26m | 2026-12-29T09:50:07.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 3m | 3m | 2026-12-29T11:12:26.000Z | sessions-db | round-scabiosa | — |
| arman | active | 10m | 10m | 2026-12-29T11:05:47.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 1m | 1m | 2026-12-29T11:14:17.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 12m | 12m | 2026-12-29T11:03:34.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 11m | 11m | 2026-12-29T11:04:38.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-29T11:15:21.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 9m | 9m | 2026-12-29T11:06:47.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 5m | 5m | 2026-12-29T11:10:31.000Z | sessions-db | adjoining-fanatic | — |
| compliance | idle | 1h 18m | 1h 18m | 2026-12-29T09:57:26.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 9h 12m | n/a | 2026-12-29T02:03:34.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 4m | 4m | 2026-12-29T11:11:45.000Z | sessions-db | silk-field | — |
| data-analyst | active | 14m | 24m | 2026-12-29T11:01:21.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 1m | 1m | 2026-12-29T11:14:33.000Z | sessions-db | uttermost-sail | — |
| gino | active | 9m | 9m | 2026-12-29T11:06:52.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 2m | 2m | 2026-12-29T11:13:26.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 0m | 0m | 2026-12-29T11:15:18.000Z | sessions-db | necessary-chord | — |
| metric | active | 8m | 8m | 2026-12-29T11:07:35.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 11d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 12d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 3m | 3m | 2026-12-29T11:13:01.000Z | sessions-db | repeated-petalite | — |
| pat | active | 14m | 25m | 2026-12-29T11:01:21.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 5d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 10m | 10m | 2026-12-29T11:05:48.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 8m | 8m | 2026-12-29T11:07:24.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | idle (expected-idle) | 54m | 54m | 2026-12-29T10:21:28.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 8m | 8m | 2026-12-29T11:07:34.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 6m | 6m | 2026-12-29T11:09:47.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 0m | n/a | 2026-12-29T11:15:13.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 0m | 0m | 2026-12-29T11:15:25.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | idle | 24m | 24m | 2026-12-29T10:51:48.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 5m | 2026-12-29T11:16:04.731Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 0m | 0m | 2026-12-29T11:15:51.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 0m | 0m | 2026-12-29T11:15:39.000Z | sessions-db | diamond-brand | — |
| viktor | active | 14m | 20m | 2026-12-29T11:01:21.000Z | evidence-commit | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
