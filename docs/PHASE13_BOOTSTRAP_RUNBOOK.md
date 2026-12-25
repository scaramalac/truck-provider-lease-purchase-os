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
Resolution (phase-0, manual, outside terraform): the state bucket and its KMS key
are created by direct CLI in the owner session BEFORE any terraform init — they are
the custody root and must not be described by the state they protect (the circularity
defect: a bucket created by environment terraform is inside the blast radius of the
state it stores). These are documentation bytes, executed once by hand, never
terraform-managed — terraform only ever REFERENCES them in backend configuration.

```bash
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGION=us-east-1
BUCKET="lpos-tfstate-${ACCOUNT_ID}"

# phase-0a: dedicated tfstate custody key — separate from every environment key plane
aws kms create-key --description "lpos terraform state custody — phase-0 manual, outside terraform"   --query KeyMetadata.Arn --output text   # record as TFSTATE_KEY_ARN
aws kms create-alias --alias-name alias/lpos-tfstate --target-key-id <key-id-from-above>
aws kms enable-key-rotation --key-id <key-id-from-above>

# phase-0b: state bucket — versioned, encrypted under the custody key, fully private
aws s3api create-bucket --bucket "$BUCKET" --region "$REGION"   --create-bucket-configuration LocationConstraint="$REGION"
aws s3api put-bucket-versioning --bucket "$BUCKET"   --versioning-configuration Status=Enabled
aws s3api put-bucket-encryption --bucket "$BUCKET"   --server-side-encryption-configuration '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"aws:kms","KMSMasterKeyID":"'<key-id-from-above>'"},"BucketKeyEnabled":true}]}'
aws s3api put-public-access-block --bucket "$BUCKET"   --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

tfstate residual honesty: this design eliminates the credential-in-state defect
class (no plaintext secret values are ever written to state — the master credential
is provider-managed, application secrets are write-only shells populated outside
terraform). It does NOT make state sensitivity-free: state still carries resource
metadata, ARNs including secret ARNs, endpoint identifiers, and the account's
infrastructure shape. Backend encryption (the custody key above), access control,
and audit review of state access remain required controls — do not treat the
credential-class elimination as license to relax state custody.

Verify: `aws s3 ls` shows the bucket; `aws s3api get-bucket-versioning` shows Enabled;
the key alias exists. Then each environment root's backend block (added at execution
time, keyed per environment — `staging.tfstate` / `production.tfstate` objects in the
ONE bucket) points here. Historical note: aws-storage still carries a terraform-
managed tfstate bucket shape from before this adjudication — it is not part of the
executed path and its retirement is tracked separately; do not apply it as the state
backend, the circularity is exactly what this procedure exists to avoid.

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
procedure (noe WS4 deliverable), never through terraform state.

**Master password custody (PAPER-1 repair):** the RDS master credential is
provider-managed — generated by RDS itself, stored only in Secrets Manager encrypted
under the secrets-plane CMK, and never present in terraform state, plan files, or any
human-visible channel. There is no bootstrap password variable to supply or retire;
the rotation procedure READS the managed master secret (arn exposed as the data
module's `master_user_secret_arn` output) to provision per-role credentials, after
which the application connects using ONLY the app-runtime secret. The managed master
credential is breakglass-only from first boot.

Rotation posture, stated exactly:
- AWS-owned: the managed master secret rotates AUTOMATICALLY as part of the
  managed-password feature — RDS rotates it on its own schedule without operator
  action, and the rotation cannot be reconfigured while RDS manages the secret.
  No rotation procedure for the master credential is operator-executable; that is
  the point of the design — there is no human path that ever sees the value.
- Operator-owned: (a) the per-role application credentials provisioned FROM the
  master credential (app-runtime, migration, actor-lane roles) — rotated through
  the controlled rotation procedure; (b) breakglass read custody of the managed
  master secret — who may read it, under what incident authority, with what audit
  review; (c) the secrets-plane CMK policy guarding the managed secret; (d) the
  phase-0 tfstate custody key above.

**Environment-scoped naming (PAPER-2 repair):** every resource is prefixed
`lpos-production` / `lpos-staging` mechanically — control-plane and data-plane
singletons (IAM roles, KMS aliases, RDS identifiers, ECS/ECR/ALB, log groups) are
environment-unique by construction, so both roots plan and apply disjointly in the
same account/region. Verify in plan output: zero resource names lack the environment
segment.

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
