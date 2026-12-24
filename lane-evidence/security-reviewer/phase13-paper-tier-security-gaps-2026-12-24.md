# Phase-13 paper-tier security-gap review — seven CTO decision/design drafts

Date: 2026-12-24  
Reviewer: security-reviewer lane  
Assignment: `lane-evidence/cto/lane-tasking-noe-pluto-security-reviewer-2026-12-22.md` line 28  
Reviewed repository pin: `e9a22a447bdd28208bcd4f6caeba90485e1fe993`  
Related prior review: `phase13-infra-surface-security-review-2026-12-24.md` (`PASS-WITH-BINDING-CONDITIONS`; first real provisioning remains gated by CMP-S1/OIDC-S1/NET-S1)

## Verdict

**NOT IMPLEMENTATION-READY AS A SECURITY PACKAGE.** The seven drafts are materially better than an unexamined launch posture, and several earlier defects have already been closed in canon. They remain paper designs with unresolved high-severity implementation-readiness gaps in secret custody, state-file secrecy, promotion integrity, observability executability, recovery scope, MFA recovery, and Terraform provisioning authority.

This is a paper-tier review only. It does not authorize account creation, `terraform apply`, credential issuance, production activation, contractor enrollment, settlement posting, escrow movement, bank payments, filings, or any other real financial/legal operation.

## Byte-pinned review targets

| Draft | Git blob | SHA-256 of file bytes |
|---|---:|---:|
| `lane-evidence/cto/phase13-hosting-topology-decision-draft-2026-12-21.md` | `1b53c704f0d01e986a6808b19e2104abccb2506b` | `68def425345b387b19715f61bfe1ae20e373f29678db95c3ec4dc4fe3f854f67` |
| `lane-evidence/cto/phase13-secrets-management-design-draft-2026-12-21.md` | `8a4514fa4c57c5304f4d9205e0a9aecdbc211ed0` | `39a8bb696652f546a1a58dbce22c3d88252257dc16d177ba5a39e33213a97a40` |
| `lane-evidence/cto/phase13-environment-promotion-runbook-draft-2026-12-21.md` | `208bb1261ee49c7ccf301fa9b8fca87f0b5374fc` | `caa984c29a68fe674a3580f637d1bb30ef96d857d733b0c837b17038b5c53787` |
| `lane-evidence/cto/phase13-observability-inventory-draft-2026-12-22.md` | `aafe1f7db61b271f7de601000b8cc6881ba0e347` | `95fae64d4ea5298ba7f238c79cdc2dc632468198c0970f97c841abdf0dc4082f` |
| `lane-evidence/cto/phase13-disaster-recovery-drill-plan-draft-2026-12-22.md` | `e0933a975e3cde62792945c216ec110d124f5f8b` | `833de742e750e65ddbda6727861a331b59671485f4c0bfc0b26a2e814f502adc` |
| `lane-evidence/cto/phase13-operational-readiness-gates-draft-2026-12-22.md` | `9555a46a20ca297b5061a35767b13be766841981` | `19922331138b3610057d6fa4092be1225dbea7dd084b577785e0b89df5d9940c` |
| `lane-evidence/cto/phase13-mfa-key-custody-design-draft-2026-12-22.md` | `ab264729ad87152f1f158ed25fd8cbc5953b9d15` | `e2b179dc84f5927182291721823753e598bac83b8653d61762f366cdb2a6d120` |

Supporting binding adjudication also reviewed: `lane-evidence/arman/phase13-mfa-key-custody-adjudication-2026-12-22.md`, git blob `bf65de639d5eab6f19b24f6a7880f4b0be21f3b9`, SHA-256 `6fa0fcb31ed061386059ab418a0eb7c442abfeb736f9087f29ce69bbd5035871`.

## Already closed or already adjudicated — not re-filed as new defects

1. **MFA custody shell repair is now byte-real.** `aws-security` now has a distinct `mfa-custody` KMS key with rotation enabled plus an `auth/mfa-custody` Secrets Manager shell encrypted by that key. This closes the earlier shell-level separation defect only; it does not close executable enrollment/decrypt architecture or recovery design.
2. **CloudTrail read coverage is present.** The multi-region trail uses read-write type `All`, so secret reads are within management-event coverage; `71bf64b97` separately repaired the UpdateTrail mutation-coverage omission. Remaining gaps concern audit consumption/response, not basic collection.
3. **The migration execution path now exists.** D-1 was repaired in commit `9b3eea9ef` and subsequently verified/folded: migration ECR repository, task definition, image push path, and runbook procedure now exist. This review therefore treats migration execution as present but still under-gated.
4. **First-launch secret injection is already blocked by CMP-S1.** The execution role lacks `kms:Decrypt` for CMK-encrypted secrets. That is a first-launch blocker from the infra review and is not duplicated here.
5. **OIDC wildcard/environment trust is already pending owner adjudication.** OIDC-S1 from the infra review remains the controlling decision. This review adds only the separate paper-tier consequence that environment protection state cannot be reconstructed merely from Terraform/application bytes.
6. **Mutable `app.environment` as restore identity is already an explicit production blocker** in `docs/PHASE13_INFRASTRUCTURE_ARCHITECTURE.md` lines 69–75. It is incorporated by reference rather than re-opened.
7. **AUTH-B/CUT and application-tier-bound MFA verification are already explicit production blockers** in `docs/PHASE13_AUTH_CONTROL_PLANE_FOUNDATION.md` lines 63–69. They are incorporated where they intersect the papers below.
8. **R-D1-1 migration execution-role sharing and R-R7-1 restore-drill migration-forward choreography have since been repaired.** The migration task now has a dedicated execution role scoped to the migration secret, and the financial restore drill now requires forward-migration before schema verification. Those repairs do not close CMP-S1 (`kms:Decrypt` still absent), executable deployment gating, backup-custody separation, or the paper-tier gaps below.
9. **The tfstate/documents cross-plane key-sharing defect has been partially repaired.** A fifth dedicated `tfstate` KMS key now exists and the tfstate bucket uses it. That closes key *sharing* with document data; it does not close the deeper circularity that both the tfstate bucket and tfstate key are still environment-Terraform-managed objects inside the state they are meant to serve.
10. **WS1-D1 static final-snapshot naming has been repaired.** `random_id` now qualifies final snapshot names. The teardown/rebuild collision itself is therefore closed and is not re-filed below; remaining backup/snapshot custody gaps are covered under PAPER-25.

## Binding owner requirements that sharpen this review

`docs/PHASE13_OWNER_DECISIONS_AND_IMPLEMENTATION_AUTHORIZATION.txt` is not merely advisory context; it is the owner-ratified requirement baseline for these papers. It approves AWS ECS/Fargate + RDS and additionally requires, among other things: immutable deployment artifacts and rollback capability (lines 29–44); secure encrypted remote state with **no plaintext secrets in infrastructure state or source files** (lines 102–114); secure cookie scoping and production/staging session isolation (lines 177–186); independent validation of MFA enrollment, verification, recovery, key rotation, session invalidation, compromise response, and cross-environment denial (lines 225–238); independent/protected backup copies, 35-day PITR, monthly recovery points for at least 12 months, and coordinated document/database recovery (lines 400–420); and repository-privacy transition before production infrastructure credentials are connected to the currently public repository (lines 473–520). A contradiction with those requirements is therefore a binding implementation-readiness defect, not an open taste call.

