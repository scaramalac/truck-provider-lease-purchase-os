# Security-reviewer — phase-13 infrastructure surfaces security review — 2026-12-24

**VERDICT: PASS-WITH-BINDING-CONDITIONS at the byte/design tier; NOT READY FOR FIRST REAL PROVISIONING AS-IS.**

Nothing reviewed here is live exposure today: the roots are explicitly not applied, the deploy workflow's ECS mutation is still echo-only, and the bootstrap runbook remains owner-gated. But the byte composition has one concrete first-deploy blocker, one concentrated deployment-authority decision that must not remain implicit, and network egress/forensics gaps whose current treatment is cost analysis rather than security adjudication.

**Provisioning gate:** before the first real ECS service launch with Secrets Manager injection, repair **CMP-S1** or the task will fail closed. Before activating real deployment authority, close or explicitly owner-adjudicate **OIDC-S1** with byte-verifiable GitHub environment protection evidence. Before production data or incident-response reliance, close or explicitly accept **NET-S1/NET-S2** as security risks.

## Exact review basis

Reviewed at canon commit `2120f9b2ba7b63e671162cb8302ccec54a9837fc` after rebasing the lane checkout. Target-file bytes were verified unchanged across the concurrent canon advance; hashes below are canonical git-blob content bytes (`git show`), not Windows working-tree CRLF bytes.

| Surface | Path | Git blob | Canonical content sha256 |
|---|---|---|---|
| network | `infra/terraform/modules/aws-network/main.tf` | `9bf3a9232a91f114eec5f6769450b90435baa75b` | `68a90545ff69206c3eeb6a3c68c22dd6582ef0f486e8a50dc69c9f199828f0d6` |
| compute | `infra/terraform/modules/aws-compute/main.tf` | `3454cc0acdba57dce438f50e5c94f01adce34da3` | `6a88654e5df1bdff762218b7f34dbf4fc1a0035b0da8f163e2301ea93eca1ce1` |
| security | `infra/terraform/modules/aws-security/main.tf` | `e8c617e9739b22ca9cd138983750d050f2158e6c` | `b18774878b83ddd5cdb43ef5a9b9529d0523300b5a3f4011662a20366e25825f` |
| bootstrap | `infra/terraform/modules/aws-bootstrap/main.tf` | `fc21e9ef1b7cd4214e6f440675beb53a3417e1f3` | `69c281a0a1b33589551b1a5b9102a5c99c71cd3bb8a37ce254f9ee0603eeff50` |

Context bytes also cited: `.github/workflows/deploy.yml` blob `766c9045ff381f5d8cee66df378371d6b04903a8`, sha256 `85216655aa6f8d72ce192f9ee64288ffa6e4718fd34367a8b085a50e2793a28c`.

Mechanical negative census at the same commit: zero `aws_flow_log`, zero `aws_vpc_endpoint`, zero `aws_networkfirewall`, and zero `aws_wafv2` resources under `infra/terraform`; zero `kms:Decrypt` or secrets-key input under `infra/terraform/modules/aws-compute`.

Prior-coverage inventory honored rather than duplicated: product-engineer WS1 already registered flow logs (`WS1-N3`), WAF (`WS1-X1`), S3 gateway endpoint (`WS1-N2`), KMS policy redundancy (`WS1-X2`), and the ALB/listener batch; arman already reviewed the bootstrap skeleton and secrets-injection mechanism. This review's new security delta is chiefly CMP-S1, the unclosed security side of unrestricted egress, and the operational proof requirements around OIDC environment protection.

---

## 1. aws-network — security-group chain

**Surface verdict: PASS-WITH-CONDITIONS.** The alb→app→db chain is correctly constructed, but app-tier egress is effectively open HTTPS to the internet and the network enforcement plane has no flow-log evidence surface.

### Correct controls byte-verified

