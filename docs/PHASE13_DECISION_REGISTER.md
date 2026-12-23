# Phase 13 — Management Decision Register (Deliverable 5)

Consolidated register of every decision phase 13 requires, its status, and its owner.
Status classes: DECIDED (owner authorization document), PENDING (awaiting owner),
ENGINEERING (delegated to implementation per owner authorization).

## DECIDED — from owner authorization document 2026-12-22

| # | Decision | Owner ruling |
|---|---|---|
| D1 | Cloud provider | AWS |
| D2 | Compute | ECS Fargate |
| D3 | Database | RDS PostgreSQL, db.t4g.micro Single-AZ at pilot |
| D4 | Region | us-east-1, single primary region |
| D5 | IaC | Terraform (OpenTofu-compatible) |
| D6 | Object storage | S3 private + Object Lock |
| D7 | Secrets | Secrets Manager + KMS from day one |
| D8 | CI/CD auth | GitHub Actions OIDC, no long-lived keys |
| D9 | Production domain | strata.truck-provider.com |
| D10 | Staging domain | staging.truck-provider.com |
| D11 | Forbidden domains | truckprovider.com, portal.*, lease.* — no purchases, no DNS/email/website changes |
| D12 | Budget | target $100–125/mo, max $150/mo; alerts at $50/75/100/125/150, email-only, no auto-actions |
| D13 | Recovery targets | DB RPO 5 min; app RTO 4 h; DB restore RTO 4 h; regional DR 24 h |
| D14 | Drills | monthly restore drills, quarterly DR rehearsals |
| D15 | Data policy | synthetic data exclusively during implementation and staging |
| D16 | MFA custody | arman-adjudicated versioned key custody design |
| D17 | Repo privacy | transition planned before cloud staging; never connect prod credentials to public repo |

## PENDING — awaiting owner (non-blocking; engineering proceeds around them)

| # | Decision | Options / recommendation | Blocking |
|---|---|---|---|
| DR-1 | GitHub Pro $4/mo for branch protection on private repo | Recommend yes — trivially worth it on a financial system | repo-flip hardening, not implementation |
| DR-2 | Bootstrap access path | A: temporary bootstrap IAM user, keys via Devin Secrets, deleted after; B: owner runs a few exact terraform applies personally | first apply only |
| DR-3 | Itemized cost estimate approval | docs/PHASE13_AWS_COST_ESTIMATE.md — re-verify in AWS Pricing Calculator, then approve/revise | all paid provisioning |
| DR-4 | Repo visibility flip timing | after gitleaks full-history scan green + DR-1 | cloud staging |
| DR-5 | AWS account creation + root MFA + budget alerts | owner checklist steps 1–3, ~50 min | everything cloud-side |
| DR-6 | ACM cert validation DNS rows | owner checklist step 6 — exact rows provided after cert request exists | HTTPS listener activation |
| DR-7 | Alert recipient email | which mailbox receives budget/health/anomaly alerts | monitoring activation |
| DR-8 | Automatic production deploys yes/no | pilot default: manual workflow_dispatch only | post-pilot cadence |
| DR-9 | Per-environment deploy roles vs single wildcard role | arman R1: pilot accepts wildcard constrained by GitHub environment protection; scaling-stage refinement to exact-match per-environment roles — registered, never a silent permanent shape | post-pilot scaling |


## ENGINEERING — delegated, in progress or complete

| # | Decision | Status |
|---|---|---|
| E1 | VPC design: 3-tier subnets, no public data route, single-NAT pilot deviation | Implemented + locally validated |
| E2 | Security group chain alb→app→db least privilege, rules as separate resources | Implemented + locally validated (cycle caught + fixed by validation) |
| E3 | RDS pg16 forced SSL, KMS, 35-day PITR, deletion protection, ddl-only logging | Implemented + locally validated |
| E4 | ECR immutable + scan-on-push, 20-image retention | Implemented + locally validated |
| E5 | ECS Fargate circuit-breaker rollback, readonly root fs, execution/task role separation | Implemented + locally validated |
| E6 | KMS four-key separation: data/documents/secrets/mfa-custody | Implemented + locally validated |
| E7 | Secret shells with zero values in terraform state | Implemented + locally validated |
| E8 | S3 documents COMPLIANCE object lock 1 yr, glacier-ir lifecycle | Implemented + locally validated |
| E9 | Budgets 5-threshold email-only ladder + anomaly detection $10 floor | Implemented + locally validated |
| E10 | Monitoring alert set: ecs/alb/rds/error-rate — inform never auto-act | Implemented + locally validated |
| E11 | Dockerfile multi-stage non-root stateless | Implemented; docker-build verification in progress |
| E12 | Deploy workflow OIDC skeleton, manual-dispatch at pilot | Implemented; inert until bootstrap |
| E13 | terraform validate in CI on infra paths | Implemented; first CI run pending |
