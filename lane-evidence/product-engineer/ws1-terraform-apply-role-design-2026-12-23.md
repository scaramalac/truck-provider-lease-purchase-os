# WS1 — terraform_apply role least-privilege scoping design — product-engineer — 2026-12-23

Design-only work squarely within the freeze doctrine. The aws-bootstrap module ships
`aws_iam_role.terraform_apply` as a zero-permission placeholder with an explicit in-code note:
least-privilege scoping "is a design exercise of its own (needs the full resource inventory)."
The full resource inventory now exists (all nine modules reviewed). This is that design.
Classification: **Designed** — no implementation, adjudication-gated like all WS1 output.

## Design principles

1. **The role plans and applies infrastructure; it does not deploy applications** — the
   deploy/deploy-role separation already exists in aws-bootstrap and is preserved.
2. **Wildcard-free where the resource universe is enumerable; prefix-scoped wildcards where
   it is not.** All module resources are `${name_prefix}-`-named, which makes prefix scoping
   natural and tight.
3. **State access is the minimal kernel** — without it the role can do nothing; everything
   else is additive per module.
4. **IAM is the dangerous surface** — the role must create ecs execution/task roles
   (aws-compute) but must NOT gain general iam:* — and PassRole must be constrained.
5. **Deny-by-omission for destructive escalation paths**: no `iam:PutRolePolicy` on itself,
   no KMS key deletion/schedule beyond what modules declare, no object-lock bypass.

## Permission design by service (resource inventory-derived)

**State kernel (from the tfstate design):**
- s3:GetObject/PutObject/DeleteObject/ListBucket on `arn:aws:s3:::lpos-*-tfstate` + `/*` —
  DeleteObject required because terraform state replacement deletes old versions' referent;
  versioning makes this non-destructive. Locking is object-level (S3-native, no DynamoDB).
- kms:Encrypt/Decrypt/GenerateDataKey on the dedicated state key only.

**Network (aws-network):** ec2:*Vpc*,*Subnet*,*RouteTable*,*SecurityGroup*,*NatGateway*,
*Eip*,*VpcEndpoint* CRUD scoped `*` — EC2 does not support resource-level scoping on most
creation actions; honest note: this is the broadest grant and is intrinsic to VPC management.
Compensating control: CloudTrail data events + the role being assumable only by GitHub Actions
from the exact repo/environment.

**Security (aws-security):** kms:CreateKey,CreateAlias,PutKeyPolicy,ScheduleKeyDeletion +
Describe/Tag on `arn:aws:kms:*:ACCOUNT:key/*` (KMS keys are unnameable at creation — wildcard
is unavoidable; deletion window is 30 days so ScheduleKeyDeletion is recoverable);
secretsmanager:CreateSecret,PutSecretValue*,Tag/Untag,DeleteSecret scoped
`arn:aws:secretsmanager:*:ACCOUNT:secret:lpos-*` — PutSecretValue NOT included: values never
flow through terraform (design invariant); only shell metadata operations needed. Correction:
CreateSecret/DeleteSecret/UpdateSecret/TagResource suffice — no value-plane actions at all.

**Data (aws-data):** rds:CreateDBInstance,ModifyDBInstance,DeleteDBInstance,CreateDBSubnetGroup,
CreateDBParameterGroup + Describe*/List* scoped `arn:aws:rds:*:ACCOUNT:db:lpos-*` plus
subnet-group/param-group ARNs; random provider needs no IAM.

**Compute (aws-compute):** ecr:CreateRepository,PutLifecyclePolicy,TagResource scoped
`arn:aws:ecr:*:ACCOUNT:repository/lpos-*`; ecs:CreateCluster/CreateService/UpdateService/
RegisterTaskDefinition + Describe — cluster/service scoped `arn:aws:ecs:*:ACCOUNT:{cluster,service}/lpos-*`;
elasticloadbalancing CRUD on `arn:aws:elasticloadbalancing:*:ACCOUNT:loadbalancer/app/lpos-*`
+ listener/targetgroup ARNs; **the IAM surface**: iam:CreateRole,PutRolePolicy,AttachRolePolicy,
PassRole,TagRole scoped exactly `arn:aws:iam::ACCOUNT:role/lpos-ecs-*` with PassRole conditioned
`iam:PassedToService = ecs-tasks.amazonaws.com` (mirrors the deploy role's existing pattern);
logs:CreateLogGroup,PutRetentionPolicy on `arn:aws:logs:*:ACCOUNT:log-group:/ecs/lpos-*`.

**Storage (aws-storage):** s3 bucket-plane operations (CreateBucket,PutBucketVersioning,
PutEncryptionConfiguration,PutPublicAccessBlock,PutObjectLockConfiguration,PutLifecycleConfiguration)
scoped `arn:aws:s3:::lpos-*`. Object-plane NOT needed — terraform never writes objects.

**Monitoring/budgets/cloudtrail:** sns topic CRUD `arn:aws:sns:*:ACCOUNT:lpos-*`;
cloudwatch alarm/filter CRUD `*` (cloudwatch alarms lack arn-scoping on creation — honest note);
budgets:ModifyBudget/CreateBudget on the account budget namespace; cloudtrail:CreateTrail,
PutEventSelectors,StartLogging scoped `arn:aws:cloudtrail:*:ACCOUNT:trail/lpos-*`.

## Explicitly excluded (escalation paths)

- No iam actions on roles other than `lpos-ecs-*` — critically NOT on itself or the deploy role
- No secretsmanager value-plane actions
- No s3 object-plane actions on documents buckets (object-lock integrity)
- No account-level or organization-level anything
- No kms:DisableKey/DeleteAlias beyond module-declared lifecycle

## Bootstrap-application consequence

The role's policy cannot exist before the resource inventory exists — but the inventory is
static (module-defined), so the policy can be written now and attached in the same bootstrap
apply that creates the role. No circularity. Wave-2 ordering confirmed compatible.

## Verification posture when implemented

Static assertions: policy JSON parses; every Resource pattern either enumerates or is
prefix-scoped `lpos-*`; zero bare-`*` Resource entries except the two documented honest cases
(EC2 creation, CloudWatch alarms) each carrying a compensating-control comment. This artifact
IS the spec those assertions verify against.