## Findings by draft

Inclusion rule: a gap is enumerated when it is absent from the seven-paper package **or** when an adjacent document names the requirement but the paper package still lacks an executable/binding closure path. Where product-engineer or auth documentation already registered the underlying issue, the finding says so rather than claiming rediscovery.

### 1. Hosting topology decision draft

#### PAPER-1 — HIGH — Terraform state becomes a plaintext credential store, and the tfstate control plane is still circular

**Evidence.**
- The owner requirement is explicit: secure encrypted remote state and **no plaintext secrets in infrastructure state or source files**.
- `infra/terraform/environments/production/main.tf` lines 25–28 define sensitive `master_password`, and lines 51–59 pass it into `module.data`; `infra/terraform/environments/staging-aws/main.tf` has the same shape at lines 25–28 and 51–59. `infra/terraform/modules/aws-data/main.tf` lines 41–43 assign that value to the `aws_db_instance` `password` argument.
- Terraform `sensitive` only suppresses CLI display; it does not remove the value from state. HashiCorp's own Terraform guidance states that secret values written directly into configuration are stored in state and plan files, and AWS provider documentation for `aws_db_instance` states that username/password arguments are stored in raw state as plaintext. The AWS provider now offers `password_wo` and `manage_master_user_password` patterns specifically to avoid this.
- `docs/PHASE13_BOOTSTRAP_RUNBOOK.md` lines 82–85 already says secret values are populated through the controlled rotation procedure “never through terraform state.” The current `aws_db_instance.password` shape contradicts that invariant for the bootstrap master password.
- The backend block is intentionally absent in both real AWS roots. Meanwhile `infra/terraform/modules/aws-storage/main.tf` lines 65–83 still creates an environment-managed tfstate bucket. The bucket now uses a dedicated tfstate KMS key rather than the documents key (`lines 77–83`), which correctly closes the cross-plane key-sharing subdefect; however, the bucket remains inside the environment state it is intended to store, and the dedicated tfstate key is likewise created by environment Terraform in `aws-security` lines 15–27. Product-engineer findings T-1/T-2 registered exactly those circularity/key-custody problems in `lane-evidence/product-engineer/ws1-tfstate-backend-design-2026-12-23.md` lines 21–34, and lines 46–64 prescribe bootstrap-created bucket/key custody outside the environment states. That design is adopted as canon direction in `docs/PHASE13_ELDEST_REGISTER_CTO_ADJUDICATION.md` lines 44–45 but is not yet byte-implemented.

**Security effect.** Anyone or any automation able to read or decrypt the Terraform state may recover the database master password after the first apply. Immediate post-bootstrap rotation reduces the exploitation window, but it does not satisfy the owner's no-plaintext-state requirement and does not make the design fail safe: state readers during the apply/rotation window, any rotation failure, or any re-use/re-application of the bootstrap value can expose a live credential. The original value also remains recoverable from historical/current state unless the state is scrubbed/rewritten or the design avoids state persistence entirely. Terraform state rewrite is itself a risky operation, so this must be fixed before first apply rather than remediated afterward. Separately, the runbook gestures at local-state/self-hosting resolution, but no reviewed executable phase-0 root implements it; as byte-wired, first `init` still cannot use the environment-managed bucket before first apply, and the key protecting state is itself described by that state. Recovery or compromise handling therefore has no clean independent custody boundary.

**Required closure.** Before any real `terraform apply`, choose and byte-implement one of:
1. RDS-managed master password (`manage_master_user_password`) with the generated secret retained in Secrets Manager under the correct CMK;
2. write-only `password_wo` plus a compatible Terraform version/provider pin and explicit rotation/version procedure; or
3. another reviewed design in which no reusable database credential is ever written to plan/state.

Also complete the already-adopted tfstate backend design before first environment apply: bootstrap-created tfstate bucket/key outside environment state, explicit locking/state-access IAM, and removal or data-source conversion of the environment-managed tfstate bucket. At minimum, state access must be treated as secret access, with least-privilege state-object grants and no document-key/state-key sharing.

---

#### PAPER-2 — HIGH — Single-account staging/production co-tenancy is chosen, but the current roots do not even create environment-unique control/data-plane names

**Evidence.** The owner authorization contemplates an owner-controlled AWS account, and `docs/PHASE13_AWS_ARCHITECTURE.md` line 14 depicts one owner-controlled account containing the architecture. Line 112 states the correct hard boundaries — separate secrets, separate KMS keys per environment, no real data in staging, and production cookies scoped to the production host — but the seven papers do not enumerate the blast-radius consequences of shared account-level IAM, KMS account-root delegation, CloudTrail/audit storage, GitHub OIDC authority, service quotas, or accidental cross-environment references. The deficiency is byte-real, not hypothetical. Both environment roots set `name_prefix = "lpos"` (`infra/terraform/environments/production/main.tf` line 31 and `infra/terraform/environments/staging-aws/main.tf` line 31). Secret names and tfstate bucket names now include `var.environment`, which is a positive partial mitigation (`aws-security` lines 69–100; `aws-storage` line 67). But many singleton names still omit environment entirely: KMS aliases are `alias/lpos-<purpose>` (`aws-security` lines 23–27); the RDS parameter group and instance are `lpos-pg16`/`lpos-postgres` (`aws-data` lines 15–30); the ECS cluster, execution/task roles, ALB, target group, service, and migration roles are `lpos-*` without `staging`/`production` (`aws-compute` lines 65–143 and 279–310). Even the WS1-D1 repair comment states that prod/staging share the `lpos` prefix (`aws-data` lines 1–4). Staging and production therefore still cannot both apply cleanly in the same account/region, much less provide the rehearsed isolation boundary the papers assume. Product-engineer WS1-E3 additionally registered the operator-confusion collision between contract-only `environments/staging` and real-provisioning `environments/staging-aws`; that naming ambiguity compounds the same provisioning-target risk.

**Security effect.** Single-account co-tenancy may be correct for a pilot, but its safety depends entirely on exact IAM/key/OIDC/environment separation. The current bytes make second-environment provisioning collide or pressure operators into ad hoc renaming/reuse. If reuse is forced rather than redesigned, staging and production can share control-plane identities or data-plane names, collapsing the boundary. Account-root delegation in KMS is sound only if IAM-side grants are exact; a wildcard or shared-role defect affects both environments rather than only one.

**Required closure.** Before any real apply, adopt a mechanical environment-scoped naming and resource-scoping scheme (for example `lpos-staging`/`lpos-production` or an equivalent explicit suffix), validate that both roots can plan/apply disjointly in the intended account/region, and byte-review all global singleton namespaces: IAM roles/policies, KMS aliases, RDS identifiers/groups, ECS/ECR/ALB/log groups, SNS/budgets/alarms, CloudTrail, and OIDC/session names. Then record the owner-visible security acceptance of single-account co-tenancy with named compensating controls: exact per-environment OIDC subjects, no wildcard environment assumption, exact IAM resource constraints, separate keys/secrets/state prefixes, and breakglass access review.

---

#### PAPER-3 — HIGH — Regional-recovery claims conflict with the implemented/deferred key and object portability design

