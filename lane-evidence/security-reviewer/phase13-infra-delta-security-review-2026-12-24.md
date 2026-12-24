# Security-reviewer — phase-13 post-pin infrastructure delta security review — 2026-12-24

**VERDICT: PASS-WITH-BINDING-CONDITIONS AT THE DELTA TIER; THE OVERALL PROVISIONING HOLD IS UNCHANGED.**

The post-`2120f9b2b` infrastructure delta contains several real security improvements: the migration credential-isolation repair is byte-correct on both least-privilege axes, the tfstate key-plane sharing defect is closed forward, the port-80 edge is honest redirect-only, and audit-plane self-mutation coverage improved. No new independent HIGH defect is minted here. But the delta also expands the blast radius of two already-open blockers: **CMP-S1 now unquestionably blocks the migration task as well as the app task**, and **NET-S1 now applies to the highest-database-authority migration lane**. **PAPER-1 remains live**: the fifth tfstate key isolates the state plane but does not remove the plaintext database master password from Terraform state, nor does it solve the noncircular bootstrap-custody problem.

This is a supplemental byte review, not a re-opening of every paper-tier finding. To avoid finding inflation, no new `DELTA-*` identifiers are created; every impact below folds into the existing IDs in `phase13-infra-surface-security-review-2026-12-24.md` and `phase13-paper-tier-security-gaps-2026-12-24.md`.

## Exact review basis

Reviewed at canon commit `19091100815cf03f0e5aa650690eafbf45624c9c`. The infrastructure bytes are unchanged since the lane's immediately preceding local sync at `6026062dc`; the 13 intervening canon commits were lane-evidence-only. Comparison base for the delta is the prior infra-surface review pin `2120f9b2ba7b63e671162cb8302ccec54a9837fc`. Hashes are canonical git-blob content bytes (`git show`), not Windows working-tree CRLF bytes.

| Surface | Path | Git blob | Canonical content sha256 |
|---|---|---|---|
| network | `infra/terraform/modules/aws-network/main.tf` | `cc91bc2f3cc5b18a9df93e28d72f0fe9edae9cb1` | `44c17053729db53187eab2155d8964d58e119a0c4bc6381cb63fdce15e21b293` |
| compute | `infra/terraform/modules/aws-compute/main.tf` | `f56161f14cca429f22504b6b24ee0d9aa2f5e8ca` | `7362f9d9d1ef5c604898d18cdcafa454cc8e966ba27b67402e9c200e87d0b2d0` |
| security | `infra/terraform/modules/aws-security/main.tf` | `e697d1dc01d6aeee49d11ec1b43754b80cd3f2ca` | `3db783f2dbba1693d4ee733d2debb252ed5644c14292726bdd0669ca9be5bee3` |
| bootstrap | `infra/terraform/modules/aws-bootstrap/main.tf` | `fc21e9ef1b7cd4214e6f440675beb53a3417e1f3` | `69c281a0a1b33589551b1a5b9102a5c99c71cd3bb8a37ce254f9ee0603eeff50` |
| data | `infra/terraform/modules/aws-data/main.tf` | `9339cf800240ac55b1174f3740e6a31b4de44e7f` | `656f3fcd981401b13da0ac65be1ee42a87ff98eabaa3107586e92bd905cfbcdc` |
| monitoring | `infra/terraform/modules/aws-monitoring/main.tf` | `212ca643222fd0e04252234248d71724286717ce` | `923b1526b51eadbe3df6e59c0549de04ef760cfc3b206cee16dd05b94165dff2` |
| storage | `infra/terraform/modules/aws-storage/main.tf` | `e76f6697f34182a09ecd1472eef3466f4cb4d8fb` | `cbda22cba6b0bc59ffcfd05ed730d8ce7695164d5bd8e7908d27993c4e0ec63c` |
| deploy workflow | `.github/workflows/deploy.yml` | `b2488e5cc223c967db65b90a2e4d52a088b385d6` | `00e4e3c1969fe6ac38777312c7894e6de1f22ebe678d1e6a78417726f665f930` |

Mechanical negative checks at the reviewed pin:

- zero `kms:Decrypt` occurrences under `infra/terraform/modules/aws-compute` or either real environment root;
- zero `aws_flow_log` resources under `infra/terraform`;
- `aws-bootstrap/main.tf` is byte-identical to the prior review pin, so OIDC-S1/OIDC-S2 are neither repaired nor regressively changed;
- no new security-group ingress rule appeared other than the reviewed port-80 redirect complement;
- no plaintext secret value is written into Terraform resources by this delta, but the master-password variable is still passed into RDS as a Terraform argument, with the state consequence analyzed below.

