# Phase 13 — Bootstrap Execution Runbook

Exact sequence for the first real infrastructure provisioning. NOTHING here runs until:
(1) owner approves itemized cost estimate (DR-3), (2) AWS account exists with root MFA (DR-5),
(3) budget alerts configured (checklist step 3), (4) bootstrap path chosen (DR-2).

Every step lists what it creates, what it costs, and how to verify. Monthly cost
figures are from the itemized estimate — the owner compares before approving.

## Step 0 — prerequisites verification (no cost, no changes)

```bash
aws sts get-caller-identity   # confirms which identity is executing
aws ce describe-anomaly-monitors 2>/dev/null || echo "cost explorer not yet enabled — enable in console first"
```
Verify: account id matches the owner-created account, region is us-east-1.

## Step 1 — terraform state backend (one-time, ~$0.01/mo)

The tfstate bucket is defined in aws-storage but cannot be created by terraform
until terraform has somewhere to put state — the bootstrap chicken-egg.
Resolution: create the state bucket + lockfile mechanism with local state first,
then migrate state into the bucket it created (standard terraform self-hosting pattern).

Exact commands are generated at execution time because they embed the account id.
Cost: pennies. Verify: `aws s3 ls` shows the bucket; versioning enabled.

## Step 2 — bootstrap module apply (OIDC + deploy role, $0/mo)

```
module.aws-bootstrap — creates:
  aws_iam_openid_connect_provider.github   (free)
  aws_iam_role.deploy                      (free)
  aws_iam_role.terraform_apply             (free, zero permissions)
```
Verify: `aws iam list-open-id-connect-providers` shows token.actions.githubusercontent.com.
Record the deploy role ARN — it becomes the GitHub secret AWS_DEPLOY_ROLE_ARN.
**This is the last step that uses the bootstrap credential.**

## Step 3 — delete bootstrap credential (owner checklist step 4 closure)

All further applies run through the GitHub Actions OIDC deploy/terraform-apply roles.
The temporary bootstrap IAM user is deleted per the owner checklist. Verify:
`aws iam list-users` no longer shows phase13-bootstrap.

## Step 4 — core infrastructure apply (~$55-75/mo fixed networking + database)

Order matters — dependencies flow network → security → data/storage/compute → monitoring/budgets:
```
module.network      — vpc, subnets, nat, sg chain      (~$33-36/mo nat + $7 ipv4)
module.security     — kms keys + secret shells         (~$4-6/mo)
module.data         — rds pg16 db.t4g.micro            (~$15/mo + $2-4 backups)
module.storage      — s3 documents + object lock       (~$1-2/mo)
module.compute      — ecr, ecs, alb                    (~$18-22/mo alb + $18/mo fargate)
module.monitoring   — alarms + sns                     (~$8-12/mo cloudwatch)
module.budgets      — alert ladder + anomaly           (free)
```
Verify per owner classification: this is Provider validation pending until
each service responds to its real verification probe.

## Step 5 — secrets population (controlled rotation procedure)

Secret shells exist empty. Values are populated through the controlled rotation
procedure (noe WS4 deliverable), never through terraform state. Database master
password rotates immediately into per-role credentials; bootstrap master credential
is retired. Verify: application connects using ONLY the app-runtime secret.

## Step 6 — database migration execution (controlled, migration_owner role)

The 248-migration chain executes against RDS via the migration lane —
the exact chain already verified applying clean on local pg16.
Verify: migration version matches canon tip; production isolation guard passes.

## Step 7 — first deployment + smoke (staging first, always)

Build exact-commit image → push to ECR → deploy to staging → smoke verification:
health 200, migration version match, error-rate baseline. Only then production.
Verify per owner scale: Staging verified BEFORE Production readiness verified.

## Rollback positions

Every step is reversible except one: object lock compliance retention on the
documents bucket cannot be shortened once objects are written (by design — legal
evidence immutability). Everything else destroys cleanly in reverse order.
Cost of a full teardown-and-rebuild rehearsal: under $5 in hourly charges.