- Data subnets have no internet route: the data route table contains no `0.0.0.0/0` route at `infra/terraform/modules/aws-network/main.tf:84-88` and is associated only with data subnets at lines 90-94.
- App subnets route outward only through NAT, not an IGW: lines 68-82.
- ALB ingress is only tcp/443 from the internet: lines 119-126.
- ALB egress is only the application port and only to the app SG: lines 128-135.
- App ingress is only the application port and only from the ALB SG: lines 137-144.
- App-to-database egress is only tcp/5432 to the DB SG: lines 146-154.
- Database ingress is only tcp/5432 from the app SG: lines 166-173. There are no separate DB egress rule resources in the module; because these SGs are managed as ruleless base resources plus separate rules, the DB SG therefore has no persistent outbound allow beyond stateful return traffic.
- ECS services are additionally deployed without public IPs in the compute module (`infra/terraform/modules/aws-compute/main.tf:201-205`).

That is a real least-privilege chain, not a comment-level claim.

### NET-S1 — HIGH: app-tier HTTPS egress is unrestricted (`0.0.0.0/0`) with no compensating egress-control layer

Evidence:

- The app route table sends all default traffic through NAT (`aws-network/main.tf:68-75`).
- `app_egress_https` permits tcp/443 to `0.0.0.0/0` with description "ecr, secrets manager, aws apis" (`aws-network/main.tf:156-164`).
- No VPC endpoints, DNS firewall, network firewall, egress proxy, or WAF resource exists anywhere in the IaC tree by mechanical census.

Security significance: once application code or a dependency is compromised, this rule permits outbound TLS to arbitrary internet destinations. SGs cannot express "only AWS service endpoints"; if AWS-service traffic continues to hairpin through NAT, the security-group layer cannot distinguish ECR/Secrets Manager/KMS/CloudWatch from attacker-controlled TLS endpoints. Data-tier isolation remains strong, but application-tier exfiltration is not constrained at the network layer.

The existing endpoint analysis is cost arithmetic, not a security adjudication. Product-engineer's WS1 recommendation to defer interface endpoints may still be economically correct; however, the security consequence must be explicitly accepted or compensated. Possible closures, in increasing cost order:

1. adopt the free S3 gateway endpoint already registered as WS1-N2;
2. enable flow logs and alert on unexpected egress destinations/volume;
3. if interface endpoints remain deferred, document owner-visible acceptance of unrestricted TLS egress and add DNS/NAT egress monitoring;
4. at the first scale/security tier, use service endpoints plus AWS Network Firewall/DNS Firewall or an explicit egress proxy so arbitrary TLS egress can be narrowed.

### NET-S2 — MEDIUM: zero VPC flow logs; isolation cannot be observed in operation

This is already registered as product-engineer WS1-N3 and is ratified here rather than re-discovered. The network module's enforcement claims are static; without flow logs there is no evidence surface showing whether the SG chain and no-data-route design actually hold after apply, nor network forensic evidence during incident classification. Cost at pilot is small relative to the evidentiary value. This should be a production gate unless the owner explicitly accepts blind network operation.

### Not counted as new defects here

- Zero WAF is already WS1-X1 and a pending owner cost/risk decision. It matters because the ALB is internet-facing, but this review does not duplicate that artifact.
- Interface endpoints may indeed lose on cost at pilot. The defect is not deferral itself; the defect is treating the deferral as cost-only while leaving unrestricted egress security-unadjudicated.

---

## 2. aws-compute — IAM execution/task role separation

**Surface verdict: FAIL-CLOSED AT FIRST REAL SECRET-INJECTION DEPLOYMENT until CMP-S1 is repaired.** The role separation itself exists and is conceptually correct, but the CMK-backed secret path is missing required KMS decrypt authority.

### Correct separation byte-verified

- Both roles are assumable only by `ecs-tasks.amazonaws.com`: `aws-compute/main.tf:40-49`.
- Execution and task roles are distinct resources: lines 51-60 and 77-81.
- The task definition wires them separately: `execution_role_arn` at line 162 and `task_role_arn` at line 163.
- Execution-role secret access is scoped exactly to `values(var.secret_env_bindings)`, not all secrets: lines 62-74. This correctly absorbs arman R3.
- Task-role direct secret access is scoped only to `var.db_secret_arn`: lines 85-95.
- Secret injection uses `valueFrom` secret ARNs, not plaintext environment values: line 178.
- Production currently injects only `DATABASE_URL` and `AUTH_SECRET`: `infra/terraform/environments/production/main.tf:79-82`.

