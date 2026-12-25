# SWARM BOT fleet lane health — 2026-12-25T19:26:07.497Z

Branch: `devin/phase11-ancillary-election-consent` at `908b688306cb`. Sessions DB: `C:\Users\scara\AppData\Roaming\devin\cli\sessions.db` (30 fleet sessions).
Lane states: **26 active** / **5 idle** / **4 dead** / **0 no-signal**. Idle >20m; dead >120m.

## Freeze-window compliance
- Status: **attention-required** (window active)
- Opened: 2026-12-17T05:00:00.000Z by `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- HARD FREEZE: effective 2026-12-17T09:00:00.000Z by `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`; total product-surface freeze includes `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, and any non-lane-evidence content asserting certification status; purely descriptive prose docs remain unrestricted
- Unratified/hard-freeze product/validation touches: **22** (hard-freeze violations: **20**); batch-adjudicated items pending batch action/review: **0**; adjudicated procedural/conditional exceptions still requiring attention: **0**; ratified exemptions: a5c405a, efb1611, 277f153, 4ce7e70
| Commit | Class | Freeze status | Subject | Product files |
|---|---|---|---|---|
| f970d5f | product-runtime-touch | hard-freeze-violation | Merge pull request #167 — TMS adapter contract: provenance-by-type ingestion envelopes (round-5) | lib/integrations/tms/adapter.ts<br>lib/integrations/tms/synthetic-fixture.ts<br>tests/unit/tms-adapter.test.ts |
| ddaae19 | product-runtime-touch | hard-freeze-violation | Merge pull request #168 — ingestion receipt ledger: control-total refusal, idempotent re-import, append-only receipts (round-5) | db/migrations/0260_integration_ingestion_receipt_ledger.sql<br>lib/integrations/ingestion-ledger.ts<br>tests/unit/contractor-signing-isolation.test.ts<br>tests/unit/ingestion-ledger.test.ts |
| 4eb4998 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | lib/integrations/eld/adapter.ts<br>lib/integrations/eld/staleness.ts<br>tests/unit/eld-adapter.test.ts |
| db92232 | validation-surface-touch | unratified-validation-touch | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/infra-validate.yml |
| f3f0b27 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/deploy.yml<br>tests/unit/document-storage-lifecycle.test.ts<br>tests/unit/storage-retention-wiring.test.ts<br>Dockerfile |
| c5853f1 | validation-surface-touch | unratified-validation-touch | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/infra-validate.yml |
| a106d91 | validation-surface-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/deploy.yml<br>tests/unit/deploy-act-ordering.test.ts<br>docs/DEPLOYMENT.md<br>deploy/scripts/deploy-ecs.sh<br>deploy/scripts/render-taskdef-revision.py |
| cdb5722 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | .github/workflows/ci.yml<br>lib/generated/migration-currency-manifest.ts<br>lib/migration-currency.ts<br>scripts/embed-migration-currency.ts<br>scripts/migration-currency-check.ts<br>tests/unit/migration-currency.test.ts |
| 89bcc6c | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | lib/staging-access.ts<br>scripts/attest-request-server-environment.ts<br>tests/unit/staging-access-control.test.ts<br>build/legal-validation.json<br>docs/PHASE13_BACKUP_CUSTODY_SEPARATION.md<br>docs/PHASE13_STAGING_ACCESS_CONTROL.md<br>docs/PHASE13_STAGING_DEPLOYMENT.md<br>infra/terraform/modules/aws-backup-custody/main.tf<br>infra/terraform/modules/aws-backup-custody/variables.tf<br>proxy.ts |
| f536e7e | non-product-other | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | docs/PHASE13_ACTOR_LANE_CREDENTIAL_CUSTODY.md<br>docs/PHASE13_BACKUP_CUSTODY_SEPARATION.md<br>AGENTS.md<br>infra/terraform/environments/production/main.tf<br>infra/terraform/environments/staging-aws/main.tf<br>infra/terraform/environments/validation/main.tf<br>infra/terraform/modules/aws-backup-custody/main.tf<br>infra/terraform/modules/aws-backup-custody/variables.tf<br>infra/terraform/modules/aws-compute/main.tf<br>infra/terraform/modules/aws-compute/variables.tf<br>infra/terraform/modules/aws-security/main.tf<br>infra/terraform/modules/aws-security/outputs.tf |
| 5324023 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | lib/audit.ts<br>lib/auth/token-issuance.ts<br>lib/observability.ts<br>lib/storage.ts<br>scripts/migrate.ts<br>tests/unit/observability.test.ts<br>docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv |
| 6c5c143 | product-runtime-touch | hard-freeze-violation | Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/phase11-ancillary-election-consent | app/(authenticated)/administration/page.tsx<br>app/(authenticated)/compliance/page.tsx<br>app/(authenticated)/dashboard/page.tsx<br>app/(authenticated)/integrations/page.tsx<br>app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx<br>app/(authenticated)/legal-workflows/[workflowId]/page.tsx<br>app/(authenticated)/performance/page.tsx<br>app/(authenticated)/settlements/page.tsx<br>app/portal/agreements/page.tsx<br>db/migrations/0249_reference_only_legal_manifest_eligibility.sql<br>db/migrations/0250_canonical_acquisition_evidence.sql<br>db/migrations/0251_financing_election_matrix_artifacts.sql<br>db/migrations/0252_execution_reconciliation_gate_decision_review_enforcement.sql<br>db/migrations/0253_privileged_action_step_up_mfa.sql<br>db/migrations/0254_contractor_signing_reconciliation_gate_alignment.sql<br>db/migrations/0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql<br>db/migrations/0256_step_up_policies_rls_matrix_contractor_narrowing.sql<br>db/migrations/0257_step_up_ceremony_guc_read_removal.sql<br>db/migrations/0258_synthetic_reconciliation_confirmation_ceremony.sql<br>db/migrations/0259_reconciliation_ceremony_organization_parameter.sql<br>lib/actions/admin-users.ts<br>lib/actions/contracts.ts<br>lib/actions/escrow.ts<br>lib/actions/financing-elections.ts<br>lib/actions/integrations.ts<br>lib/actions/legal-workflow.ts<br>lib/actions/lifecycle.ts<br>lib/actions/settlements.ts<br>lib/actions/step-up.ts<br>lib/audit-chain-verify.ts |

