# Security-reviewer — PAPER-1/PAPER-2 remediation security review — 2026-12-24

**VERDICT: PARTIAL REMEDIATION PASS / NOT CLOSURE-READY. THE PROVISIONING HOLD IS UNCHANGED.**

The `af101d56b` remediation is a real security improvement: the plaintext-master-password-in-state defect is closed structurally, and environment-scoped naming closes the production/staging singleton-collision class inside the environment roots. But the same naming repair exposes a concrete deploy-authority composition defect not caught by the existing fold verification: **OIDC-S3 — the bootstrap deploy role's ECS/PassRole resource patterns no longer match the environment-scoped resources it is supposed to deploy, while its ECR pattern still spans both environments.** The result is simultaneously fail-closed for real deployment and still over-broad at the image-push edge. In addition, PAPER-1's circular tfstate-custody subfinding and the master-breakglass custody question remain open. This is not a clean provisioning package.

This review is independent byte verification of the remediation wave, not a re-approval of the whole paper-tier package. CMP-S1, NET-S1/NET-S2, APP_ENV/PAPER-29, OIDC-S1/OIDC-S2, and the other pre-existing holds remain exactly as stated in the two prior security-reviewer artifacts unless explicitly mentioned here.

## Exact review basis

Reviewed at canon commit `9d99c5a432292640e37e7345ecece4def4d09a5d`. The implementation bytes are those introduced by `af101d56b`; intervening commits are lane evidence only. Hashes are canonical git-blob content bytes (`git show`), not Windows working-tree CRLF bytes.

| Surface | Path | Git blob | Canonical content sha256 |
|---|---|---|---|
| data module | `infra/terraform/modules/aws-data/main.tf` | `a5aaf8991ba28e610ce270293ba27c53dd02dfa0` | `607aadaaf6822217fceaf15d0e440dcceef0133c921ab92f1e52ef141b9f570a` |
| data variables | `infra/terraform/modules/aws-data/variables.tf` | `c1bc30576403237fd8f545c75597f0852f73e248` | `4a34fe20136425b7dff69eb168e49b74b335902d5ef844bad4da23a1ca0b95ff` |
| data outputs | `infra/terraform/modules/aws-data/outputs.tf` | `7a2d1d020fa6f62439bfa1a9774647a3991f423b` | `1451d3d8ad4d3ece93ee43a24f4b50e9e07dfd1a342be29fe7377a1f56490a4b` |
| bootstrap | `infra/terraform/modules/aws-bootstrap/main.tf` | `fc21e9ef1b7cd4214e6f440675beb53a3417e1f3` | `69c281a0a1b33589551b1a5b9102a5c99c71cd3bb8a37ce254f9ee0603eeff50` |
| production root | `infra/terraform/environments/production/main.tf` | `aa79e919c8e80c7275eb0b4a5f2c58bbc05c1d11` | `451b6b2d9887d5ea6e0f6806f65aa6e4a4ea5da5b86b55d88952a8ddf44cd25e` |
| staging root | `infra/terraform/environments/staging-aws/main.tf` | `8c469a283e93499c8a8636f9601fc206123bc1a5` | `9f0974d4737031afcb58c905adf36295946570eb4225c6e4e4f76280701e90ff` |
| validation root | `infra/terraform/environments/validation/main.tf` | `9d1e0a1aed047f383c419bb8e67cb181077f081d` | `020562425f29f0d74975841691e5f080919e1091138397cb122c60f2e7afc67a` |
| deploy workflow | `.github/workflows/deploy.yml` | `69550b4ff92c33c43b458805d020944fbacd7333` | `bda2d26b37411cf2bd59aaeefb55935b716e1a3d290249ab83db2e7df6782110` |
| bootstrap runbook | `docs/PHASE13_BOOTSTRAP_RUNBOOK.md` | `191f4ab84169f9adc0786a5012c2e2448a40e494` | `508db9edd082c7cfc98c705cdb351aa0d8c3ed517a9f2fae2802c45378bd52ef` |

