# Phase 13 infrastructure architecture skeleton

Status: provider-independent implementation skeleton for review. It does not purchase services, deploy infrastructure, activate production workflows, or authorize credentials.

## Architecture goals

1. Keep local, CI, staging, and production isolated by database, object storage, secrets, deployment project, and access policy.
2. Make deployment and recovery procedures repeatable before any managed service is selected.
3. Preserve the existing database-enforced launch gates: infrastructure must never activate contractor enrollment, binding execution, settlement posting, escrow movement, bank payments, ancillary charges, title transfers, filings, insurance, or provider write-back.
4. Use synthetic fixtures only in non-production environments until legal, privacy, security, accounting, and management approvals are recorded.

## Environment-independent component model

| Component | Staging intent | Production intent | Hard boundary |
|---|---|---|---|
| Application hosting | one preview-like staging deployment | one small production deployment, initially inactive | separate projects, domains, env vars, secrets |
| PostgreSQL | managed staging database with synthetic data | managed production database with backups/PITR | separate clusters/projects and roles |
| Object storage | private staging bucket/path for synthetic documents | private production object storage with versioning/legal hold | no public access or shared credentials |
| Secrets | provider secret manager or approved password manager | separate production secret scope | secret references only; never commit raw secrets |
| Monitoring | low-cost logs/uptime/error smoke coverage | production monitoring with scrubbing and alert ownership | no raw payloads, document contents, tokens, or bank details |
| Backup/recovery | scripted database backup/restore drills | managed backups plus coordinated object restore drill | restore requires explicit operator confirmation; backup role must account for forced RLS |
| CI validation | existing repo CI and staging smoke script | deployment evidence before any activation decision | this skeleton does not alter shared CI |

## Environment isolation configuration model

Every deployable environment has these independent attributes:

- `APP_ENV`: exact environment name;
- `APP_URL`: canonical external URL;
- `APP_VERSION`: commit/release SHA;
- `DATABASE_URL`: low-privilege anonymous/pre-tenant runtime role, with `DATABASE_URL_MANAGEMENT` and `DATABASE_URL_CONTRACTOR` as separate authenticated actor runtime roles;
- `DATABASE_URL_SYSTEM`: controlled system-lane role only where a controlled job explicitly requires it, never in the long-running staging/production request-runtime secret scope;
- database-level `app.environment` setting matching `APP_ENV`, used as a destructive-restore safety identity check;
- `MIGRATION_DATABASE_URL`: migration owner role used only by migration jobs;
- `BACKUP_DATABASE_URL`: backup-capable role used only by controlled backup jobs, never by the runtime application;
- `AUTH_SECRET`: environment-unique random secret;
- `PRIVATE_STORAGE_ROOT`: environment-specific private storage location;
- secret references for email/storage/monitoring/provider adapters.

The validation script in `deploy/scripts/validate-environment.sh` checks the contract without needing a cloud provider. It intentionally rejects localhost databases, placeholder values, inherited preview bypasses, mismatched operator confirmation, and shared database role identities across anonymous, management, contractor, controlled-system, migration, and backup credentials for staging/production. Its default `request-serving` lane hard-fails if `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL` is present, even when empty; the explicit `controlled-operations` lane is the only validation mode that may retain those controlled-job credentials.

## IaC skeleton

`infra/terraform/` contains a provider-neutral Terraform skeleton:

- `modules/environment` defines the required environment specification, validation rules, and outputs;
- `environments/staging` instantiates the module for a staging environment using synthetic fixtures;
- no production instantiation is included yet because production service purchase and activation are not approved.

Provider bindings are deliberately not hard-coded. Management has not selected/purchased the final hosting, database, object-storage, email, or monitoring providers. Once selected, provider-specific resources should be added inside small reviewable modules without changing the application-level isolation contract.

## Deployment and recovery automation

New scripts are intentionally provider-independent:

- `deploy/scripts/validate-environment.sh` — validates deployment environment shape and safety confirmations, with separate request-serving and controlled-operations lanes;
- `deploy/scripts/backup-database.sh` — creates a compressed PostgreSQL custom-format backup plus SHA-256 manifest;
- `deploy/scripts/restore-database.sh` — restores a backup into an explicitly named target only after destructive-restore confirmation;
- `deploy/scripts/provision-runtime-roles.py` — provisions separated synthetic actor login roles before migrations without printing credential material;
- `deploy/scripts/grant-runtime-access.sh` — reapplies migration-governed least-privilege actor database grants after migrations or restore drills;
- `deploy/scripts/staging-smoke.sh` — validates the environment, runs migrations twice, applies runtime grants, seeds synthetic data, and optionally runs repository validation commands.

These scripts do not deploy. They are operational primitives a future CI/CD or manual staging runbook can call.

## Monitoring and cost model

`infra/monitoring/alerts.yml` defines provider-neutral alert intent. `docs/PHASE13_SECRETS_MONITORING_COST.md` maps those alerts to implementation requirements and a budget model consistent with the existing `$250/month` pilot ceiling.

## Unresolved production-release blockers

This skeleton is acceptable only for controlled synthetic integration review. It is not production-ready, and the following security corrections must be completed and evidenced before any production release, credential issuance, contractor activation, or real financial/legal operation:

1. Replace or strengthen mutable database-level `app.environment` as the destructive-restore identity control with provider-controlled immutable environment metadata, separate restore credentials, or dual-control evidence that cannot be changed by the target database role.

Runtime table/function privilege governance is implemented separately in migration `0221_runtime_privilege_governance.sql` and documented in `docs/PHASE13_RUNTIME_PRIVILEGE_GOVERNANCE.md`; controlled integration must carry that migration and grant-script correction together with this infrastructure skeleton. Runtime actor identity enforcement and role-aware privilege alignment are implemented in migration `0223_role_derived_actor_identity.sql` and documented in `docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md`. The remaining restore-identity and system-lane extraction blockers are intentionally documented rather than implemented here because production security-model changes require coordinator approval.

## Non-goals for this phase slice

- no cloud account creation or purchase;
- no production resource deployment;
- no credential issuance or storage;
- no database migration;
- no production contractor/legal/financial operation;
- no provider-specific API integration;
- no provider-specific production deployment automation; CI bootstrap edits are limited to explicit synthetic role provisioning required by migration `0223`.
