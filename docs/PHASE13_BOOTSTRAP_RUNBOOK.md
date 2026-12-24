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
**Steps 3-6 still use the bootstrap credential** (see step 3 ordering repair — deletion is final).

## Step 3 — core infrastructure apply (~$55-75/mo fixed networking + database)

**Ordering repair (B-1, product-engineer 2026-12-24):** these applies run through the
bootstrap credential, NOT the OIDC roles. Byte-verified: the deploy role is
application-deploy-only (ecr/ecs, zero infrastructure permissions) and terraform_apply
is a zero-permission placeholder pending least-privilege scoping — neither can apply
infrastructure. Deleting the bootstrap credential before this step strands the operator
at exactly this point with no credential capable of executing it. Deletion is therefore
the FINAL mutating step (step 7), executed only after every apply and verification below
has completed. Implementing terraform_apply least-privilege scoping is tracked as future
work; until it lands, bootstrap-credential execution is the designed path, and its
exposure window is bounded by this runbook completing in one sitting.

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

### Alert-plane delivery verification (B-2 — mandatory gate, minutes)

M-1 proved the notification plane can be validate-green AND apply-green yet functionally
dead. Static analysis cannot prove delivery; therefore end-to-end proof happens exactly
once here, before the plane becomes load-bearing:
1. `aws cloudwatch set-alarm-state --alarm-name <any-applied-alarm> --state-value ALARM \
    --state-reason "bootstrap delivery verification"` (the API exists for exactly this testing)
2. Confirm the alert EMAIL arrives at the configured alert address (publish path:
   cloudwatch -> sns topic policy -> topic -> email subscription — the full chain M-1 broke)
3. Return the alarm to OK: same call with `--state-value OK`
Do not proceed to secrets population until the email is received. Cost: minutes. Value:
the difference between a verified notification plane and a repeat of M-1 discovered
during a real incident.

## Step 4 — secrets population (controlled rotation procedure)

Secret shells exist empty. Values are populated through the controlled rotation
procedure (noe WS4 deliverable), never through terraform state. Database master
password rotates immediately into per-role credentials; bootstrap master credential
is retired. Verify: application connects using ONLY the app-runtime secret.

## Step 5 — database migration execution (controlled, migration_owner role)

The 248-migration chain executes against RDS via the migration lane —
the exact chain already verified applying clean on local pg16.

**Execution infrastructure (D-1 repair):** the migration image publishes to the
immutable `lpos-migration` ECR repository (deploy.yml builds+pushes both targets);
execution is a controlled one-off ECS task — never the service, never at startup:

```
aws ecs run-task \
  --cluster <name_prefix>-cluster \
  --task-definition <name_prefix>-migration \
  --launch-type FARGATE \
  --network-configuration 'awsvpcConfiguration={
    subnets=[<app subnet ids>],
    securityGroups=[<app security group id>],
    assignPublicIp=DISABLED}'
```

The task definition injects `MIGRATION_DATABASE_URL` from the migration_owner secret
shell only — the runtime credential never enters the migration path. CloudWatch log
group `/ecs/<name_prefix>-migration` carries the execution transcript; confirm the
chain completes and the task exits 0 before proceeding.

Verify: migration version matches canon tip; production isolation guard passes.

## Step 6 — first deployment + smoke (staging first, always)

Build exact-commit image → push to ECR → deploy to staging → smoke verification:
health 200, migration version match, error-rate baseline. Only then production.
Verify per owner scale: Staging verified BEFORE Production readiness verified.

## Step 7 — delete bootstrap credential (owner checklist step 4 closure; FINAL mutating step)

Only now — after every apply, verification, and the alert-plane delivery gate above —
the temporary bootstrap IAM user is deleted per the owner checklist. Verify:
`aws iam list-users` no longer shows phase13-bootstrap.
From this point, application deploys run through the OIDC deploy role (its designed
scope). Infrastructure changes require either implementing terraform_apply scoping
(future work) or a temporary re-provisioned credential under the same controlled
procedure — never a standing credential.

## Rollback positions

Every step is reversible except one: object lock compliance retention on the
documents bucket cannot be shortened once objects are written (by design — legal
evidence immutability). Everything else destroys cleanly in reverse order.
Cost of a full teardown-and-rebuild rehearsal: under $5 in hourly charges.