## Integration commit velocity
| Window | Commits | Commits/hour | Evidence-only | Validation-surface | Runtime-product | Other/metadata |
|---|---:|---:|---:|---:|---:|---:|
| 1h | 20 | 20 | 17 | 0 | 3 | 0 |
| 6h | 42 | 7 | 33 | 4 | 5 | 0 |
| 24h | 126 | 5.25 | 104 | 4 | 17 | 1 |

## Lane health
| Lane | State | Best age | Session age | Last activity | Source | Session | Assignment |
|---|---|---:|---:|---|---|---|---|
| alva | active | 0m | 0m | 2026-12-25T19:25:59.000Z | sessions-db | spot-expansion | CI-truth matrix/pin procedure verification |
| angel | active | 15m | 15m | 2026-12-25T19:10:11.000Z | sessions-db | mildly-darkness | CI-truth corroboration |
| anomaly-watcher | active | 10m | 10m | 2026-12-25T19:15:11.000Z | sessions-db | platinum-dedication | Continuous drift/integrity/freeze-window monitoring |
| ariel | idle | 20m | 20m | 2026-12-25T19:05:53.000Z | sessions-db | round-scabiosa | — |
| arman | active | 15m | 15m | 2026-12-25T19:10:19.000Z | sessions-db | lovely-fruitadens | — |
| arsen | active (expected-idle) | 0m | 0m | 2026-12-25T19:26:07.497Z | sessions-db | cyan-check | Migration reprovision doctrine empirical support; await next assignment |
| atlas | active | 12m | 12m | 2026-12-25T19:13:49.000Z | sessions-db | healthy-minnow | Repair SE-R3 containment and deterministic/hash-bound artifact resolution, then exact rerun |
| avatar | idle | 20m | 22m | 2026-12-25T19:05:36.000Z | evidence-commit | young-peace | Merge-train regression watch |
| ci-doctor | active | 7m | 7m | 2026-12-25T19:18:26.000Z | sessions-db | tough-cloche | Migration-list generator and Gate-C registry hash-only/range-tolerant migration under current doctrine |
| code-health | active | 8m | 8m | 2026-12-25T19:18:07.000Z | sessions-db | dune-protest | Close Gate-C indirect/global eval and alias/dataflow mutation residuals; hash-only migration only under pre-landing review |
| code-reaper | active | 19m | 19m | 2026-12-25T19:06:54.000Z | sessions-db | adjoining-fanatic | — |
| compliance | active | 0m | 0m | 2026-12-25T19:25:51.000Z | sessions-db | shimmering-bait | SEM-R1..R3 canon-fit findings registered; no legal regeneration |
| cto | active | 2m | n/a | 2026-12-25T19:23:40.000Z | evidence-commit | cloud/evidence-only | Must adjudicate freeze dispositions, settlement-test exception, final candidate/pin-tag authorization |
| dana | active | 11m | 11m | 2026-12-25T19:14:28.000Z | sessions-db | silk-field | — |
| data-analyst | active | 6m | 6m | 2026-12-25T19:20:03.000Z | sessions-db | oasis-petunia | CO baseline/provisional report corrections |
| devin-coach | idle | 22m | 22m | 2026-12-25T19:03:16.000Z | sessions-db | uttermost-sail | — |
| gino | active | 0m | 0m | 2026-12-25T19:26:06.000Z | sessions-db | showy-viola | Probe-matrix/stem-identity corroboration |
| latency-optimizer | active | 8m | 8m | 2026-12-25T19:18:06.000Z | sessions-db | precious-durian | Index-gap and CI runtime analysis, design first |
| metric | idle | 20m | 22m | 2026-12-25T19:05:36.000Z | evidence-commit | crocus-scallop | Heavy-validation database isolation/interference-exclusion witness inputs |
| noe | dead | 13h 57m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Co-CTO monitoring, validation evidence, scanner doctrine, exact-commit tracking |
| pablo | active | 16m | 16m | 2026-12-25T19:10:05.000Z | sessions-db | repeated-petalite | — |
| pat | active | 4m | 4m | 2026-12-25T19:22:04.000Z | sessions-db | foremost-balance | V5 conformance review |
| pluto | dead | 13h 57m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Independent review/probing; relay path to CTO while direct writes 403 |
| pr-shepherd | active | 2m | 3m | 2026-12-25T19:23:30.000Z | evidence-commit | pitch-cost | Orphan-PR close-comment preparation and convergence tracking, no direct closes |
| product-engineer | active (expected-idle) | 11m | 11m | 2026-12-25T19:14:31.000Z | sessions-db | palm-walkover | Product freeze makes idle state expected unless CTO assigns design-only work |
| qa-engineer | active (expected-idle) | 0m | 0m | 2026-12-25T19:25:49.000Z | sessions-db | tarry-whip | Seed/V5 fixture validation complete; await next assignment |
| release-tester | active | 19m | 19m | 2026-12-25T19:06:38.000Z | sessions-db | broad-march | Repair IVC authority legitimacy, semantic matrix validation, pre-refusal output emission; needs CTO retroactive disposition of `6ac16f7` |
| rob | active | 18m | 18m | 2026-12-25T19:07:48.000Z | sessions-db | cumbersome-fluorine | Compact verification relay; stale relative to current freeze-critical path |
| security-reviewer | dead | 13h 57m | n/a | 2026-12-25T05:28:18.000Z | evidence-commit | cloud/evidence-only | Security review/verdict relay |
| software-factory | active | 4m | 4m | 2026-12-25T19:21:51.000Z | sessions-db | humdrum-archeology | G1 hybrid-operating-model domain contracts, design first |
| space | active | 0m | 0m | 2026-12-25T19:26:07.000Z | sessions-db | vanilla-router | — |
| swarm-bot | active | 0m | 15m | 2026-12-25T19:26:07.497Z | monitor-process | tested-fernleaf | Fleet health/lane activity monitoring |
| technical-writer | idle | 20m | 21m | 2026-12-25T19:05:36.000Z | evidence-commit | achieved-apple | Traceability union repair plus architecture current-state documentation |
| transport-primary | dead | 27h 8m | n/a | 2026-12-24T16:18:00.000Z | heartbeat | cloud/evidence-only | — |
| viktor | active | 7m | 7m | 2026-12-25T19:18:40.000Z | sessions-db | deeply-mantis | Independent wave verification; note stale heavy-green caveat |

Method: sessions.db `sessions.last_activity_at` is the primary local liveness signal (`live_row_times` is available behind `--live-rows` but is intentionally not scanned every cycle because it is unindexed and host-expensive); lane-evidence commits/heartbeats are canon cross-checks and the only signal for cloud lanes. `last-activity` in JSON is the best observed signal, with per-source timestamps retained separately.