**Evidence.** The owner requires a full regional disaster-recovery target of 24 hours initially. `docs/PHASE13_AWS_ARCHITECTURE.md` lines 144–149 nevertheless show second-region snapshot/backup copy as a **post-pilot enhancement**, while lines 190–199 still describe 24-hour regional recovery through IaC rebuild plus snapshot-copy restore. The current AWS skeleton creates regional KMS keys and does not implement cross-region object replication or a byte-level cross-region key/grant reconstruction design. Product review already found the KMS/cross-region interaction unresolved; the papers still treat recovery-time re-creation as a procedure problem more than a cryptographic/data-portability problem.

**Security effect.** A technically successful database restore can still leave the system unable to decrypt documents, secrets, or audit objects if keys/ciphertexts are region-bound or unavailable. Conversely, broad cross-region key/shared-key use would weaken the environment/key-separation model. This is an explicit design fork, not a detail implementation can improvise during a disaster; the current documents also disagree about whether the prerequisite copy plane exists initially or only post-pilot.

**Required closure.** Owner-adjudicate and byte-design the cross-region cryptographic/data model before claiming regional DR readiness: which keys are multi-region, which ciphertexts are re-encrypted, which objects/snapshots replicate initially, how key grants are reconstructed without expanding custody, and whether the owner’s 24-hour initial target or the post-pilot-enhancement deferral controls.

---

#### PAPER-31 — MEDIUM — Staging access-control/noindex is diagram intent only while the ALB design is Internet-open

**Evidence.** The owner requires staging to be access-controlled and excluded from search indexing (`docs/PHASE13_OWNER_DECISIONS_AND_IMPLEMENTATION_AUTHORIZATION.txt` lines 185–186). `docs/PHASE13_AWS_ARCHITECTURE.md` line 98 repeats that intent. The bytes do not implement it: the ALB security-group ingress is Internet-open for every environment on 443 (`infra/terraform/modules/aws-network/main.tf` lines 130–137), with the newly added port-80 ingress at lines 139–147 serving the correct post-certificate HTTPS redirect rather than application traffic. That redirect is good edge hygiene but not staging access control. There is no IP allowlist/VPN/identity-aware/bastion edge, and repository search finds no staging-specific `noindex`, robots, or header control. WAF itself has been explicitly rejected at pilot as a cost decision (`docs/PHASE13_ELDEST_REGISTER_CTO_ADJUDICATION.md` lines 39–41), so WAF is not the missing minimum bar; the missing byte is the owner-required staging access-control/noindex mechanism, whatever form is chosen. Application authentication may protect sensitive routes, but the paper package never adjudicates whether that alone satisfies the owner’s staging access-control requirement or an additional edge restriction is required.

**Security effect.** Staging becomes a publicly discoverable attack surface for authentication, session, MFA-preview, and deployment defects even though it is synthetic. It can also leak implementation topology through publicly reachable error/auth behavior before production hardening is complete.

**Required closure.** Owner/security must define the exact staging access-control bar before cloud staging: application authentication plus noindex, IP allowlist, identity-aware proxy, VPN, or another reviewed mechanism (not necessarily WAF). Implement and test positive/negative access evidence and verify staging-only noindex/robots behavior without weakening production availability.

---

### 2. Secrets-management design draft

#### PAPER-4 — HIGH — Breakglass custody is internally contradictory: exact-one-human custody conflicts with no-single-custody-loss recovery

**Evidence.**
- The secrets draft makes the breakglass/root path owner-only and frames custody as exact human accountability.
- Disaster recovery and readiness discussions simultaneously require recovery if one credential/device/person is unavailable.
- No paper defines whether the breakglass secret is split, escrowed, duplicated, sealed, or reconstructed; no second custodian, quorum, or succession procedure is byte-specified.

**Security effect.** The design currently optimizes confidentiality by concentrating custody but does not prove availability. In a real owner-unavailable event the organization may either lose the account root or be forced into unreviewed ad hoc sharing/replication, defeating the custody model.

**Required closure.** Explicitly choose and document a breakglass custody architecture: owner-only with accepted loss risk, dual-control split, sealed escrow, quorum recovery, or cloud/account-provider recovery path. The readiness gate O-5 cannot be executable until this choice exists. Any duplicate/escrow copy must have storage location, access conditions, audit procedure, rotation trigger, and loss/compromise handling.

---

#### PAPER-5 — MEDIUM — Secret-access audit exists as collection, not as an operating security control

**Evidence.** CloudTrail collection now covers management reads, but neither the observability draft nor `infra/monitoring/alerts.yml` defines a secret-read alert or reconciliation control. No paper defines a routine process that distinguishes expected secret readers (ECS execution plane, migration job, controlled operator) from unexpected reads, nor a retention/review owner, cadence, evidence format, or response threshold. Collection therefore exists without a defined consumption control.

**Security effect.** A secret read can be logged yet remain unobserved. This is especially important because Secrets Manager values are the live credential plane while Terraform state may become a second, less obvious credential plane under PAPER-1.

**Required closure.** Define the expected secret-reader inventory by secret name/key/role; specify who reviews CloudTrail or event evidence, at what cadence, and what constitutes an incident. Byte-verify that audit-log access itself is least-privilege and that review evidence is retained.

---

#### PAPER-6 — MEDIUM — Rotation design lacks a complete dependency inventory and rollback/failure posture

**Evidence.** The secrets draft names rotation principles, and `docs/PHASE13_SECRETS_ROTATION_EVIDENCE.md` correctly requires consumer verification, rollback evidence, and old-secret retirement. But neither artifact enumerates the actual consumer matrix the checklist is supposed to verify: ECS service runtime, migration job, controlled backup/restore jobs, GitHub deploy/migration workflows, operator breakglass use, object-storage signing paths, MFA encryption/decryption path, and future monitoring/gate jobs. Without that inventory, “verify current consumers” is an instruction without a complete denominator.

**Security effect.** Rotation can wedge the service or split authority across old/new values. For database credentials in particular, rotating RDS without synchronized task redeployment or secret-version rollout can cause an outage; rotating application secrets without draining old sessions can invalidate users or break in-flight operations.

**Required closure.** Add a per-secret rotation matrix with producer, consumer, propagation mechanism, overlap window, rollback rule, verification witness, and emergency stop condition. Rotation drills should prove no stale consumer remains.

---

#### PAPER-28 — HIGH — Runtime database-role secret custody/injection does not implement the dedicated actor-lane model

**Evidence.** The owner requires dedicated database credentials per authorized role (owner authorization line 207). The existing environment contract already names the correct separation (`docs/PHASE13_INFRASTRUCTURE_ARCHITECTURE.md` lines 24–40), and product-engineer's environment-root review already notes that per-role bindings are honestly deferred rather than decoratively wired. This finding therefore does not claim rediscovery; it shows that the seven-paper package still lacks a binding closure path. Migration `0223` defines distinct runtime actor lanes (`lpos_runtime_management`, `lpos_runtime_contractor`, `lpos_runtime_anonymous`, and `lpos_runtime_system`), and `lib/db.ts` lines 29–44 expects separate `DATABASE_URL_MANAGEMENT`, `DATABASE_URL_CONTRACTOR`, and `DATABASE_URL_SYSTEM` values, prefers `DATABASE_URL_ANONYMOUS` for the anonymous lane, and uses `DATABASE_URL` only as that lane’s fallback. Yet `aws-security` creates only `db/app-runtime` and `db/migration` credential shells (`infra/terraform/modules/aws-security/main.tf` lines 67–81), and both environment roots inject only `DATABASE_URL` plus `AUTH_SECRET` into the serving container (`infra/terraform/environments/production/main.tf` lines 80–83; same in staging). No Secrets Manager custody path exists for the actor-lane credentials, and no implementation ordering connects noe rotation/role provisioning, shell creation, ECS injection, and first deployment. AUTH-B/CUT already registers the application-cutover blocker; this finding is the distinct infrastructure/secret-custody gap.