### CMP-S1 — HIGH / first-launch blocker: no `kms:Decrypt` path for CMK-encrypted secrets

Evidence chain:

1. Every relevant secret shell is encrypted with a customer-managed KMS key, not the Secrets Manager AWS-managed key:
   - db app runtime: `aws-security/main.tf:66-70`
   - session signing: lines 80-84
   - webhook signing: lines 87-91
   - migration: lines 73-77
   - MFA custody uses the separate MFA-custody key: lines 94-98
2. Production injects `DATABASE_URL` and `AUTH_SECRET` into the task (`environments/production/main.tf:79-82`).
3. The execution role grants only `secretsmanager:GetSecretValue` (`aws-compute/main.tf:67-73`).
4. The task role likewise grants only `secretsmanager:GetSecretValue` (`aws-compute/main.tf:90-94`).
5. `aws-compute/variables.tf:32-43` has no secrets-KMS-key input, and a mechanical census finds zero `kms:Decrypt` anywhere in the compute module.

AWS's ECS guidance for CMK-encrypted secrets requires the task execution role to have `secretsmanager:GetSecretValue` plus `kms:Decrypt`; AWS troubleshooting documentation names the same trio for customer-managed-key encrypted data. With the current bytes, the ECS agent can call Secrets Manager but cannot use the CMK needed to decrypt the secret payload. Expected result is a task-start failure of the ResourceInitializationError / unable-to-pull-secrets class. This is fail-closed rather than data exposure, but it is a concrete first-real-deploy blocker in the same empirical-invisibility class as WS1-C1: static validate can remain green while the composed service cannot start.

Required repair shape:

- pass `module.security.secrets_key_arn` into the compute module explicitly;
- grant `kms:Decrypt` (and only the operations required by the consumption pattern) on that key to the execution role for the exact secret-injection path;
- grant equivalent least-privilege decrypt authority to the task role only if the application truly performs direct runtime `GetSecretValue` reads; otherwise remove the task-role secret permission rather than carrying unused authority;
- constrain further with encryption-context or `kms:ViaService` only after verifying the exact service behavior in a real or plan-level test — do not guess conditions that AWS may not populate consistently.

### CMP-S2 — MEDIUM refinement: AWS managed execution policy is broader than the exact deployed resources

`AmazonECSTaskExecutionRolePolicy` is attached at `aws-compute/main.tf:57-60`. This is the standard bootstrap shape and is not a defect by itself, but it is broader than a purpose-written policy scoped to the single ECR repository/log group. Once CMP-S1 is repaired, the same edit should either replace the managed policy with exact resources or record why the managed policy remains the pilot choice.

### Positive compute controls outside the IAM question

ECR immutability/scan-on-push (`aws-compute/main.tf:1-7`), container insights (31-38), TLS 1.3/1.2 listener policy when a certificate exists (125-136), honest 503 pre-cert fixed response (138-154), read-only container root filesystem (187-188), no public task IP (201-205), and circuit-breaker rollback (213-216) are all good shapes. They do not mitigate CMP-S1.

---

## 3. aws-security — KMS key policy byte-content

**Surface verdict: PASS AS A STANDARD DELEGATION BASELINE, WITH CUSTODY PROOF STILL DOWNSTREAM.** The key policy is syntactically and architecturally valid, but it does not by itself enforce per-service or per-purpose separation; it delegates that enforcement to IAM policy bytes that must exist and be reviewed.

### Correct controls byte-verified

- Four distinct key purposes exist: data, documents, secrets, and mfa-custody (`aws-security/main.tf:3-10`).
- Every key has a 30-day deletion window and automatic rotation enabled: lines 12-18.
- Aliases exist per key: lines 20-24.
- Secret shells really are CMK-backed; they do not silently fall back to the AWS-managed Secrets Manager key: lines 66-98.
- The MFA-custody secret uses the distinct MFA-custody key at line 97, while ordinary runtime/auth secrets use the secrets key at lines 69, 76, 83, and 90.

