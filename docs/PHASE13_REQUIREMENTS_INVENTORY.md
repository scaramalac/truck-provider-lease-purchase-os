# Phase 13 — Requirements Inventory and Status Tracking

Owner-mandated per-requirement status inventory. Status classes per owner directive:
Not started / Designed / Implemented / Locally validated / Independently validated /
Provider validation pending / Management approval pending / Staging verified /
Production readiness verified / Blocked.

Rules enforced here: documentation or design completion is never classified as operational
implementation; local testing is never classified as cloud deployment; untested AWS
functionality is never represented as verified.

Last updated: 2027-01-01 — RTM drift repair against current implementation bytes; initial inventory created 2026-12-22 ~14:45 PT.

## 1. Compute and application hosting

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 1.1 | ECS Fargate service, stateless app containers | Locally validated | modules/aws-compute, terraform validate green; never applied |
| 1.2 | Immutable exact-commit image tags in ECR | Locally validated | ecr image_tag_mutability=IMMUTABLE |
| 1.3 | Image scan-on-push | Locally validated | ecr scanning config |
| 1.4 | Circuit-breaker deployment with auto-rollback | Locally validated | ecs deployment_circuit_breaker |
| 1.5 | Dockerfile production build | Locally validated | docker build PASS end-to-end; container boots production mode (mirror-substituted base due to docker hub rate limit — same image content) |
| 1.6 | Health endpoint for ALB target health | Locally validated | /api/health → 200 {"status":"ok"} in production-mode container against migrated pg16; endpoint did not exist before container smoke — integration finding caught by verification |
| 1.7 | Graceful shutdown / connection draining | Implemented | deregistration_delay 30s; in-app drain behavior needs verification |
| 1.8 | Non-root container, readonly root fs | Locally validated | taskdef readonlyRootFilesystem, Dockerfile USER app |

## 2. Database

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 2.1 | RDS PostgreSQL 16 matching migration chain | Locally validated | modules/aws-data engine_version 16 |
| 2.2 | db.t4g.micro Single-AZ pilot tier | Locally validated | owner directive; instance_class default |
| 2.3 | Forced SSL | Locally validated | parameter group rds.force_ssl=1 |
| 2.4 | KMS encryption at rest | Locally validated | kms_key_id wired |
| 2.5 | PITR 35-day retention | Locally validated | backup_retention_period 35 |
| 2.6 | Deletion protection + final snapshot | Locally validated | deletion_protection, skip_final_snapshot=false |
| 2.7 | No public accessibility, data-tier subnets only | Locally validated | publicly_accessible=false, no-egress data subnets |
| 2.8 | DDL-only statement logging (no financial values in logs) | Locally validated | log_statement=ddl |
| 2.9 | Migration chain execution against RDS-compatible pg16 | Locally validated | current tree carries 300 migration files; migration-list synchronization reports 300 conformant migrations and CI executes `npm run db:migrate` twice against postgres:16-alpine; app boots production mode against the migrated pg16 result; RDS-specific parameter validation still pending provider validation |
| 2.10 | Five role separation (app_runtime/migration_owner/backup/reporting/breakglass) | Designed | architecture doc; role provisioning SQL not yet written |

## 3. Networking

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 3.1 | VPC 3-tier subnet design across 2 AZs | Locally validated | modules/aws-network validate green |
| 3.2 | No internet route from data tier | Locally validated | data route table has no NAT/IGW route |
| 3.3 | Least-privilege SG chain alb→app→db | Locally validated | separate rule resources; cycle caught and fixed |
| 3.4 | Single-NAT pilot cost deviation documented | Locally validated | var.single_nat, architecture doc |
| 3.5 | ALB TLS 1.3 termination with ACM cert | Implemented | listener wired; certificate_arn empty until validation — Provider validation pending |
| 3.6 | strata.truck-provider.com DNS | Not started | owner checklist step 6 — WAIT until cert exists |

## 4. Secrets, keys, identity

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 4.1 | Secrets Manager + KMS from day one | Locally validated | modules/aws-security |
| 4.2 | Four-key separation data/documents/secrets/mfa-custody | Locally validated | per arman adjudication |
| 4.3 | Zero secret values in terraform state | Locally validated | secret shells only, values via controlled rotation |
| 4.4 | Independent session/webhook signing secrets | Locally validated | per owner directive |
| 4.5 | MFA custody envelope encryption versioned keys | Locally validated | mfa-custody key + secret shell; app integration not wired |
| 4.6 | OIDC deploy role, no long-lived keys | Designed | deploy.yml references role; role itself created at bootstrap — Not started |
| 4.7 | IAM execution/task role separation | Locally validated | modules/aws-compute |
| 4.8 | Root account MFA + breakglass procedures | Not started | owner checklist step 2 — owner action |