**Security effect.** The first deployment is forced into one of two bad shapes: either `DATABASE_URL` is broad enough to serve multiple actor lanes, collapsing database least privilege; or it is only the anonymous/runtime credential, in which case actor-aware management/contractor paths fail when reached. The controlled system credential also has no correct presence in the serving environment. This is not a tunable post-launch refinement because the database role is the enforcement boundary for RLS and actor identity.

**Required closure.** Before first staging deployment, design and byte-review the complete actor-credential inventory: separate secret shells, database role provisioning authority, injection map, rotation procedure, and exact absence of controlled system credentials from ordinary request-serving tasks. Include positive/negative witnesses that management, contractor, anonymous, migration, backup, restore, and system identities are distinct and cannot be substituted across lanes.

---

### 3. Environment-promotion runbook draft

#### PAPER-7 — HIGH — Promotion integrity is not yet build-once/digest-promoted, and base images are mutable tags

**Evidence.**
- The promotion runbook is environment-oriented and exact-commit-based, while `docs/PHASE13_AWS_ARCHITECTURE.md` lines 104–107 and 174–185 correctly describe image-digest/provenance promotion. The executable pipeline does not yet implement that digest flow as a build-once/stage-witness/promote-same-digest control.
- The root multi-stage `Dockerfile` uses mutable `node:20-alpine` tags for deps/build/migration/runtime stages (lines 3, 8, 31, and 46) rather than immutable digest-pinned bases.
- `.github/workflows/deploy.yml` lines 44–55 builds and pushes runtime and migration images using exact commit-SHA tags, and the ECR repositories are byte-configured immutable. That is positive, but each workflow dispatch is still a fresh build; the paper does not yet bind staging evidence to the exact image digest later used in production.

**Security effect.** A production deployment can differ from the staged artifact because of a rebuild, base-image drift, dependency drift, or workflow-input error. Mutable upstream base tags also create a supply-chain rollback/substitution window even when application source is pinned.

**Required closure.** Define an immutable artifact pipeline: build once, scan/attest if applicable, push by digest, record the digest as the staging witness, and require the identical digest for production. Pin base images by digest, with a controlled update procedure. Promotion evidence should fail if digest, source SHA, migration image digest, or task-definition family/revision lineage differs outside an explicitly reviewed parameter set.

---

#### PAPER-8 — HIGH — Migration-chain success is not a deployment gate; health and smoke checks are weaker than the paper claims

**Evidence.**
- The runbook says health checks must pass, but `/api/health` currently verifies process liveness and database reachability (`SELECT 1`), not migration-chain currency or application schema compatibility.
- There is no executable post-deploy smoke implementation. `.github/workflows/deploy.yml` lines 68–70 only echoes the intended future checks (`/api/health 200`, migration version match, no ERROR spike).
- The migration task path now exists, but no paper defines a machine-checked pre-deploy/post-deploy witness that the canonical migration chain is current and matches the artifact being launched. The observability draft does enumerate migration-currency readiness as a requirement; the gap is that the requirement is not executable and is not wired as a deployment gate.

**Security effect.** A green health check can mask a half-migrated or incompatible schema. That is the same empirical-invisibility family as prior validate-green/execute-fail defects: the deployment witness proves reachability, not correctness. In a regulated/financial system, schema mismatch can produce silent write-shape corruption or authorization-policy absence, not merely downtime.

**Required closure.** Add an explicit migration-currency gate. Acceptable implementations include a migration task witness recorded before service update, a controlled internal schema-version comparison, or a deploy-job verification step. Do not expose sensitive migration internals publicly. Replace placeholder smoke checks with executable assertions for auth session behavior, RLS-protected reads/writes, document access denial/allowance, webhook signature failure closure, and migration currency appropriate to the environment.

---

#### PAPER-9 — HIGH — The deployment workflow does not yet perform deployment or rollback

**Evidence.** `.github/workflows/deploy.yml` is still mostly a placeholder after image push: lines 59–67 echo that ECS service-update wiring is pending, and lines 68–70 echo future smoke checks without executing them. There is no byte-level migration-task invocation, task-definition revision update, service stabilization wait, smoke verdict, rollback trigger, or rollback execution path in the deployment workflow. `aws-compute` does correctly enable the ECS deployment circuit breaker with rollback on the service (`infra/terraform/modules/aws-compute/main.tf` lines 265–268), but that control cannot be exercised or evidenced until the workflow actually deploys; nor does it define migration/schema rollback semantics. The owner requirement includes automated deployment rollback capability, and the promotion runbook requires staging-before-production rehearsal.

**Security effect.** The workflow can appear operationally green while changing nothing, or later be wired under pressure without a reviewed failure/rollback posture. A failed deployment in a financial system is not just downtime: partial migration/schema/application mismatch can corrupt evidence shape or deny access incorrectly.

**Required closure.** Before first real use, implement and review the complete deployment act: migration task witness, exact task-definition/image digest update, service stabilization, executable smoke assertions, failure classification, rollback decision authority, and rollback witness. Until then the workflow must remain explicitly inert and must not count as deployment evidence.

---

#### PAPER-29 — HIGH — ECS injects `ENVIRONMENT` but the application security model keys on `APP_ENV`, so deployed tasks silently default to development semantics

**Evidence.** Pluto already registered this as a blocking design defect in `lane-evidence/pluto/phase13-runtime-environment-binding-probe-2026-12-24.md`; this review independently confirms that the defective bytes remain live at the reviewed pin and folds it into the security package rather than claiming rediscovery. The application environment schema defines `APP_ENV` as one of `development|test|staging|production` and defaults it to `development` when absent (`lib/env.ts` lines 10 and 27). Production-sensitive controls key off that value: for example `lib/auth/production-isolation.ts` returns immediately unless `APP_ENV === 'production'`. Yet both the app and migration ECS container definitions inject `NODE_ENV=production` and `ENVIRONMENT=<environment>` but never inject `APP_ENV` (`infra/terraform/modules/aws-compute/main.tf` lines 225–229 and 327–330). The environment validation script expects `APP_ENV`, but that script is not part of the ECS runtime startup path. Pluto also correctly observed that `APP_URL` is absent, further inverting production reset-link semantics.

**Security effect.** A production-shaped deployment can pass Terraform validation and container startup while the application believes it is in development. Production-only isolation assertions, preview/demo restrictions, environment-specific behavior, and restore/migration semantics can therefore fail open or become unobserved. This is precisely the validate-green/execute-wrong class the phase-13 review series has repeatedly caught, and it is a first-real-deployment blocker independent of the placeholder deploy workflow.

**Required closure.** Inject exact `APP_ENV` in every app/migration task definition, remove or reconcile the redundant `ENVIRONMENT` variable, and add a startup/readiness witness that the running process sees the intended value. For production-shaped deployments, missing or mismatched `APP_ENV` must fail closed before service registration; staging must prove it cannot present production cookies/secrets or production isolation semantics. Re-review all controls that use `APP_ENV` versus `NODE_ENV` so no security decision silently falls back to development.