Mechanical checks at this pin:

- zero `master_password` occurrences remain in the production root, staging-aws root, validation root, or `aws-data` module;
- `manage_master_user_password = true` and `master_user_secret_kms_key_id` are present only in the intended RDS resource shape;
- beyond the ARN output itself, zero implementation bytes create a dedicated breakglass/master-secret read role, breakglass-use alarm, or custody-register binding;
- zero implementation bytes update the deploy role's ECS or PassRole resource patterns for the new environment prefixes;
- the deploy workflow still does not perform deployment: the ECS mutation remains an echo/comment, so OIDC-S3 is a pre-deployment blocker rather than a live outage.

No AWS API calls were made and no Terraform apply occurred.

---

## 1. PAPER-1 plaintext-state subfinding — CLOSED STRUCTURALLY

The repair adopts the stronger shape this lane endorsed rather than the weaker write-only-password fallback:

- `password = var.master_password` is gone; the RDS resource instead sets `manage_master_user_password = true` and `master_user_secret_kms_key_id = var.secrets_kms_key_arn` at `infra/terraform/modules/aws-data/main.tf:43-49`.
- The old `master_password` variable is deleted from `aws-data/variables.tf` and both real environment roots. Production/staging now carry only the explanatory comment at `production/main.tf:24-25` and `staging-aws/main.tf:24-25`.
- Both real roots pass the secrets-plane CMK explicitly into the data module at `production/main.tf:48-56` and `staging-aws/main.tf:48-56`; validation does the same.
- The output is only the managed secret ARN (`aws-data/outputs.tf:4-6`). The secret value is not a Terraform input, output, or resource argument.

That closes the decisive PAPER-1 plaintext-state mechanism by construction: there is no longer a database master password value for Terraform state or plan files to retain. The secret ARN in state is metadata, not credential material. This portion of the fold is correct.

### Binding residual P1-RDS-CMK — apply authority now has an exact cross-service permission requirement

AWS RDS documentation for Secrets Manager-managed master passwords states that the identity performing create/modify/restore must have `kms:DescribeKey`, `secretsmanager:CreateSecret`, and `secretsmanager:TagResource`; when a customer-managed key encrypts the managed secret, that identity must also have `kms:Decrypt`, `kms:GenerateDataKey`, and `kms:CreateGrant`; explicit rotation requires `secretsmanager:RotateSecret` (`https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-secrets-manager.html`). The current KMS key policy is account-delegation, so these are IAM-side requirements, not automatic consequences of the key resource existing.

This does not invalidate the repair. It does mean the future terraform-apply/bootstrap policy inventory must include this cross-service path deliberately and exactly, preferably with service/encryption-context constraints after rehearsal. The validation environment should witness managed-secret creation and controlled retrievability before production relies on it. Static `terraform validate` cannot prove this authorization composition.

---

## 2. PAPER-2 singleton-collision subfinding — CLOSED INSIDE ENVIRONMENT-ROOT RESOURCES

The collision mechanism is removed at the environment-resource tier:

- production uses `name_prefix = "lpos-production"` (`production/main.tf:27-30`);
- staging uses `name_prefix = "lpos-staging"` (`staging-aws/main.tf:27-30`);
- validation remains separate as `validate`;
- because modules consistently derive IAM roles, KMS aliases, RDS identifiers, ECS/ECR/ALB/log-group names, buckets, budgets, alarms, and trails from `var.name_prefix`, production and staging no longer compete for the same singleton names in those resources;
- the workflow now derives `lpos-${{ inputs.environment }}-app` and `lpos-${{ inputs.environment }}-migration` at `.github/workflows/deploy.yml:52-57`, matching the Terraform ECR names for the two declared workflow inputs.