No AWS API calls were made and no Terraform apply occurred. This is static byte-level review plus composition analysis; it is not operability proof.

---

## 1. Positive security closures and improvements byte-verified

### 1.1 R-D1-1 migration credential isolation is now correct on both axes

The migration execution path now passes both axes arman correctly required after the repair-of-repair:

- **Isolation by authority class:** a distinct `migration_execution` role exists at `infra/terraform/modules/aws-compute/main.tf:279-283`; the migration secret is not added to the app execution role.
- **Scope minimization:** `migration_execution_secrets` allows only `secretsmanager:GetSecretValue` and exactly `[var.migration_secret_arn]` at lines 290-300.
- The migration task role is a separate identity at lines 306-310 and carries no inline AWS API permissions. The comment at lines 303-305 correctly states that secret injection is execution-role work and migrations need only PostgreSQL network access.
- The migration task definition wires the dedicated execution/task roles separately at lines 320-321, injects only `MIGRATION_DATABASE_URL` from the migration secret at line 333, has no service resource, and uses `readonlyRootFilesystem = true` at line 342.
- The migration image has its own immutable, scan-on-push ECR repository at lines 29-35 and a separate lifecycle policy/log group at lines 37-57.
- `.github/workflows/deploy.yml:44-55` builds and pushes the migration target with the exact `github.sha` tag, matching the immutable-artifact direction; the actual ECS deployment remains echo-only at lines 59-66, so no false deployment claim is made.

This closes the specific credential-co-residence defect. It does **not** close CMP-S1 or NET-S1; those are analyzed below.

### 1.2 T-1 key-plane separation is closed forward, but only forward

The fifth `tfstate` key is created through the existing key-purpose mechanism at `infra/terraform/modules/aws-security/main.tf:1-12`, inherits rotation and the 30-day deletion window at lines 15-20, is aliased at lines 23-27, and is exported at `infra/terraform/modules/aws-security/outputs.tf:6`. Both real environment roots pass it into storage (`infra/terraform/environments/production/main.tf:86-92` and the corresponding staging block), and the tfstate bucket uses `var.tfstate_kms_key_arn` at `infra/terraform/modules/aws-storage/main.tf:77-84`.

That is a real structural improvement: the application/documents key-plane no longer has an inherent key-usage path to newly written Terraform state objects. The historical-version residual already registered by arman remains correct: objects already written under the documents key do not retroactively re-encrypt. More importantly for this review, **T-1 closure is only key-plane closure**. It does not erase sensitive values from state and it does not solve self-custody circularity.

### 1.3 Port-80 edge is honest redirect-only, not cleartext application service

The network delta opens tcp/80 to the ALB at `infra/terraform/modules/aws-network/main.tf:139-148`. That ingress is acceptable only because the compute bytes make the listener semantics exact:

- post-certificate, port 80 is a permanent `HTTP_301` redirect to HTTPS at `infra/terraform/modules/aws-compute/main.tf:159-175`;
- the HTTPS listener exists only when `certificate_arn` is nonempty at lines 177-188;
- pre-certificate, the only listener is a 503 fixed response on 443 at lines 190-206;
- the redirect and bootstrap listeners are mutually exclusive by the `certificate_arn` count conditions.

Thus port 80 never forwards cleartext application traffic in the reviewed bytes. This is a correct implementation of the WS1-C2/C2a shape. It does not add WAF, TLS-at-rest, or ingress filtering beyond the ALB boundary; it simply avoids a deceptive or insecure port-80 surface.

### 1.4 Audit self-mutation coverage improved

`UpdateTrail` is now included in the security control-plane EventBridge event names at `infra/terraform/modules/aws-monitoring/main.tf:204-215`. This closes the specific watcher-self-blinding gap for trail modification, alongside existing `StopLogging`, `DeleteTrail`, `PutEventSelectors`, KMS key-policy/disable/delete events, and evidence-bucket configuration mutations. That is correct prioritization for a legal-evidence system. It remains detective rather than preventative control.

### 1.5 Data-tier operational repairs are bounded and do not create a new security defect

The final-snapshot identifier now includes `random_id.final_snapshot.hex` (`infra/terraform/modules/aws-data/main.tf:1-7` and line 59), closing the destroy/rebuild collision without weakening deletion protection or final-snapshot behavior. Storage autoscaling is bounded at `max_allocated_storage = 100` GB through lines 35-36 and `aws-data/variables.tf`. This is a cost/availability control with a finite cap, not an unbounded security regression. It should still be monitored as cost-amplification surface if database-write abuse occurs, but no separate security finding is warranted at pilot scale.