---

#### PAPER-27 — HIGH — Legal-evidence object storage is still local-disk-only while the deployment image is read-only and stateless

**Evidence.** `lib/storage.ts` implements only `LocalPrivateObjectStorageBackend`: it writes document bytes under `PRIVATE_STORAGE_ROOT` on process-local disk (lines 15 and 73–116). No S3 backend implementation or AWS SDK dependency exists. `docs/PHASE13_S3_STORAGE_ADAPTER.md` remains design-status and itself says the remaining work is to implement `S3PrivateObjectStorageBackend`. Meanwhile both ECS task definitions set `readonlyRootFilesystem = true` (`aws-compute` lines 240 and 342), correctly making the serving container stateless. No bucket name/configuration, S3 IAM object-plane grant, commit-retention transition implementation, or storage-backend environment variable is wired into the task definition.

**Security effect.** Real document upload/storage cannot work correctly in the deployed shape. If it fails, core legal-evidence workflows are down; if operators react by weakening read-only/stateless containment or adding ephemeral writable storage, legal evidence becomes container-local and lossy rather than immutably retained in S3. Neither outcome satisfies the coordinated document/database recovery and legal-evidence integrity requirements.

**Required closure.** Before any real staging deployment with document workflows, implement and byte-review the S3 backend end-to-end: exact task-role object-plane permissions, bucket/key configuration, ULID keying, checksum write verification, commit-time object-lock retention, uncommitted cleanup semantics, retention-conformance scan, server-mediated authorized reads, and positive/negative synthetic round-trip evidence. Production must fail closed if the S3 backend/configuration is absent; there must be no silent local-disk fallback.

---

### 4. Observability-inventory draft

#### PAPER-10 — HIGH — Critical security/invariant alerts have no executable emitter or scheduler architecture

**Evidence.** Product-engineer WS1-F1 already registered that several critical alert intents have no implementation path; this review confirms the remaining gap at the current pin and extends it to the full producer/scheduler/readiness-gate architecture rather than claiming rediscovery. `infra/monitoring/alerts.yml` declares provider-neutral alert intent for application availability, migration job failure, audit-chain verification failure, backup freshness, storage/quarantine anomalies, and cost ceiling. The observability paper additionally names RLS sensitivity loss, webhook delivery failure, migration drift, and settlement/journal invariants. Byte search finds the `lpos_*` metric names only in `alerts.yml`; no application/script producer emits them. `deploy/scripts/check-operational-readiness.py` is explicitly a static provider-independent consistency check: it validates that alert declarations and runbook/script snippets exist, but it does not execute the invariant probes, emit metrics, schedule jobs, or produce operational evidence. Except for the infrastructure/control-plane telemetry credited in PAPER-11, the repository has no byte-level producers, scheduled jobs, metric namespaces, IAM identity, network path, or alert-consumption procedure for the application security/invariant metrics. Edge/network evidence is also incomplete: CTO adjudication accepts ALB access logs as the only request-level edge record and defers VPC flow logs to the production-activation gate (`docs/PHASE13_ELDEST_REGISTER_CTO_ADJUDICATION.md` lines 28–38), but neither an ALB `access_logs` block nor any flow log exists in the current Terraform bytes. Readiness gates O-1/O-2/O-3/O-4/O-6 depend on checks in this missing execution layer.

**Security effect.** The papers can report green because checks are specified as intent but never execute. This is the most dangerous observability failure mode: absence of evidence is transformed into evidence of absence.

**Required closure.** For each security/invariant metric, define and implement the producer, execution schedule, runtime identity, least-privilege IAM/database access, output metric/event schema, failure-as-negative evidence behavior, and owner-visible consumption path. Implement accepted ALB access logging before real traffic and bind the activation-gate flow-log trigger into the readiness machine so it cannot evaporate. A gate may not count a check as passing unless it has a fresh positive execution witness; no data or unsupported check must mean fail/unknown, not pass.

---

#### PAPER-11 — MEDIUM — Audit evidence is tamper-evident but not yet deletion/alteration-resistant by adjudicated design

**Evidence.** `aws-cloudtrail` creates a dedicated versioned audit bucket, uses S3-managed encryption deliberately to avoid KMS-watch-KMS circularity, archives after 90 days, expires objects after `log_retention_days` (default 2555 days), and enables CloudTrail log-file validation. `aws-monitoring` also adds a useful security-control-plane EventBridge rule for CloudTrail/KMS/S3 configuration mutations. Those are positive detective controls. The audit module still has no object-lock configuration and no implemented preventative control over deletion of object versions, lifecycle alteration, bucket-policy weakening, or retention shortening. `docs/PHASE13_TERRAFORM_APPLY_ROLE_SCOPING.md` proposes deny edges for object-lock/CloudTrail weakening, but those bytes do not yet exist as implemented IAM policy.

**Security effect.** Log-file validation helps detect modified delivered logs; it does not prevent deletion or policy weakening by a sufficiently privileged principal. In a ransomware, malicious-insider, or bootstrap-credential-compromise case, the evidence plane can be degraded at the same time the control plane is attacked.

**Required closure.** Owner/security must adjudicate the audit-evidence retention and immutability posture: object lock or documented pilot-scale alternative, exact delete/lifecycle/policy authority, separate review of audit-bucket access, and restore/export procedure. The apply-role deny edges must be byte-reviewed before authority is attached.

---

#### PAPER-12 — MEDIUM — Missing telemetry is treated as non-breaching without a heartbeat/unknown-state control

**Evidence.** The KMS-decrypt spike alarm uses `treat_missing_data = "notBreaching"` (`infra/terraform/modules/aws-cloudtrail/main.tf` line 172); ALB 5xx and application-error alarms do the same (`infra/terraform/modules/aws-monitoring/main.tf` lines 118 and 173). The papers do not define a telemetry heartbeat, log-delivery freshness witness, or unknown-state semantics that distinguish “no suspicious events” from “the monitoring/control plane stopped emitting.”

**Security effect.** A logging pipeline failure, metric-filter failure, CloudTrail delivery failure, or application crash loop can present as a quiet/non-breaching state. That directly undermines the readiness-gate doctrine that absence of evidence must not become evidence of absence.

**Required closure.** For security-critical signals, implement positive heartbeat/freshness metrics and either use `breaching`/`missing-as-unknown` where appropriate or add a separate data-present alarm. Readiness gates must consume freshness witnesses, not merely alarm state.

---

### 5. Disaster-recovery drill plan draft

#### PAPER-13 — HIGH — Full-environment rebuild inventory is incomplete: control-plane trust and secret custody are outside the Terraform/database restore path

**Evidence.** DR-1/DR-2/DR-3 focus appropriately on backup integrity and database/document restoration. The full-environment rebuild still lacks a complete asset inventory and reconstruction order for:
- Terraform state and state-key custody;
- GitHub OIDC provider/configuration, environment protection rules, required reviewers, and secrets/variables;
- breakglass/root custody and account recovery evidence;
- secret values or secret-reconstruction authority;
- document object storage contents and object-key/encryption metadata;
- migration-chain witness and application image digest lineage;
- CloudTrail/audit continuity during the disaster itself.