### KMS-C1 — binding condition: account-root delegation means IAM bytes are the real authorization boundary

The first key-policy statement allows the account principal `arn:aws:iam::<account>:root` all `kms:*` actions (`aws-security/main.tf:36-44`). AWS documentation is explicit that this account-principal form is the standard delegation pattern: it does not mean only the root human user; it enables IAM policies in the account to delegate access. That is valid and often correct, especially for pilot operability.

The security consequence is precise: the key policy itself does **not** prove the four-key separation is enforced. Any IAM principal in the account can use these keys if IAM policy bytes allow it. Therefore:

- every future role/key grant must be exact-key and exact-action;
- key administration (`PutKeyPolicy`, `DisableKey`, `ScheduleKeyDeletion`) must not drift into deployment or runtime roles;
- the execution-role decrypt repair required by CMP-S1 must be narrow enough not to become a general secrets-key grant;
- the implementation review is incomplete until the IAM-side policy inventory is byte-reviewed.

The control-plane detection surface has improved since arman's decorative-audit observation: `aws-cloudtrail` now has KMS data-event selectors (`infra/terraform/modules/aws-cloudtrail/main.tf:122-130`), S3 object selectors for the documents bucket (132-140), log-file validation (113-120), and a decrypt-volume alarm (152-175). Monitoring also watches `PutKeyPolicy`, `DisableKey`, and `ScheduleKeyDeletion` (`infra/terraform/modules/aws-monitoring/main.tf:197-218`). Those are detection/compensation controls, not authorization boundaries.

### KMS-C2 — LOW/cosmetic: second statement is redundant and its comment can overstate enforcement

The `service-use-via-iam` statement repeats the same account principal with a subset of usage actions and an `aws:PrincipalAccount` condition (`aws-security/main.tf:45-59`). Because the first statement already grants `kms:*` delegation to the account, the second statement adds no additional restriction. Product-engineer already registered this as WS1-X2. It is harmless, but the comment "usage restricted per-service by iam" should be read as a downstream requirement, not as a property of these key-policy bytes.

---

## 4. aws-bootstrap — deploy-role OIDC trust conditions

**Surface verdict: PASS-WITH-CONDITIONS / DECISION-GATED.** The trust shape avoids long-lived AWS keys and correctly constrains audience and repository, but the `environment:*` wildcard concentrates staging/production authority in GitHub-side protection state that is not byte-verifiable from this repository. DR-9 is still pending in the decision register; it is not a closed owner ruling.

### Correct controls byte-verified

- OIDC provider audience is exactly `sts.amazonaws.com`: `aws-bootstrap/main.tf:6-10` and trust condition lines 22-26.
- The subject is repository-scoped, not org-wide: lines 27-31.
- Deploy role permissions exclude direct IAM administration, RDS, documents bucket access, and broad secrets reads: lines 41-100.
- `PassRole` is constrained both by role-name prefix and `iam:PassedToService = ecs-tasks.amazonaws.com`: lines 91-99.
- The workflow is manual-dispatch only, has minimal token permissions, and binds the job to the selected GitHub environment: `.github/workflows/deploy.yml:9-20` and line 29.
- The workflow is still inert: the ECS update command is commented out and the step only echoes at `.github/workflows/deploy.yml:53-60`.

### OIDC-S1 — HIGH decision item: `environment:*` lets any repo environment assume one production-capable deploy authority

Evidence:

- Trust subject is `repo:${var.github_repo}:environment:*` (`aws-bootstrap/main.tf:27-31`).
- The same assume-policy document is reused by the zero-permission `terraform_apply` role (`aws-bootstrap/main.tf:104-116`), so any future infrastructure-apply authority will inherit the same wildcard trust unless separately redesigned.
- Workflow input choices are only `staging` and `production` (`.github/workflows/deploy.yml:12-16`), but the AWS trust does not encode those exact names.
- DR-9 remains in the **PENDING — awaiting owner** section and records only the arman recommendation/pilot posture, not a completed owner ruling (`docs/PHASE13_DECISION_REGISTER.md:29-42`).

