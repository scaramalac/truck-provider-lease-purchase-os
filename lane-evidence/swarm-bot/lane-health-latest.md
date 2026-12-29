# SWARM BOT fleet lane health — 2026-12-29T13:36:05.238Z

Branch: `devin/phase11-ancillary-election-consent` at `20d678a8a708`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (32 fleet sessions).
Lane states: **15 active** / **16 idle** / **5 dead** / **1 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **20** (hard-freeze violations: **20**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| e2fa8fd | validation-surface-touch | hard-freeze-violation | fix(metric): regression-of-repair — remove reintroduced host-specific v5-docs default | scripts/daily-report.mjs |
| 2882b30 | validation-surface-touch | hard-freeze-violation | scan-estate hermeticity: shared git-tree-inputs module + host-absolute-path-scan conversion (proof-of-pattern) | scripts/git-tree-inputs.ts<br>scripts/host-absolute-path-scan.ts |
| 23bce0c | validation-surface-touch | hard-freeze-violation | corruption scan self-reference repair: representation-escaped specimens — watcher does not exempt itself | scripts/corruption-scan.ts |
| 645982d | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'github/devin/phase11-ancillary-election-consent' into avatar/lane-work | .github/workflows/ci.yml<br>scripts/corruption-scan.ts |
| 28b0bc0 | product-runtime-touch | hard-freeze-violation | CO21-A species-1/2 repair: expiry-aware compliance status + verification age at all three render surfaces | app/(authenticated)/contractors/[id]/page.tsx<br>app/(authenticated)/contractors/page.tsx<br>app/portal/page.tsx<br>lib/compliance-display.ts<br>tests/unit/compliance-display.test.ts |
| 54d8b36 | validation-surface-touch | hard-freeze-violation | scanner hermeticity H-3: exclusion-list registry honesty — scan-input exclusions registered, justified, staleness-verified every scan, gating positive control (mutation-verified) | scripts/gate-c-evidence-scan.ts<br>scripts/gate-c-positive-controls.ts<br>scripts/generate-gate-c-scan-artifact.ts |
| 060aefb | validation-surface-touch | hard-freeze-violation | scanner hermeticity H-1/H-2/H-4: git-tree-derived scan inputs + input census + residue positive control (mutation-verified) | scripts/gate-c-evidence-scan.ts<br>scripts/gate-c-positive-controls.ts<br>scripts/generate-gate-c-scan-artifact.ts |
| f7981d0 | validation-surface-touch | hard-freeze-violation | metric: daily-report machinery v2 — mechanical roster, merge separation, max-signal utilization, fleet-order detection, CO register repaired | scripts/daily-report.mjs |
| 3c62e07 | product-runtime-touch | hard-freeze-violation | Merge pull request #199 from scaramalac/devin/ap-w2-authority-provisioning | app/(authenticated)/lease-agreements/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>db/migrations/0268_financial_approval_corrective_delete.sql<br>db/migrations/0269_ledger_permission_provisioning.sql<br>db/migrations/0270_users_permission_provisioning.sql<br>db/migrations/0271_contractor_permission_provisioning.sql<br>db/migrations/0272_dispute_permission_provisioning.sql<br>db/migrations/0273_documents_permission_provisioning.sql<br>db/migrations/0274_legal_permission_provisioning.sql<br>db/migrations/0275_purchase_title_permission_provisioning.sql<br>db/migrations/0276_audit_read_scoped_permission_provisioning.sql<br>db/migrations/0277_dormant_approval_scope_retirement.sql<br>db/migrations/0278_equipment_permission_provisioning.sql<br>db/migrations/0279_enumeration_vacuum_wave_completion.sql<br>db/migrations/0280_performance_dispute_review_segregation.sql<br>lib/actions/ancillary.ts<br>lib/actions/contracts.ts<br>lib/actions/enforcement-errors.ts<br>lib/actions/escrow.ts<br>lib/actions/integrations.ts<br>scripts/gate-c-evidence-registry.ts<br>scripts/performance-seed.ts<br>scripts/seed.ts<br>scripts/simulate-lifecycle.ts<br>tests/e2e/ancillary-services.spec.ts<br>tests/e2e/auth-shell.spec.ts<br>tests/e2e/kpi-governance.spec.ts<br>tests/e2e/legal-documents.spec.ts<br>tests/e2e/legal-signing.spec.ts<br>tests/e2e/legal-workflows.spec.ts |
| 5ec3177 | validation-surface-touch | hard-freeze-violation | cut-conformance: align login actor_hint expectation with 0287 org-scoped derivation | tests/contracts/auth-cut-conformance.test.ts |
| f2e1ad3 | validation-surface-touch | hard-freeze-violation | gate-c scan-454 registration: 0287 actor-class fixture users insert | scripts/gate-c-evidence-registry.ts |
| 0fbe939 | product-runtime-touch | hard-freeze-violation | 0287 actor-class unclassified-provenance repair (certification-blocking, adjudication lane-evidence/cto/adjudication-0225-728) | db/migrations/0287_actor_class_unclassified_provenance.sql<br>tests/unit/auth-control-plane-foundation.test.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 23 | 23 | 21 | 2 | 0 | 0 |
| 6h | 202 | 33.67 | 195 | 6 | 1 | 0 |
| 24h | 498 | 20.75 | 477 | 11 | 9 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | idle | 1h 26m | 1h 26m | 2026-12-29T12:09:27.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | idle | 21m | 21m | 2026-12-29T13:14:27.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | dead | 3h 45m | 3h 46m | 2026-12-29T09:50:07.000Z | evidence-commit | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | active | 0m | 0m | 2026-12-29T13:35:34.000Z | sessions-db | round-scabiosa | — |
| arman | active | 0m | 0m | 2026-12-29T13:36:05.238Z | sessions-db | lovely-fruitadens | — |
| arsen | idle (expected-idle) | 1h 16m | 1h 16m | 2026-12-29T12:19:18.000Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 14m | 14m | 2026-12-29T13:21:19.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | active | 2m | 2m | 2026-12-29T13:33:39.000Z | sessions-db | young-peace | Merge-train regression watch |
| ci-doctor | active | 1m | 1m | 2026-12-29T13:35:05.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 0m | 0m | 2026-12-29T13:35:10.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 7m | 7m | 2026-12-29T13:29:05.000Z | sessions-db | adjoining-fanatic | — |
| compliance | dead | 3h 38m | 3h 38m | 2026-12-29T09:57:26.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | dead | 11h 32m | n/a | 2026-12-29T02:03:34.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | idle | 1h 16m | 1h 16m | 2026-12-29T12:19:25.000Z | sessions-db | silk-field | — |
| data-analyst | idle | 1h 4m | 1h 4m | 2026-12-29T12:31:08.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | active | 0m | 0m | 2026-12-29T13:36:03.000Z | sessions-db | uttermost-sail | — |
| gino | active | 13m | 13m | 2026-12-29T13:22:23.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 15m | 15m | 2026-12-29T13:20:10.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| local-security-reviewer | idle | 24m | 24m | 2026-12-29T13:11:19.000Z | sessions-db | necessary-chord | — |
| metric | idle | 27m | 27m | 2026-12-29T13:08:32.000Z | sessions-db | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 11d | n/a | 2026-12-18T00:25:00.000Z | heartbeat | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| oc-fleet | no-signal | 12d | n/a | — | — | cloud/evidence-only | — |
| pablo | active | 1m | 1m | 2026-12-29T13:34:10.000Z | sessions-db | repeated-petalite | — |
| pat | idle | 1h 9m | 1h 9m | 2026-12-29T12:26:17.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 5d | n/a | 2026-12-24T03:32:00.000Z | heartbeat | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | idle | 27m | 27m | 2026-12-29T13:08:21.000Z | sessions-db | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | idle (expected-idle) | 1h 47m | 1h 47m | 2026-12-29T11:48:42.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | idle (expected-idle) | 1h 11m | 1h 11m | 2026-12-29T12:24:32.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 7m | 7m | 2026-12-29T13:28:31.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | idle | 1h 20m | 1h 20m | 2026-12-29T12:15:48.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | idle | 27m | n/a | 2026-12-29T13:08:28.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | idle | 1h 4m | 1h 4m | 2026-12-29T12:31:11.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | idle | 1h 5m | 1h 5m | 2026-12-29T12:30:31.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 7m | 2026-12-29T13:36:05.238Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | active | 9m | 9m | 2026-12-29T13:26:57.000Z | sessions-db | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | active | 1m | 1m | 2026-12-29T13:34:51.000Z | sessions-db | diamond-brand | — |
| viktor | idle | 1h 11m | 1h 11m | 2026-12-29T12:25:03.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