**Security effect.** A technically restored database can still be non-operational or, worse, can be restored under a weaker trust model than the original. Disaster recovery is also a prime opportunity for control degradation: an operator under pressure may recreate broader OIDC trust, temporary secrets, or shared credentials “just to restore service.”

**Required closure.** Add a full control-plane rebuild inventory and ordered recovery runbook. Every reconstructed trust/root permission must either be byte-restored from reviewed configuration or explicitly re-approved. Recovery drills must include negative evidence that broad temporary privileges were removed afterward.

---

#### PAPER-14 — MEDIUM — Restore authority and post-restore privilege hygiene are not yet executable

**Evidence.** The papers distinguish backup and restore roles conceptually. The scripts are useful primitives but not a complete custody chain: `backup-database.sh` proves only that the backup identity is not one of the registered runtime/controlled-system actor roles (lines 36–63); it does not prove separation from the migration owner, restore executor, or operator identity. It creates a SHA-256 manifest in the same local output directory as the dump (lines 72–94), while `restore-database.sh` merely prints the backup file hash (lines 55–58) and never verifies it against a manifest, signer, immutable object version, or independently stored provenance record. Thus the same writer/operator that creates or alters the dump can also alter the manifest. The R-R7-1 forward-migration repair handles schema-head lag, and `deploy/scripts/grant-runtime-access.sh` is a real primitive that invokes `align_runtime_privileges` for registered runtime/controlled-system actor roles. However neither `restore-database.sh` nor the restored financial drill invokes that primitive as a mandatory witnessed step; `restore-database.sh` only prints a follow-up instruction. Forward migration also does not solve privilege realignment when the restore point is already at canon head and migration is a no-op. No byte-level procedure yet proves that backup artifacts cannot be altered by the backup writer, that restore credentials are separate, or that post-restore grants/RLS/privilege alignment are re-applied and witnessed. The mutable `app.environment` blocker is already documented and remains controlling.

**Security effect.** Backup ransomware/destruction, malicious backup substitution, or restoration into the wrong environment may not be detected. Restored databases can also silently lose or misalign grants/role state unless privilege governance is reapplied.

**Required closure.** Define the exact backup-writer, backup-reader, restore-executor, approval, and verification identities. Include independently stored or signed manifest verification, environment identity proof, post-restore migration/grant alignment, and negative tests showing backup identity cannot restore, runtime identity cannot read backups, and a modified dump/manifest pair fails closed.

---

#### PAPER-15 — MEDIUM — DR timing objectives are not reconciled with cryptographic/key and document restoration dependencies

**Evidence.** RTO/RPO discussion centers on database snapshots/restores. It does not yet quantify KMS key/grant reconstruction, document object restoration, Secrets Manager reconstruction, migration-chain execution time, image rebuild/pull time, or audit-chain verification time. The R-R7-1 repair correctly adds forward-migration before schema verification, but the drill still measures restore-initiation → database-available as the RTO even though the system is not serviceable until forward-migration and smoke complete.

**Security effect.** The paper can claim a recovery time that excludes the slowest trust/custody steps. In a disaster this creates pressure to bypass key separation or restore controls.

**Required closure.** Time-box each dependency in a pilot drill, including failure/unknown outcomes. Report measured timings per dependency and distinguish database-available time from time-to-serviceable (restore + forward-migration + smoke) rather than a single end-to-end success claim.

---

### 6. Operational-readiness gates draft

#### PAPER-16 — HIGH — Several readiness gates are non-executable because they depend on missing producers, custody choices, or undefined witnesses

**Evidence.** Gate O-1 depends on data-freshness producers; O-2 on continuously executing audit-chain verification; O-3 on settlement-invariant evaluation; O-4 on scheduled RLS conformance; O-5 on breakglass/key custody topology (PAPER-4 and MFA gaps); and O-6 on backup/restore evidence freshness and identity separation. Those are exactly the missing execution layers in PAPER-10/PAPER-14/PAPER-25. The draft correctly identifies that gates must be objective and fail closed, but it does not define the exact machine evidence schema, freshness window, signer/attester, or storage location for gate outcomes.

**Security effect.** A readiness gate can be marked pass by narrative assertion. That is worse than no gate because it creates false assurance at the exact moment of activation.

**Required closure.** Define each gate as: check identity, command/procedure, input bytes, output artifact, freshness threshold, pass/fail/unknown semantics, reviewer, and storage location. Unknown/no-run must never count as pass. Gate artifacts should be committed or otherwise tamper-evidently retained before activation authority is granted.

---

#### PAPER-17 — MEDIUM — Gate exceptions and expiry are not governed

**Evidence.** The readiness draft does not define whether temporary exceptions exist, who may grant them, how long they live, what compensating controls are mandatory, or how expiry is enforced.

**Security effect.** Under launch pressure, temporary exceptions become permanent. This is a common path by which paper controls decay without an explicit decision.

**Required closure.** Either prohibit exceptions for activation gates or define an exception object with owner approval, expiry, compensating controls, automatic re-review, and public closure evidence.

---

### 7. MFA key-custody design draft

#### PAPER-18 — HIGH — Recovery-code and lost-device design is absent, so the custody model is incomplete

**Evidence.** The CTO MFA paper only asks whether recovery codes require the same treatment class. Arman's binding adjudication answers that they must be one-way hashed, never encrypted, and explicitly enumerated in the implementation design. Neither paper nor current application code defines the recovery-code lifecycle: generation count/entropy, hash algorithm/parameters, single-use consumption, issuance witness, regeneration/revocation behavior, admin reset path, throttling, audit events, or user-visible proof. Existing application code has TOTP enrollment/verification paths but no complete reviewed recovery-code architecture.

**Security effect.** The most common real-world MFA event — lost device — is outside the custody design. That pushes operations toward ad hoc admin resets or plaintext/encrypted recovery-code storage, both of which weaken the entire model.

**Required closure.** Add a recovery architecture before production credential issuance. At minimum: recovery codes generated with sufficient entropy, only hashes persisted, codes shown once to the user, single-use atomic consumption, regeneration revokes prior codes, all recovery events audited, admin reset requires strong authorization and step-up, and recovery attempts are throttled/alerted.

---

#### PAPER-19 — HIGH — Current MFA encryption violates the binding versioned-custody design even before KMS execution is considered

**Evidence.** The distinct `mfa-custody` KMS key and secret shell now exist, but no byte-level application enrollment/decrypt path uses them. More importantly, the current implementation does not satisfy Arman's non-negotiable ciphertext condition: `lib/crypto.ts` lines 16–25 derives the AES-256-GCM key directly as SHA-256 of `AUTH_SECRET`, and lines 20–25 emit only `iv.tag.ciphertext` with no key id, no version, no DEK/KEK separation, and no custody separation from the secret Terraform wires as the session-signing secret. Arman binding condition 1 requires self-describing versioned ciphertext from day one; the owner separately requires independent authentication/session signing secrets and versioned envelope encryption for MFA enrollment secrets. Database functions enforce only state/monotonicity and do not independently prove TOTP possession; the auth foundation document already names that application-tier assurance limitation as a production blocker.

**Security effect.** A database dump plus the single `AUTH_SECRET` environment value is sufficient to decrypt every TOTP seed protected by the current scheme, and rotation cannot be represented safely because ciphertexts do not identify the key/version that produced them. Changing `AUTH_SECRET` for session or incident-response reasons would also risk orphaning MFA ciphertexts. Even perfect future KMS separation would not cure the already-written unversioned ciphertext shape unless migration/re-encryption is designed before first real enrollment.