---

## 2. CMP-S1 update — migration now explicitly inside the first-launch blocker

**Status: still HIGH / first-launch blocker; scope expanded, not repaired.**

The migration secret shell is CMK-encrypted with the `secrets` key at `infra/terraform/modules/aws-security/main.tf:76-80`. The migration execution role grants only `secretsmanager:GetSecretValue` at `infra/terraform/modules/aws-compute/main.tf:290-300`. Neither it nor the app execution role has any `kms:Decrypt` grant; the mechanical census at this pin found zero `kms:Decrypt` occurrences in compute and the real environment roots. The app-path evidence chain in the original infra review remains intact.

Therefore both real task families are affected:

1. the app task cannot start with CMK-encrypted injected `DATABASE_URL`/`AUTH_SECRET`;
2. the one-off migration task cannot start with CMK-encrypted injected `MIGRATION_DATABASE_URL`.

This remains fail-closed rather than secret exposure, but it is concrete compose-time breakage that static Terraform validation will not reveal. The migration repair must not be “fixed” by moving the secret back into a broader app role or by weakening CMK encryption. Required closure remains the original shape, now applied to both roles as appropriate:

- pass the secrets-key ARN explicitly into compute;
- grant exact-key, exact-action `kms:Decrypt` to each execution role that must consume CMK-encrypted secret injections;
- grant task-role decrypt authority only if the runtime process truly performs direct `GetSecretValue`; otherwise remove unused task-role secret authority;
- re-review the AWS managed execution policy scope at the same time, because CMP-S2 now applies to both the app and migration execution roles.

---

## 3. PAPER-1 update — plaintext master password in state remains the decisive defect

**Status: still HIGH; fifth key does not close it.**

The RDS resource still directly assigns `password = var.master_password` at `infra/terraform/modules/aws-data/main.tf:41-43`. The production and staging roots still declare that variable as sensitive input at `infra/terraform/environments/production/main.tf:25-28` and `infra/terraform/environments/staging-aws/main.tf:25-28`. `sensitive = true` suppresses CLI display; it does not keep the value out of Terraform state. Consequently the tfstate object remains a second credential plane even when encrypted under the new fifth key.

The fifth key reduces which key-plane can decrypt future state objects. It does not change what is inside those objects. The correct repair-order logic is therefore:

1. remove the master password from the Terraform value plane, preferably with provider-managed `manage_master_user_password` so the value never exists in Terraform at all;
2. if that stronger shape is rejected for operational reasons, explicitly adjudicate why before accepting a write-only/password-rotation fallback;
3. only then treat tfstate-key isolation as meaningful defense in depth rather than encryption around a credential copy.

The bootstrap circularity sub-finding also remains live: both real roots still say the backend is intentionally absent and will be generated later (`production/main.tf:8-10`, same in staging), while the tfstate bucket/key are created by the same environment roots whose state they are intended to store. That is not a reviewed bootstrap-root architecture. PAPER-1/PAPER-30 therefore remain provisioning blockers despite the correct fifth-key repair.

---

## 4. NET-S1/NET-S2 update — migration inherits unrestricted egress at higher consequence

**Status: NET-S1 remains HIGH and now covers a higher-authority workload; NET-S2 is adjudicated-deferred but still absent.**

The app security group still permits tcp/443 to `0.0.0.0/0` at `infra/terraform/modules/aws-network/main.tf:178-185`. The bootstrap runbook intentionally launches the migration task in the app subnets and **the same app security group** (`docs/PHASE13_BOOTSTRAP_RUNBOOK.md:97-105`). This is operationally understandable because ECR/Secrets Manager startup traffic currently traverses NAT, but it means the task holding the DDL-capable `migration_owner` credential also has arbitrary outbound TLS capability. If the migration image, dependency chain, or execution procedure is compromised, network egress does not constrain exfiltration.

That is not a new defect ID because NET-S1 already covers unrestricted app-tier egress. It is a material consequence upgrade: the migration lane is the highest database-authority lane in the system. Any future endpoint/egress-filtering design should therefore prioritize the migration task path, not treat it as merely another app workload.

The new S3 gateway endpoint at `aws-network/main.tf:84-92` is positive cost/network hygiene and may keep ECR image-layer traffic off NAT. It is **not** a security closure of NET-S1:

