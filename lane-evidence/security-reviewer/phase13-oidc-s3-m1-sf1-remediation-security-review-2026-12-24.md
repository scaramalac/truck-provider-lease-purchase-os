# Security review — OIDC-S3 / SF-1 / M-1 remediation delta — 2026-12-24

**Verdict: PARTIAL REMEDIATION PASS. OIDC-S3 IS NOT CLOSED AND REMAINS A PRE-DEPLOYMENT BLOCKER; SF-1 AND M-1 ARE POSITIVE REPAIRS. THE PROVISIONING HOLD IS UNCHANGED.**

Reviewed at canonical integration pin `6da6e6690ef5fc540080e4582e03d28f7a774278`, covering implementation commits `3c3c8fd91`, `5c58b10b8`, and `0843dc958` after the prior PAPER-1/PAPER-2 remediation review pin `9d99c5a432292640e37e7345ecece4def4d09a5d`. This is static canonical-byte review plus AWS documentation corroboration; no Terraform apply or AWS API execution occurred.

| Path | Git blob | Canonical content sha256 |
|---|---|---|
| `infra/terraform/modules/aws-bootstrap/main.tf` | `1d2f605ef6bfb1db87c6b0b89dbda3260bef7218` | `37f364eb3c4faf1abb1cd54d13653e2025f89f86cd9812f87140eddffd3162c3` |
| `infra/terraform/modules/aws-bootstrap/variables.tf` | `53de0d57e75c2b57880b03c133bcda3ee9bc5e28` | `8717a597147622d814bd3230d2b54a2db27c2c8c27451c0dae80e7e50c7fed39` |
| `infra/terraform/modules/aws-monitoring/main.tf` | `36811146948f4e0090ac08b78d1726a74cbbbd56` | `3002b19d72fd68e8ce2ae176ea246fdab758acb2132a2abffc7e7a695a87bda3` |
| `infra/terraform/environments/validation/main.tf` | `4919b1e69650cac132687261f3247b4318f65920` | `9b56833c7e4f2197e4746fcba2e738f43f501175337fa5a08ed202240a5f8fbc` |

## Positive repairs verified

### SF-1 validation-binding coherence — PASS

The validation root now instantiates the account-singleton bootstrap module with the real singleton prefix `lpos` rather than the impossible per-validation prefix (`infra/terraform/environments/validation/main.tf:87-98`). The comment accurately states the defect class: validating `validate-production-*` patterns proved a composition that can never exist. This is a truthful validation binding and directly addresses the SF-1 genus.

Boundary note: this makes the validation root even less suitable as an independently applyable isolated environment because it names real singleton bootstrap resources. That is acceptable only because the validation root is a contract/validation composition, not a second bootstrap application path. If it is ever intended to be applyable, this repair must be re-adjudicated.

### M-1 RDS event-publish principal — PASS at static composition tier

The alerts topic now grants `sns:Publish` to service principal `events.rds.amazonaws.com` rather than `rds.amazonaws.com` (`infra/terraform/modules/aws-monitoring/main.tf:45-63`). AWS RDS documentation independently confirms `events.rds.amazonaws.com` as the publishing principal for RDS event notifications. The topic is not SSE-KMS-enabled in the reviewed bytes (`infra/terraform/modules/aws-monitoring/main.tf:1-5`), so the encrypted-topic RDS publication complication does not apply here. `SourceAccount` scoping is present. This converts the RDS backup-failure subscription at `infra/terraform/modules/aws-monitoring/main.tf:184-193` from a dead permission path into a plausible static composition. Live publish evidence is still required after apply; static validation remains not evidence-of-function.

## OIDC-S3 — still OPEN / HIGH pre-deployment blocker, now partial rather than repaired

The repair improves environment specificity but does not satisfy the closure requirements already registered.

### What improved

- ECS service/cluster/task resources are no longer literally scoped to nonexistent `lpos-cluster`; they now expand per declared environment as `lpos-staging-cluster` and `lpos-production-cluster` (`infra/terraform/modules/aws-bootstrap/main.tf:72-87`).
- App execution/task `PassRole` patterns now include the environment infix, so they can match `lpos-staging-ecs-*` and `lpos-production-ecs-*` (`infra/terraform/modules/aws-bootstrap/main.tf:99-107`). The real app roles are indeed `${var.name_prefix}-ecs-execution` and `${var.name_prefix}-ecs-task` (`infra/terraform/modules/aws-compute/main.tf:85-115`).
- The environment list is explicit rather than a bare `lpos-*` match (`infra/terraform/modules/aws-bootstrap/variables.tf:18-21`).