The duplication of the environment segment in names such as `lpos-production/production/...` or `lpos-production-production-tfstate` is ugly but not a security defect; uniqueness is the security property. The closure boundary is important: bootstrap-level shared authorities are not per-environment resources and are analyzed separately below.

---

## 3. OIDC-S3 — HIGH / pre-deployment blocker — deploy-role resource patterns no longer compose with the environment-scoped resources, while ECR authority remains cross-environment

**This is a new finding introduced/exposed by the naming remediation. It is not closed by software-factory's otherwise accurate PAPER-1/PAPER-2 fold verification.**

### Evidence

Actual environment-scoped compute resources now include:

- cluster: `${var.name_prefix}-cluster`, therefore `lpos-production-cluster` or `lpos-staging-cluster` (`aws-compute/main.tf:65-72`);
- app execution/task roles: `${var.name_prefix}-ecs-execution` and `${var.name_prefix}-ecs-task` (`aws-compute/main.tf:85-89` and 111-115);
- migration execution/task roles: `${var.name_prefix}-migration-execution` and `${var.name_prefix}-migration-task` (`aws-compute/main.tf:279-310`).

The unchanged bootstrap deploy role still authorizes:

- ECR push to fallback pattern `arn:aws:ecr:*:*:repository/${var.name_prefix}-*`; with bootstrap prefix `lpos`, this is `repository/lpos-*` (`aws-bootstrap/main.tf:57-65`);
- ECS service/cluster/task access only under `${var.name_prefix}-cluster`, therefore literally `lpos-cluster` (`aws-bootstrap/main.tf:67-80`);
- `iam:PassRole` only on `arn:aws:iam::*:role/${var.name_prefix}-ecs-*`, therefore literally `role/lpos-ecs-*` (`aws-bootstrap/main.tf:91-99`).

Those patterns do not compose after the PAPER-2 rename:

1. `cluster/lpos-cluster` and `service/lpos-cluster/*` do not match `lpos-production-cluster` or `lpos-staging-cluster`; the deploy role cannot update either real service.
2. `role/lpos-ecs-*` does not match `lpos-production-ecs-execution`, `lpos-production-ecs-task`, or the staging equivalents; even if task-definition registration were wired, the deploy role could not pass the app roles.
3. The migration roles did not match the old pattern even before the rename: `lpos-migration-execution` and `lpos-migration-task` are not `lpos-ecs-*`. After the rename they are even further outside it. Any deployment design that expects CI to register/update the migration task definition is blocked too.
4. In contrast, `repository/lpos-*` still matches **both** `lpos-production-app`/`migration` and `lpos-staging-app`/`migration`. Thus the one permission that does continue to work is cross-environment. Combined with the unchanged `environment:*` trust, a workflow running in the staging GitHub environment can push production-named image repositories unless GitHub-side protections are perfect and independently verified.

### Security effect

This is the same composition-width class as the earlier infrastructure findings: Terraform validate can be green, the ECR build/push can appear to work, and the real deployment authority fails only at the later ECS/PassRole hop. Meanwhile the surviving working edge is broader than the intended environment boundary. Because deployment is still echo-only, this is not a live deployment failure. It is a hard pre-deployment blocker and a security-design contradiction in the remediation package.

### Required closure

Preferred closure, consistent with the already-registered OIDC endstate:

1. create separate per-environment deploy roles with exact `StringEquals` OIDC subjects for `environment:staging` and `environment:production`;
2. scope ECR permissions to the exact two repositories for that environment only;
3. scope ECS service/cluster/task permissions to the exact environment cluster/service naming;
4. scope `iam:PassRole` to the exact app execution/task roles and, only if CI is intended to update migration task definitions, the exact migration execution/task roles;
5. keep migration execution authority out of routine app deployment if the intended separation is human-controlled one-off execution; if CI must update the migration task definition, make that authority explicit and separately reviewed;
6. produce positive/negative evidence: staging cannot push or pass production resources; production cannot pass migration roles unless explicitly authorized; deployment fails closed on wrong environment.