**Required closure.** Before any real MFA enrollment, implement the adjudicated design end-to-end: self-describing versioned ciphertext, dedicated MFA envelope custody independent of session material, exact IAM grants for only the required runtime/control plane, rotation semantics, plaintext-handling constraints, and positive/negative tests proving correct-version decrypt success plus wrong-version/wrong-key/revoked-key failure. Migrate or explicitly destroy only synthetic ciphertexts before production. Independently close or owner-accept the application-tier TOTP verification assurance blocker before production activation.

---

#### PAPER-20 — MEDIUM — MFA enrollment/rotation/revocation session requirements are not specified

**Evidence.** The papers do not state whether enabling/changing/disabling MFA, using recovery, or resetting another user's MFA requires a fresh authenticated session, password re-entry, existing TOTP confirmation, or owner/admin dual control. Current rotation code already has partial step-up (`lib/actions/auth.ts` lines 125–150 require password and, when enabled, a current OTP), but that is an implementation fact rather than an adjudicated policy; recovery/admin reset does not yet exist.

**Security effect.** Without a paper-level policy, future administrative/recovery paths can diverge from the stronger rotation behavior or weaken it under operational pressure. A stolen long-lived session remains a relevant threat model for any future MFA-management surface, and the absence of defined session revocation after credential/MFA changes leaves lifecycle semantics ambiguous.

**Required closure.** Define step-up requirements for MFA enrollment, rotation, disablement, recovery use, and administrative reset, preserving at least the current password-plus-current-OTP rotation strength. Include session revocation behavior after credential/MFA changes and audit-event requirements.

---

### Cross-cutting paper-tier gaps not owned by any single draft

#### PAPER-21 — MEDIUM — Session-lifecycle requirements are implemented in pieces but not adjudicated as a policy

**Evidence.** Migration `0225` implements concrete controls: absolute session expiry of 12 hours, SHA-256 token-hash storage, 60-second touch throttling, revocation on password reset, and administrative user-session revocation. `lib/auth/session.ts` uses HTTP-only cookies with `sameSite=lax` and secure behavior in production. None of the seven papers states the required policy: idle timeout vs absolute timeout, renewal, revocation propagation, concurrent-session limits, device/IP binding or non-binding, step-up validity period, and environment differences.

**Security effect.** Implementation details may become de facto policy without owner/security adjudication. Conversely, a future change can weaken them because no readiness gate detects the regression.

**Required closure.** Add a session-policy section or companion decision covering absolute/idle lifetime, renewal/sliding behavior, revocation latency, privileged-action step-up, cookie attributes, cross-environment cookie/domain isolation, and regression witnesses. Then wire the requirements into readiness gates.

---

#### PAPER-22 — HIGH — Terraform apply-role authority is still unimplemented, and the legacy scoping document diverges from the stricter canon-direction design

**Evidence.** `lane-evidence/product-engineer/ws1-terraform-apply-role-design-2026-12-23.md` explicitly excludes self-modification: IAM write authority is limited to `lpos-ecs-*` roles and critically does **not** include the terraform-apply role itself or the deploy role (lines 67–70). CTO adjudication now adopts the terraform-apply scoping design as canon direction (`docs/PHASE13_ELDEST_REGISTER_CTO_ADJUDICATION.md` lines 42–44), which reduces design uncertainty but does not implement anything: the bootstrap role remains a zero-permission placeholder. Meanwhile the pre-existing `docs/PHASE13_TERRAFORM_APPLY_ROLE_SCOPING.md` line 23 still grants full IAM CRUD on `lpos-*` path-prefixed roles plus the GitHub OIDC provider, and lines 48–57 honestly accept that the apply role can escalate within the project role family. The same document line 30 says Secrets Manager CRUD on shells but only “NEVER `GetSecretValue`”; unlike the stricter product-engineer design (lines 40–43 and 70), it does not expressly exclude `PutSecretValue` or all other value-plane mutations.

**Security effect.** If implementers follow the stale broader document rather than the adopted stricter direction, a role able to modify `lpos-*` roles can potentially modify its own role or another deployment/control-plane role, then escalate or persist. Broad `lpos-*` role writes also weaken environment separation because path/name shape does not enforce exact per-environment boundaries. Secrets write authority may be necessary for shell metadata creation, but value-plane mutation must be explicitly separated or denied; otherwise the provisioning role can alter secret material even if it cannot read it.

**Required closure.** Reconcile the official scoping document with the stricter inventory-derived design before any apply authority is granted. At minimum: enumerate exact role names or environment-scoped exact paths; deny modification of the terraform-apply role itself, the deploy role, and OIDC trust roots except through a separately approved bootstrap/control-plane process; distinguish metadata-plane shell management from secret-value writes; and require fresh security review of the final trust/policy bytes before attaching real permissions.

---

#### PAPER-23 — MEDIUM — Bootstrap credential use has an audit blind window unless post-action review is mandatory

**Evidence.** The bootstrap runbook correctly instructs creation of a temporary admin user and deletion afterward. CloudTrail cannot retroactively capture actions before the trail exists; the papers do not define a mandatory post-hoc review bundle comparing created resources, expected API actions, IAM access-advisor evidence, or leftover users/keys/policies.

**Security effect.** The highest-authority provisioning actions occur before the audit/least-privilege steady state exists. Even honest operator error can leave permanent broad access behind.

**Required closure.** Add a bootstrap closure gate: exact temporary principal name, creation/deletion timestamps, CloudTrail/lake/event evidence once available, IAM credential report/access review, explicit enumeration of residual users/keys/roles/policies, and owner signoff. No bootstrap is complete until the temporary principal is proven absent and residual authority matches reviewed bytes.

---

#### PAPER-30 — HIGH — The bootstrap runbook names an apply that has no applyable root composition

**Evidence.** Product-engineer WS1-E1 already registered this defect; it remains live at the reviewed pin. `aws-bootstrap` is instantiated only in the offline validation harness (`infra/terraform/environments/validation/main.tf` lines 87–91), which is explicitly never applied. No `environments/bootstrap` or equivalent real root exists. Yet `docs/PHASE13_BOOTSTRAP_RUNBOOK.md` step 2 instructs an apply of the bootstrap module to create the GitHub OIDC provider, deploy role, and zero-permission terraform-apply role. A bare module directory is not an executable root with provider pinning, backend/state policy, inputs, locking, or reviewed plan output. This compounds the unresolved T-1/T-2 state circularity in PAPER-1.

**Security effect.** The first trust-root provisioning act cannot execute as written. Under schedule pressure, an operator may improvise a local module apply without locked state, reviewed backend custody, or the exact provider/policy bytes, placing the OIDC trust root and deployment role outside the evidence/state-control model from the outset.

**Required closure.** Create and byte-review a dedicated bootstrap root/composition before provisioning: exact provider/version lock, state custody/migration sequence, inputs, plan-review artifact, apply identity, verification commands, and teardown/rollback posture. The runbook must reference that root exactly; no trust-root creation may occur through improvised module-directory application.

---

#### PAPER-24 — HIGH — Production OIDC/deploy authority is designed into a repository that is still public, contrary to the owner sequencing requirement