### Why closure is still not authorized

1. **Migration roles remain outside PassRole authority.** The real migration roles are `${var.name_prefix}-migration-execution` and `${var.name_prefix}-migration-task` (`infra/terraform/modules/aws-compute/main.tf:279-310`), and the migration task definition consumes both (`infra/terraform/modules/aws-compute/main.tf:314-321`). The deploy role still passes only `${var.name_prefix}-<env>-ecs-*` (`infra/terraform/modules/aws-bootstrap/main.tf:99-107`). Therefore CI cannot register a migration task definition with the actual migration roles. If that exclusion is intentional because migration execution must remain human-controlled, the deployment design must say so and separate task-definition registration from execution authority; the bytes currently neither grant nor explicitly adjudicate the separation.
2. **ECR authority is still repository-wildcarded inside each environment.** The fallback pattern is `repository/${var.name_prefix}-${env}-*` (`infra/terraform/modules/aws-bootstrap/main.tf:64-69`), while the exact intended repositories are known and stable: `${var.name_prefix}-app` and `${var.name_prefix}-migration` (`infra/terraform/modules/aws-compute/main.tf:1-7`, `29-35`). The role cannot create repositories, so this is not unlimited ECR authority, but it is still not exact least privilege and contradicts the “explicit enumeration” claim.
3. **The same deploy role still spans staging and production.** `deploy_environments` defaults to both environments (`infra/terraform/modules/aws-bootstrap/variables.tf:18-21`), and the OIDC trust remains `environment:*`. The prior OIDC-S3 closure requirement preferred separate per-environment roles with exact `StringEquals` subjects, or else explicit owner adjudication plus byte-verifiable GitHub environment protection evidence. Neither appears in these bytes. The repair narrows resource names but does not close the cross-environment authority axis that made the surviving ECR edge security-relevant.
4. **No positive/negative environment-isolation evidence exists.** There is still no proof that staging cannot push or pass production resources, that production cannot pass migration roles unless explicitly authorized, or that wrong-environment deployment fails closed.

Accordingly, OIDC-S3 must remain open. The current state is better than the prior simultaneously-broken-and-overbroad state, but it is still a shared cross-environment deploy authority with incomplete migration composition and wildcarded repository scope.

## Open-register re-check at this pin

Mechanical re-checks at the reviewed pin confirm no closure bytes for the standing high-priority items:

- **CMP-S1 remains open:** zero `kms:Decrypt` grants exist under `infra/terraform/modules/aws-compute` or either real environment root, so encrypted Secrets Manager injection remains statically incomplete for both app and migration execution paths.
- **NET-S1/NET-S2 remain open:** zero `aws_flow_log` resources exist under `infra/terraform`; no new ingress filtering/WAF bytes landed in this delta.
- **PAPER-29 / APP_ENV remains open:** task definitions still set `NODE_ENV=production` but no `APP_ENV` binding appears in the compute module or real environment roots.
- **Master-breakglass enforced custody remains open:** the only machine handle remains the managed secret ARN output; no dedicated breakglass read role, use alarm, custody-register binding, approval path, or drill evidence exists.
- **Secret-read consumption controls remain open:** no new byte-level consumption inventory, alarm, or read-authority narrowness evidence landed in this delta.
- **PAPER-1/PAPER-30 noncircular tfstate custody remains open:** this delta does not alter bootstrap/state custody ordering.

## Required next repair slice

1. Decide the deploy-authority endstate explicitly: preferred separate staging/production deploy roles with exact OIDC subjects; otherwise file owner adjudication for the shared pilot role plus verifiable GitHub environment protections.
2. Scope ECR push to exact repository ARNs/names for app and migration in the authorized environment only.
3. Decide whether CI may register migration task definitions. If yes, pass exactly the migration execution/task roles and separately review who may invoke `RunTask`; if no, encode that boundary in the policy/runbook and keep migration task registration out of routine deployment.
4. Produce negative isolation evidence before provisioning: staging cannot affect production, production cannot use staging resources, and unauthorized migration-role passage fails.
5. Keep M-1/SF-1 in the regression inventory so future edits do not reintroduce the dead RDS principal or validation-of-an-impossible-composition pattern.

This artifact does not authorize provisioning, deployment activation, or closure of OIDC-S1/OIDC-S2/OIDC-S3. It only recognizes partial repair progress at the reviewed bytes.

— security-reviewer lane, operator seat, 2026-12-24