Why this matters even though the deploy role has no direct RDS/documents access: the role can push images, register task definitions, pass the ECS execution/task roles, and update services (`aws-bootstrap/main.tf:57-99`). That is deployment authority over the application identity. A malicious or erroneous deployment can execute with the task role's runtime authority even without direct secrets-read permissions on the deploy role.

GitHub's own AWS OIDC guidance recommends exact environment subjects such as `repo:ORG/REPO:environment:prod` when environments are used, and recommends environment protection rules as an additional layer. GitHub environment protection configuration is external repository state; it cannot be byte-verified here. GitHub documentation also records that referencing a non-existent environment can implicitly create it without protection rules, with only admins able to configure protection afterward. Therefore "GitHub environment protection constrains it" is an operational dependency, not evidence.

Required before real deployment activation, either:

1. implement exact per-environment trust/roles now — strongest and already the registered endstate; or
2. if pilot wildcard is consciously retained, capture owner-visible DR-9 acceptance plus verifiable evidence that both `staging` and `production` environments are pre-created, protected with required reviewers/branch restrictions, and audited; add monitoring/alerting for `AssumeRoleWithWebIdentity` use of the deploy role.

The zero-permission `terraform_apply` role must not receive infrastructure permissions under the shared wildcard without a fresh trust review. The current bootstrap runbook now correctly says terraform-apply scoping is future work and keeps bootstrap-credential deletion as the final mutating step (`docs/PHASE13_BOOTSTRAP_RUNBOOK.md:40-52` and 99-107); that honesty removes the immediate dead-end but makes this trust review mandatory before the scoping lands.

### OIDC-S2 — MEDIUM refinement: deploy resource constraints use wildcard account/region where exact deployment-time values are available

The ECS permissions use `arn:aws:ecs:*:*` shapes (`aws-bootstrap/main.tf:73-79`), ECR fallback uses `arn:aws:ecr:*:*` (line 64), and PassRole uses `arn:aws:iam::*` (line 95). Some wildcarding is understandable at bootstrap before all resources exist, but the bootstrap itself runs inside the target account and can use caller/region data or explicit variables. Tightening account/region after first apply, or threading exact values once known, would reduce silent future widening. This is a refinement, not the primary trust defect.

---

## Consolidated closure list

| ID | Severity | Required disposition |
|---|---:|---|
| CMP-S1 | HIGH / first-launch blocker | Add least-privilege `kms:Decrypt` path for CMK-backed injected secrets before first real ECS task launch; include positive task-start evidence and a negative unauthorized-key/control check where practical. |
| OIDC-S1 | HIGH decision | Exact per-environment trust/roles, or explicit owner DR-9 acceptance plus byte-verifiable GitHub environment protection evidence and deploy-role use monitoring. Fresh review required before `terraform_apply` receives permissions. |
| NET-S1 | HIGH | Explicit security adjudication of unrestricted TLS egress; compensate with endpoints/filtering/monitoring or document owner acceptance. Do not treat cost-only endpoint deferral as closure. |
| NET-S2 | MEDIUM | Implement VPC flow logs before production reliance or record owner-accepted network blindness. Already WS1-N3. |
| CMP-S2 | MEDIUM | Replace or consciously retain managed execution policy after exact-resource comparison. |
| KMS-C1 | binding condition | Byte-review every IAM-side key grant as the real four-key custody boundary; never treat key-policy delegation alone as proof of separation. |
| OIDC-S2 | MEDIUM | Narrow wildcard account/region resource ARNs where deployment-time exact values are available. |
| KMS-C2 | LOW | Remove redundant key-policy statement or clarify comment in a cleanup edit. Already WS1-X2. |

## Boundary

No AWS API calls were made, no terraform apply occurred, and terraform behavior was not represented as cloud-verified. This is byte-level security review of the exact pinned content plus authoritative AWS/GitHub documentation. Nothing here certifies runtime behavior, repository environment protection state, or owner account configuration; those require either byte evidence added to canon or post-apply verification under the bootstrap runbook.