**Evidence.** The owner authorization states that the application repository is currently public and directs preparation of a private-repository transition; it further says not to connect production infrastructure credentials to the currently public application repository (`docs/PHASE13_OWNER_DECISIONS_AND_IMPLEMENTATION_AUTHORIZATION.txt` lines 473–520). A direct GitHub API check during this review still reported `visibility=public`, `private=false`. `.github/workflows/deploy.yml` already contains the production-capable OIDC deployment shape and expects `AWS_DEPLOY_ROLE_ARN` once bootstrap exists. No live role is represented in the repository and canon remains pre-provisioning, so this is a sequencing gate rather than evidence of a current credential exposure.

**Security effect.** Public visibility does not by itself let a fork assume the repo-scoped OIDC role, but it increases supply-chain and workflow-tampering attack surface and makes GitHub environment protection/reviewer state part of the production trust root. Connecting the deploy-role secret before privacy transition would violate the owner requirement and concentrate production authority in a repository whose collaboration, workflow, branch-protection, and environment controls have not been byte-verified.

**Required closure.** Complete or explicitly owner-adjudicate the repository privacy/branch-protection/environment-protection transition before any AWS deploy/apply role ARN is stored in GitHub or any OIDC provider trust is applied. Byte-verify required reviewers, protected branches, workflow permissions, fork/PR behavior, secret scanning, and environment restrictions as part of the pre-provisioning package.

---

#### PAPER-25 — HIGH — Owner-required monthly/independent backup recovery points have no implemented custody architecture

**Evidence.** The owner requires 35-day automated backup/PITR retention, daily recoverable backups for at least 35 days, monthly recovery points for at least 12 months, independently protected backup copies, backup integrity verification, and backup failure notification (`docs/PHASE13_OWNER_DECISIONS_AND_IMPLEMENTATION_AUTHORIZATION.txt` lines 404–411). `aws-data` implements `backup_retention_period` with default 35 days and disables deletion of automated backups, and `aws-monitoring` lines 179–189 wires RDS backup/failure events to the alerts topic. `docs/PHASE13_AWS_ARCHITECTURE.md` lines 140–149 sketches monthly logical dumps to a backup bucket, but there is no byte-level backup job, schedule, IAM identity, backup-role credential path, object-lock/vault retention, restore drill binding, or 12-month lifecycle implementation behind that sketch. The repository contains no AWS Backup vault/plan, snapshot-copy schedule, cross-account or otherwise independent backup custody, immutable backup retention, or monthly 12-month retention mechanism. The DR draft exercises PITR but does not close this long-retention/independent-custody layer.

**Security effect.** The design covers short-window operator error/corruption but not long-range financial reconstruction, account-level compromise, ransomware-style destruction, or malicious/accidental primary snapshot deletion. `delete_automated_backups=false` helps at instance deletion, but retained automated backups are not a monthly 12-month recovery architecture and are not an independent trust boundary.

**Required closure.** Design and byte-review the backup custody layer before production data exists: AWS Backup or equivalent snapshot copy cadence, monthly retention, vault lock/immutability or documented pilot alternative, restore testing, backup-writer/restore-executor separation, and owner-approved cost/trust-boundary tradeoff.

---

#### PAPER-26 — HIGH — Provisioning/deploy supply-chain inputs remain partially mutable despite new Terraform provider lockfiles

**Evidence.** The consolidated hardening integration added `.terraform.lock.hcl` files for `production`, `staging-aws`, and `validation`, including exact AWS/random provider versions and hashes; `docs/PHASE13_ELDEST_REGISTER_CTO_ADJUDICATION.md` line 24 records that repair. That is real progress, but the supply-chain closure is incomplete: both real roots still declare `required_version = ">= 1.9"` rather than an exact Terraform executable/version contract (`infra/terraform/environments/production/main.tf` lines 3–7), the validation workflow pins 1.9.8 only for CI (`.github/workflows/infra-validate.yml` lines 18–21) while the provisioning procedure does not prove the same executable will be used for apply, the AWS provider constraint remains broad (`~> 5.0`) even though the lockfile currently resolves 5.100.0, and the `random` provider is locked without being declared in the root `required_providers` block. Most importantly, `.github/workflows/deploy.yml` still invokes mutable major-version action refs (`actions/checkout@v4`, `aws-actions/configure-aws-credentials@v4`, and `aws-actions/amazon-ecr-login@v2` at lines 32–42), and `.github/workflows/infra-validate.yml` uses mutable `actions/checkout@v4`/`hashicorp/setup-terraform@v3`. The seven papers do not define a supply-chain verification or controlled-upgrade procedure for these control-plane dependencies.

**Security effect.** Provider lockfiles reduce one important substitution class, but the first provisioning/deploy run may still execute different action or Terraform automation bytes from those statically reviewed. Because the deploy workflow will hold a cloud-access OIDC session, compromised or accidentally changed action behavior has a direct path to cloud authority, state manipulation, image substitution, or credential-plane interference. Mutable tags are not proof of compromise; the defect is the absence of end-to-end reproducible pinning and upgrade adjudication before authority is attached.

**Required closure.** Keep the committed provider lockfiles current and complete; declare every provider explicitly; constrain and witness the exact Terraform executable used for plan/apply; pin GitHub actions by immutable commit SHA or owner-adjudicated equivalent; and document controlled update/review cadence. Pre-provisioning review must diff the exact locked dependency bytes/versions that will execute.

---

## Consolidated closure order

The following should close before first real provisioning or before the authority they protect is granted:

1. **PAPER-1** — prevent database master-password persistence in Terraform state and complete noncircular bootstrap-owned state/key custody.
2. **PAPER-2/PAPER-28/PAPER-31** — make staging/production resource names, environment identities, actor-database credential lanes, and staging exposure controls mechanically disjoint/defined before either environment is applied.
3. **PAPER-22/PAPER-30** — reconcile Terraform apply-role design against the stricter inventory-derived least-authority design and create a real reviewed bootstrap root; fresh review of final bytes remains required.
4. **PAPER-4** — choose executable breakglass custody/succession architecture.
5. **PAPER-24/PAPER-26** — do not connect OIDC/deploy authority to the repository until the owner-required privacy/protection transition is closed or newly adjudicated, and pin the provisioning/deploy supply chain before authority exists.
6. **PAPER-7/PAPER-8/PAPER-9/PAPER-27/PAPER-29** — implement immutable artifact promotion, migration-currency deployment gates, legal-evidence object storage, exact `APP_ENV` deployment identity, and real deploy/rollback execution.
7. **PAPER-10/PAPER-16** — make security observability and readiness gates executable with positive fresh witnesses.
8. **PAPER-18/PAPER-19** — complete MFA recovery and envelope/key-custody execution path.
9. **PAPER-13/PAPER-23/PAPER-25** — close full rebuild inventory, bootstrap audit blind-window procedures, and independent/monthly backup custody.
10. Then re-review OIDC-S1, CMP-S1, NET-S1, KMS grant bytes, and final apply-role bytes as a single pre-provisioning package.

## Boundary and required posture

No finding above is a claim that credentials are currently exposed in a live AWS account; the repository remains pre-provisioning and synthetic. The risk is that the paper package would not safely survive first contact with real credentials and real authority in its current form. The correct posture is therefore **hold provisioning authority**, close or owner-adjudicate the high items, and require fresh byte-level security review of the final integrated implementation before any real apply/deploy/activation.