- it covers only S3, not Secrets Manager, ECR API/control traffic, STS, KMS, CloudWatch, or arbitrary internet destinations;
- the resource declares no endpoint policy in these bytes, so the endpoint itself asserts no additional byte-level destination restriction;
- the general `0.0.0.0/0` tcp/443 SG rule remains unchanged.

NET-S2 has changed status only procedurally: the CTO adjudication accepts deferral to the production-activation gate, but no `aws_flow_log` resource exists at this pin. That is acceptable only if the activation machine fails closed when flow logs are absent. A prose trigger is not enough for a network-forensics dependency.

---

## 5. APP_ENV and deployment identity remain first-real-deployment blockers

The app and migration task definitions still inject `NODE_ENV=production` and `ENVIRONMENT=<environment>` but not `APP_ENV` (`aws-compute/main.tf:225-229` and 327-330). The application schema defaults missing `APP_ENV` to `development` (`lib/env.ts:10` and 27). Security-relevant consequences remain concrete:

- `assertProductionAuthenticationIsolation` returns immediately unless `APP_ENV === 'production'` (`lib/auth/production-isolation.ts:11-17`), so the runbook's “production isolation guard passes” witness (`docs/PHASE13_BOOTSTRAP_RUNBOOK.md:112`) can be vacuous in the deployed environment;
- nonproduction reset semantics can expose a development reset link because `isNonProduction` becomes true (`lib/actions/admin-users.ts:177-188`);
- environment display and other production-sensitive behavior silently inherit development semantics.

The migration runner itself now correctly requires `MIGRATION_DATABASE_URL` directly (`scripts/migration-database-url.ts:1-7` and `scripts/migrate.ts:201-204`), so this finding is not a claim that the migration falls back to runtime credentials. The precise defect is broader and still severe: deployed production-shaped tasks do not know they are production, disabling or inverting controls that depend on exact environment identity. PAPER-29 remains open and must close before any real deployment witness is trusted.

---

## 6. Unchanged trust/key-policy surfaces — negative verification

The bootstrap module blob is exactly unchanged from the prior infra-surface review. Therefore:

- OIDC-S1 (`environment:*` wildcard trust) remains open and decision-gated;
- OIDC-S2 (wildcard account/region resource constraints) remains open;
- no migration/deploy authority repair may be inferred from the new workflow image-build lines;
- the workflow remains non-deploying and cannot yet be counted as deployment evidence.

The KMS key policy is also unchanged except that the new fifth key inherits it through `for_each`. That is mechanically consistent, but KMS-C1 remains the binding condition: account-root delegation means IAM policy bytes are the real authorization boundary. Every future decrypt grant for CMP-S1 must be exact-key and exact-action. The fifth key also adds one more environment-less `alias/lpos-*` singleton, aggravating the already-open PAPER-2 co-tenancy collision pattern because production and staging both use `name_prefix = "lpos"` (`production/main.tf:30-33`, `staging-aws/main.tf:30-33`).

---

## Consolidated delta disposition

| Existing item | Delta effect | Required posture |
|---|---|---|
| CMP-S1 | Expanded explicitly to migration execution role; still zero decrypt bytes | Remains first-launch blocker for app and migration tasks |
| PAPER-1 | Fifth key closes key-sharing forward but plaintext master password and circular custody remain | Remains provisioning blocker; prefer provider-managed master password |
| NET-S1 | Migration lane now inherits unrestricted egress with highest DB authority | Raise consequence priority; endpoint addition is not closure |
| NET-S2 | Owner/CTO deferral registered, but no flow logs exist | Activation gate must fail closed if absent |
| OIDC-S1/OIDC-S2 | Bytes unchanged | No closure; fresh review before real authority |
| KMS-C1 | Fifth key inherits delegation baseline | IAM-side grant review remains decisive |
| R-D1-1 | Repaired correctly | Closed as to credential isolation only |
| T-1 key sharing | Repaired forward | Closed only as to future key-plane sharing; backward versions residual remains disclosed |
| WS1-C2/C2a | Implemented correctly | Port-80 redirect accepted |
| UpdateTrail coverage | Implemented correctly | Positive detective closure |

## Boundary

This artifact does not certify cloud behavior, image contents, GitHub environment protections, AWS account state, or operability of any alarm/secret-injection chain. It verifies exact canonical bytes and their composition. The correct fleet posture remains: **hold provisioning authority** until the paper-tier high package and the infra-surface binding conditions are closed or explicitly owner-adjudicated, then perform a fresh integrated byte review before any real apply/deploy/activation.