## 5. Storage and document security

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 5.1 | S3 private + Object Lock | Locally validated | COMPLIANCE mode 1yr default retention |
| 5.2 | Versioning + glacier lifecycle | Locally validated | modules/aws-storage |
| 5.3 | Public access fully blocked | Locally validated | public_access_block all four |
| 5.4 | Application integration with document bucket | Locally validated | `lib/storage.ts` selects the `s3_private_documents` backend through `lib/object-storage-s3.ts`; `tests/unit/document-storage-s3.test.ts` (361 lines) covers write/read/retention-at-commit/cleanup/fail-closed backend selection; no provider bucket is provisioned and live AWS validation remains pending |
| 5.5 | tfstate backend bucket + locking | Locally validated | bucket module; backend wiring at bootstrap |

## 6. Monitoring, alerting, incident management

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 6.1 | Budget alerts $50/75/100/125/150 email-only | Locally validated | modules/aws-budgets; no auto-actions per owner |
| 6.2 | Cost anomaly detection | Locally validated | ce anomaly monitor $10 floor |
| 6.3 | ECS/ALB/RDS health alarm set | Locally validated | modules/aws-monitoring |
| 6.4 | Application error-rate alarm | Locally validated | ERROR log metric filter |
| 6.5 | Alert recipient email configured | Not started | DR-7 owner decision |
| 6.6 | Incident runbooks | Designed | `docs/PHASE13_INCIDENT_RUNBOOKS.md` carries nine alarm-bound runbooks (RB-1 through RB-6 plus three RB-7-series entries); alarms remain unprovisioned and no operational drill evidence exists |
| 6.7 | Status page / status subdomain | Not started | reserved, post-pilot |

## 6b. Audit and evidence trail

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 6b.1 | CloudTrail multi-region with log-file validation | Locally validated | modules/aws-cloudtrail validate green — arman decorative-audit finding closed same-day |
| 6b.2 | KMS data-event selectors (key-use audit — custody binding) | Locally validated | event selectors cover all four kms keys; data events invisible to default trails — specificity per arman adjudication |
| 6b.3 | S3 object-level audit on documents bucket | Locally validated | second event selector |
| 6b.4 | Dedicated audit bucket, glacier lifecycle, 7-year retention posture | Locally validated | force_destroy=false, integrity-separated from documents |
| 6b.5 | Key-use anomaly alerting wired to sns backbone | Locally validated | pre-baseline generous threshold honestly disclosed — metric WS6 tightens with measurement evidence |

## 7. Backup, restore, DR

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 7.1 | RPO 5 min automated backups | Locally validated | PITR 35d covers; verification drill pending |
| 7.2 | Monthly restore drills with evidence | Not started | angel WS7 — procedure + first drill after provisioning |
| 7.3 | Quarterly DR rehearsal | Not started | angel WS7 |
| 7.4 | Financial reconciliation as mandatory DR step | Designed | architecture doc DR workflow diagram |
| 7.5 | Cross-region DR 24h RTO | Not started | post-pilot per cost estimate |

## 8. CI/CD

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 8.1 | terraform validate in CI | Independently validated | first CI run success (6674dd686) — green in the real GitHub Actions environment, not just locally |
| 8.2 | Deploy workflow OIDC manual-dispatch | Implemented | deploy.yml inert until bootstrap |
| 8.3 | Post-deploy smoke verification | Designed | skeleton in deploy.yml |
| 8.4 | Migration execution governance in pipeline | Independently validated | alva byte-verified PASS + CTO execution verification (full chain completes in-container); operational enforcement of the one-off-task pattern belongs to ECS task wiring when it lands — honestly noted |

## 9. Application cloud-readiness

| Req | Requirement | Status | Evidence |
|---|---|---|---|
| 9.1 | App runs in container locally | Locally validated | production-mode boot PASS: zod env enforcement verified and boots clean against migrated pg16; negative-control smoke honestly records an open readiness-enforcement question because `/api/health` can return a content-free 200 against an unmigrated database rather than proving boot refusal |
| 9.2 | App connects to RDS via secrets-injected env | Independently validated | alva byte-verified PASS (mechanism genuine, zero secret values in bytes, honest inventory) + CTO execution verification; per-role lane bindings honestly deferred until roles exist |
| 9.3 | Document storage abstraction → S3 | Locally validated | PrivateObjectStorageBackend seam wired to the S3 adapter (`lib/storage.ts` + `lib/object-storage-s3.ts`) with unit coverage for bytes, retention, cleanup, and fail-closed production backend selection; live provider bucket validation remains pending |
| 9.4 | No Truck-Provider-specific hardcoding in infra | Locally validated | modules parameterized by name_prefix |
| 9.5 | Synthetic data only in staging | Standing constraint | enforced in all staging planning |

## 10. Governance gates (unchanged, owner confirmation)

| Req | Requirement | Status |
|---|---|---|
| 10.1 | No paid provisioning before owner approves itemized estimate | Management approval pending — DR-3 |
| 10.2 | Repo privacy flip before cloud staging | Management approval pending — DR-4 + gitleaks scan |
| 10.3 | No production credentials through Devin chat | Standing constraint — Devin Secrets only |
| 10.4 | Deployment ≠ activation | Standing constraint |
