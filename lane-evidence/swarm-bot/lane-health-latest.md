# SWARM BOT fleet lane health — 2026-12-29T09:06:05.404Z

Branch: `devin/phase11-ancillary-election-consent` at `5921554b7734`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **28 active** / **0 idle** / **8 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **28** (hard-freeze violations: **28**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| 060aefb | validation-surface-touch | hard-freeze-violation | scanner hermeticity H-1/H-2/H-4: git-tree-derived scan inputs + input census + residue positive control (mutation-verified) | scripts/gate-c-evidence-scan.ts<br>scripts/gate-c-positive-controls.ts<br>scripts/generate-gate-c-scan-artifact.ts |
| f7981d0 | validation-surface-touch | hard-freeze-violation | metric: daily-report machinery v2 — mechanical roster, merge separation, max-signal utilization, fleet-order detection, CO register repaired | scripts/daily-report.mjs |
| 3c62e07 | product-runtime-touch | hard-freeze-violation | Merge pull request #199 from scaramalac/devin/ap-w2-authority-provisioning | app/(authenticated)/lease-agreements/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>db/migrations/0268_financial_approval_corrective_delete.sql<br>db/migrations/0269_ledger_permission_provisioning.sql<br>db/migrations/0270_users_permission_provisioning.sql<br>db/migrations/0271_contractor_permission_provisioning.sql<br>db/migrations/0272_dispute_permission_provisioning.sql<br>db/migrations/0273_documents_permission_provisioning.sql<br>db/migrations/0274_legal_permission_provisioning.sql<br>db/migrations/0275_purchase_title_permission_provisioning.sql<br>db/migrations/0276_audit_read_scoped_permission_provisioning.sql<br>db/migrations/0277_dormant_approval_scope_retirement.sql<br>db/migrations/0278_equipment_permission_provisioning.sql<br>db/migrations/0279_enumeration_vacuum_wave_completion.sql<br>db/migrations/0280_performance_dispute_review_segregation.sql<br>lib/actions/ancillary.ts<br>lib/actions/contracts.ts<br>lib/actions/enforcement-errors.ts<br>lib/actions/escrow.ts<br>lib/actions/integrations.ts<br>scripts/gate-c-evidence-registry.ts<br>scripts/performance-seed.ts<br>scripts/seed.ts<br>scripts/simulate-lifecycle.ts<br>tests/e2e/ancillary-services.spec.ts<br>tests/e2e/auth-shell.spec.ts<br>tests/e2e/kpi-governance.spec.ts<br>tests/e2e/legal-documents.spec.ts<br>tests/e2e/legal-signing.spec.ts<br>tests/e2e/legal-workflows.spec.ts |
| 5ec3177 | validation-surface-touch | hard-freeze-violation | cut-conformance: align login actor_hint expectation with 0287 org-scoped derivation | tests/contracts/auth-cut-conformance.test.ts |
| f2e1ad3 | validation-surface-touch | hard-freeze-violation | gate-c scan-454 registration: 0287 actor-class fixture users insert | scripts/gate-c-evidence-registry.ts |
| 0fbe939 | product-runtime-touch | hard-freeze-violation | 0287 actor-class unclassified-provenance repair (certification-blocking, adjudication lane-evidence/cto/adjudication-0225-728) | db/migrations/0287_actor_class_unclassified_provenance.sql<br>tests/unit/auth-control-plane-foundation.test.ts |
| 7ba582a | product-runtime-touch | hard-freeze-violation | m | lib/actions/financial-scenarios.ts<br>lib/finance/scenario-store.ts<br>tests/unit/financial-scenarios.test.ts |
| 1000748 | product-runtime-touch | hard-freeze-violation | m | app/api/audit/export/route.ts<br>app/api/reports/ancillary/route.ts<br>lib/auth/api-guard.ts |
| c551940 | product-runtime-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into devin/phase11-ancillary-election-consent | lib/auth/guard.ts<br>lib/auth/session.ts |
| 3914ae7 | validation-surface-touch | hard-freeze-violation | gate-c matrix re-pin round 2: pure line drift from wave-9/10 fixture arrangements (floor -1 from lambda retirement, ancillary-charge +5 from characterization-document arrangement, settlement-permission +1 from mirror line); call surface and arrangement semantics unchanged — 26/26 green on merged estate | scripts/gate-c-parameter-matrix.ts |
| 46b9dca | product-runtime-touch | hard-freeze-violation | Merge branch 'devin/phase11-ancillary-election-consent' of https://github.com/scaramalac/truck-provider-lease-purchase-os into devin/phase11-ancillary-election-consent | app/api/audit/export/route.ts<br>scripts/gate-c-parameter-matrix.ts<br>tests/unit/admin-optimistic-concurrency.test.ts<br>tests/unit/ancillary-charge-permission-boundary.test.ts<br>tests/unit/ancillary-settlement-cycle.test.ts<br>tests/unit/escrow-permission-boundary.test.ts<br>tests/unit/export-governance-wiring.test.ts<br>tests/unit/helpers.ts<br>tests/unit/settlement-floor-lifecycle-actions.test.ts<br>tests/unit/settlement-permission-boundary.test.ts |
| 9856e4f | product-runtime-touch | hard-freeze-violation | fixture-plane repair wave-8: final 4 censused suites green — inventory registrations completed, performance unknown-code fallback repaired, verified-render idiom pinned | app/(authenticated)/performance/page.tsx<br>lib/audit-evidence-read-inventory.ts<br>tests/unit/audit-evidence-read-inventory.test.ts<br>tests/unit/export-governance-wiring.test.ts<br>tests/unit/feedback-seam-coherence.test.ts<br>tests/unit/request-system-credential-inventory.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 18 | 18 | 17 | 1 | 0 | 0 |
| 6h | 42 | 7 | 40 | 2 | 0 | 0 |
| 24h | 521 | 21.71 | 492 | 8 | 20 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | dead | 14h 52m | 14h 52m | 2026-12-28T18:13:54.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 0m | 0m | 2026-12-29T09:06:05.404Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | dead | 15h 5m | 15h 5m | 2026-12-28T18:01:00.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 12m | 19m | 2026-12-29T08:53:39.000Z | evidence-commit | round-scabiosa | — |
| arman | active | 12m | 13m | 2026-12-29T08:53:39.000Z | evidence-commit | lovely-fruitadens | — |
| arsen | active (expected-idle) | 12m | 15m | 2026-12-29T08:53:39.000Z | evidence-commit | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-29T09:05:31.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 10m | 10m | 2026-12-29T08:55:11.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 5m | 5m | 2026-12-29T09:00:48.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 0m | 0m | 2026-12-29T09:05:28.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 9m | 9m | 2026-12-29T08:56:08.000Z | sessions-db | adjoining-fanatic | — |
| compliance | dead | 14h 49m | 14h 49m | 2026-12-28T18:16:54.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 7h 2m | n/a | 2026-12-29T02:03:34.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 1m | 1m | 2026-12-29T09:04:43.000Z | sessions-db | silk-field | — |
| data-analyst | active | 12m | 15m | 2026-12-29T08:53:39.000Z | evidence-commit | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 13m | 13m | 2026-12-29T08:52:41.000Z | sessions-db | uttermost-sail | — |
| gino | active | 1m | 1m | 2026-12-29T09:05:03.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 0m | 0m | 2026-12-29T09:05:44.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 0m | 0m | 2026-12-29T09:06:05.404Z | sessions-db | necessary-chord | — |
| metric | active | 8m | 8m | 2026-12-29T08:57:12.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 11d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 12d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 11m | 11m | 2026-12-29T08:54:47.000Z | sessions-db | repeated-petalite | — |
| pat | active | 12m | 19m | 2026-12-29T08:53:39.000Z | evidence-commit | foremost-balance | V5 conformance review |
| pluto | dead | 5d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 11m | 11m | 2026-12-29T08:54:19.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | dead (expected-idle) | 5h 7m | 14h 48m | 2026-12-29T03:58:50.000Z | evidence-commit | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | dead (expected-idle) | 15h 9m | 15h 9m | 2026-12-28T17:57:02.000Z | evidence-commit | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 9m | 9m | 2026-12-29T08:56:56.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 12m | 12m | 2026-12-29T08:54:05.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 12m | n/a | 2026-12-29T08:53:39.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 0m | 0m | 2026-12-29T09:05:59.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 0m | 0m | 2026-12-29T09:05:36.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 0m | 2026-12-29T09:06:05.404Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 0m | 0m | 2026-12-29T09:05:45.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 0m | 0m | 2026-12-29T09:05:15.000Z | sessions-db | diamond-brand | — |
| viktor | active | 9m | 9m | 2026-12-29T08:56:28.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
