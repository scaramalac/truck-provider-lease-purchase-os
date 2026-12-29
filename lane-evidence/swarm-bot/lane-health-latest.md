# SWARM BOT fleet lane health — 2026-12-29T10:51:04.459Z

Branch: `devin/phase11-ancillary-election-consent` at `c26397236742`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **28 active** / **5 idle** / **3 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **22** (hard-freeze violations: **22**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| e48668e | validation-surface-touch | hard-freeze-violation | corruption scan: worker-output corruption detection as CI lint stratum — four byte-exact species tests, hermetic git-tree inputs, mutation-verified | .github/workflows/ci.yml<br>scripts/corruption-scan.ts |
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
| 1h | 43 | 43 | 41 | 1 | 1 | 0 |
| 6h | 100 | 16.67 | 95 | 4 | 1 | 0 |
| 24h | 480 | 20 | 457 | 10 | 12 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | idle | 1h 2m | 1h 12m | 2026-12-29T09:48:54.000Z | evidence-commit | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 7m | 7m | 2026-12-29T10:43:32.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | idle | 1h | 1h 1m | 2026-12-29T09:50:07.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 2m | 2m | 2026-12-29T10:48:32.000Z | sessions-db | round-scabiosa | — |
| arman | active | 4m | 6m | 2026-12-29T10:46:37.000Z | evidence-commit | lovely-fruitadens | — |
| arsen | active (expected-idle) | 0m | 0m | 2026-12-29T10:50:05.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 0m | 0m | 2026-12-29T10:50:51.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 4m | 8m | 2026-12-29T10:46:37.000Z | evidence-commit | young-peace | Merge-train regression watch |
| ci-doctor | active | 0m | 0m | 2026-12-29T10:50:14.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 8m | 8m | 2026-12-29T10:42:11.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 2m | 2m | 2026-12-29T10:49:01.000Z | sessions-db | adjoining-fanatic | — |
| compliance | idle | 53m | 53m | 2026-12-29T09:57:26.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 8h 47m | n/a | 2026-12-29T02:03:34.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 4m | 8m | 2026-12-29T10:46:37.000Z | evidence-commit | silk-field | — |
| data-analyst | active | 1m | 1m | 2026-12-29T10:49:42.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 1m | 1m | 2026-12-29T10:49:39.000Z | sessions-db | uttermost-sail | — |
| gino | active | 4m | 8m | 2026-12-29T10:46:37.000Z | evidence-commit | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 4m | 8m | 2026-12-29T10:46:37.000Z | evidence-commit | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | active | 2m | 2m | 2026-12-29T10:48:40.000Z | sessions-db | necessary-chord | — |
| metric | active | 2m | 2m | 2026-12-29T10:48:30.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 11d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 12d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 3m | 3m | 2026-12-29T10:47:55.000Z | sessions-db | repeated-petalite | — |
| pat | active | 0m | 0m | 2026-12-29T10:50:24.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 5d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 4m | 7m | 2026-12-29T10:46:37.000Z | evidence-commit | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | idle (expected-idle) | 1h 10m | 1h 10m | 2026-12-29T09:40:30.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | idle (expected-idle) | 29m | 29m | 2026-12-29T10:21:28.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 8m | 8m | 2026-12-29T10:42:47.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 6m | 6m | 2026-12-29T10:44:59.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | active | 4m | n/a | 2026-12-29T10:46:37.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 0m | 0m | 2026-12-29T10:50:33.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 0m | 0m | 2026-12-29T10:51:04.459Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 8m | 2026-12-29T10:51:04.459Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 4m | 8m | 2026-12-29T10:46:37.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 0m | 0m | 2026-12-29T10:51:04.459Z | sessions-db | diamond-brand | — |
| viktor | active | 0m | 0m | 2026-12-29T10:51:04.459Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