If a shared pilot deploy role is temporarily retained instead, it requires explicit owner adjudication plus byte-verifiable GitHub environment protection evidence under OIDC-S1; even then, its resource patterns must be corrected so the role is not simultaneously ineffective at ECS and cross-environment at ECR.

---

## 4. PAPER-1 custody residuals — plaintext closure is not the whole custody closure

### 4.1 Circular tfstate custody remains open

The remediation removes the master-password value from state but does not redesign who creates/owns the tfstate bucket and key. Both real roots still leave the backend absent pending generated bootstrap configuration, while the environment roots themselves create the tfstate bucket/key. PAPER-1/PAPER-30 therefore remain open as to noncircular state custody even though the plaintext subfinding is closed.

### 4.2 “Breakglass-only” is currently a prose label, not an enforced custody boundary

The runbook correctly states that the managed master credential is breakglass-only from first boot (`docs/PHASE13_BOOTSTRAP_RUNBOOK.md:85-92`). But the implementation bytes create no dedicated breakglass read role, no named human/role custody binding, no master-secret-specific access alarm, and no machine-readable custody-register entry for the RDS-managed secret. The only new machine handle is the ARN output. General audit logging may record use, but audit is not authorization or alerting.

This does not reintroduce plaintext-in-state. It means the repair moves the highest-privilege database credential into a better custody substrate and then stops before enforcing who may ever read it. That remaining work belongs to PAPER-4/PAPER-28 style custody closure: exact read authority, approval/evidence path, alerting on use, rotation/retirement choreography, and inclusion in the custody register/drill inventory. Provisioning should not treat “breakglass-only” as enforced merely because the runbook says so.

---

## 5. LOW — repair-residue documentation/procedural contradictions remain

These do not change the positive structural closure, but they matter because the runbook is a controlled execution surface:

1. `aws-data/main.tf:1-2` still says production/staging share the `lpos` prefix; that is now false.
2. The runbook still says the migration image publishes to immutable `lpos-migration` (`docs/PHASE13_BOOTSTRAP_RUNBOOK.md:106-108`), while the actual names are now `lpos-staging-migration` and `lpos-production-migration`.
3. The commented deployment example still uses `--cluster lpos-cluster --service lpos-app` (`.github/workflows/deploy.yml:68`), names that no longer exist. It is currently only a comment, but it is exactly the kind of stale scaffold that gets copied during a pressured implementation repair.

Required cleanup is small and should ride with the OIDC-S3 correction rather than becoming divergent prose.

---

## Consolidated remediation disposition

| Item | Security-review disposition |
|---|---|
| PAPER-1 plaintext master password in state | **Closed structurally** by RDS-managed master password |
| PAPER-1 noncircular tfstate custody | **Open** — unchanged by this fold |
| PAPER-2 same-account singleton collisions inside environment roots | **Closed structurally** by environment-scoped prefixes |
| OIDC-S3 deploy-role/resource composition | **Open — HIGH pre-deployment blocker** |
| Master credential breakglass custody | **Open** — better substrate, but no enforced custody boundary yet |
| RDS/CMK cross-service apply authorization | **Binding validation/apply-role requirement** |
| CMP-S1, NET-S1/NET-S2, APP_ENV/PAPER-29, OIDC-S1/S2 | **Unchanged/open** as previously reviewed |

## Boundary

This artifact verifies exact bytes and their composition only. It does not claim that AWS will accept the managed-password configuration in the owner account, that GitHub environment protections exist, that any deploy or migration has run, or that secret custody procedures have executed. The correct posture remains **hold provisioning authority**. The PAPER-1/PAPER-2 wave is genuine progress, but OIDC-S3 must be repaired and the remaining custody/apply-role conditions must be closed or explicitly adjudicated before the package is implementation-ready.
