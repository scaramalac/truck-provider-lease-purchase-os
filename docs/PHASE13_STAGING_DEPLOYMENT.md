# Phase 13 staging deployment runbook — synthetic fixtures only

Status: documentation skeleton. This runbook does not purchase services, deploy infrastructure, use production credentials, or activate consequential workflows. It is limited to controlled synthetic integration and is not production-ready; see the unresolved production-release blockers in `docs/PHASE13_INFRASTRUCTURE_ARCHITECTURE.md` before any production release decision.

## Preconditions

1. Management has approved a staging infrastructure experiment or test deployment.
2. The repository remains private or the public-exposure transition has been explicitly accepted for staging.
3. Staging database, storage, application host, and secrets are separate from local development and any future production environment.
4. All data is synthetic. Do not restore real contractor, financial, legal, or personal data into staging.
5. The exact commit under review has passed repository CI.

## Environment contract

Copy `.env.staging.example` into the staging secret manager or host environment and replace every placeholder. Do not commit the resulting values. This is the long-running application runtime environment only; migration, backup, restore, and seed credentials remain in the controlled job environment represented by `deploy/env/staging-operations.env.example`.

Required runtime values:

- `APP_ENV=staging`
- `APP_URL=https://<staging-host>`
- `APP_VERSION=<commit-sha>`
- `DATABASE_URL=<staging-anonymous-runtime-database-url>`
- `DATABASE_URL_MANAGEMENT=<staging-management-runtime-database-url>`
- `DATABASE_URL_CONTRACTOR=<staging-contractor-runtime-database-url>`
- `AUTH_SECRET=<environment-unique-random-secret>`
- `PRIVATE_STORAGE_ROOT=<staging-private-storage-location>`
- `ALLOW_PREVIEW_DEMO_MFA_BYPASS=false`
- `STAGING_ACCESS_ALLOWLIST=<comma-separated operator ipv4/cidr entries>` — required in practice: the staging access gate is deny-by-default and fails closed when unconfigured, so a staging deployment without this value serves nothing but the health probe. See `docs/PHASE13_STAGING_ACCESS_CONTROL.md` for the gate semantics, the `0.0.0.0/0` overt-open decision, and the honest edge-layer residual.

Controlled job-only values include `MIGRATION_DATABASE_URL`, `DATABASE_URL_SYSTEM`, `BACKUP_DATABASE_URL`, `RESTORE_DATABASE_URL`, `CONFIRM_ENVIRONMENT`, `SEED_OWNER_PASSWORD`, `BACKUP_ROOT`, and `RUN_FULL_VALIDATE`. They must not be added to the runtime application environment.

## Validation commands

From the repository root on the deployment operator's machine or controlled job runner:

Validate the long-running request-serving environment without controlled-job credentials. Request-serving validation hard-fails if `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL` is present, even when empty:

```bash
CONFIRM_ENVIRONMENT=staging bash deploy/scripts/validate-environment.sh staging request-serving
```

Validate the combined deployment-operator environment used by migration/seed/backup jobs only in the controlled-operations lane:

```bash
CONFIRM_ENVIRONMENT=staging bash deploy/scripts/validate-environment.sh staging controlled-operations
```

Provision separated synthetic actor database roles before the first migration, then run database migrations twice to prove repeatability and atomic post-batch privilege alignment:

```bash
npm ci
python3 deploy/scripts/provision-runtime-roles.py
npm run db:migrate
npm run db:migrate
```

Seed synthetic fixtures only:

```bash
SEED_OWNER_PASSWORD='<random synthetic staging password>' npm run db:seed
```

Run the staging smoke wrapper:

```bash
export CONFIRM_ENVIRONMENT=staging
export SEED_OWNER_PASSWORD='<random synthetic staging password>'
bash deploy/scripts/staging-smoke.sh staging
```

`staging-smoke.sh` builds the production request server, reruns the negative controlled-credential boot probe with `npm run test:request-server-env`, and runs `npm run attest:request-server-env`, which writes `.deployment-attestation/request-server-environment.json`. That machine artifact records staging-like `/login` readiness, Next-loaded dotenv and own-process absence of `DATABASE_URL_SYSTEM` and `MIGRATION_DATABASE_URL`, source evidence hashes, and explicit exclusions for environment values/server output/credential material. Preserve it as smoke evidence; it is not a production deployment or activation. Set `RUN_FULL_VALIDATE=1` to add lint, typecheck, and unit tests after the attestation build when the staging job has enough time and dependencies. The smoke wrapper also runs `deploy/scripts/check-runtime-role-topology.sh` after registry-backed alignment: it resolves enabled request/controlled roles from `runtime_actor_role_policy` and fails closed if any serving/controlled role inherits role attributes, is superuser/BYPASSRLS/CREATEDB/CREATEROLE/replication, or has a direct `pg_auth_members` edge with another runtime role or the migration owner.

## Backup and restore drill

Create a backup:

```bash
export CONFIRM_ENVIRONMENT=staging
export BACKUP_DATABASE_URL='<staging-backup-database-url>'
bash deploy/scripts/backup-database.sh staging
```

`BACKUP_DATABASE_URL` is a controlled job credential, not the runtime `DATABASE_URL`. The least-privileged runtime role is intentionally not assumed to have full database backup visibility. The backup job proves role separation by comparing the `BACKUP_DATABASE_URL` role identity with every enabled request/controlled actor role in the migration-maintained `runtime_actor_role_policy` registry. `MIGRATION_DATABASE_URL` is therefore required in the controlled backup job even though runtime request credentials need not be present. The backup script fails closed when the registry cannot be read, is empty, or contains the backup role identity. Because enforced RLS also limits ordinary owners, prefer provider-native snapshots or a read-only backup role explicitly designed and approved to bypass RLS for backup-only use.

The script writes a timestamped custom-format dump, SHA-256 digest, and manifest under `backups/staging/` unless `BACKUP_ROOT` overrides the destination.

Restore into an isolated restore database, never the source staging database. Before the first restore, database infrastructure must pin the target identity with a database-level setting, for example `ALTER DATABASE <restore-db> SET app.environment = 'staging'`. The restore script refuses targets with missing or mismatched identity.

```bash
export RESTORE_DATABASE_URL='<isolated-restore-database-url>'
export CONFIRM_RESTORE='I_UNDERSTAND'
bash deploy/scripts/restore-database.sh staging backups/staging/<timestamp>/database.dump
```

After restore, reapply runtime grants if required by the managed database provider, then run:

```bash
bash deploy/scripts/grant-runtime-access.sh
# staging-smoke.sh checks each configured actor credential with check-runtime-privileges.sh
npm run verify:audit-chain
npm run test:backup-restore
```

Record restore time, operator, commit SHA, backup hash, findings, and evidence location before considering the drill complete.

## First staging smoke checks

Using only synthetic users/fixtures, verify:

1. `/login` renders;
2. synthetic owner MFA enrollment/login works or is explicitly bypassed only in an approved preview exception;
3. contractor portal renders synthetic data;
4. no production activation banner or control is removed;
5. document upload/download authorization and quarantine behavior still fail closed;
6. launch-gated actions remain blocked;
7. audit-chain verification passes after synthetic events.

## Forbidden in this phase

- production database URLs or credentials;
- real contractor, settlement, escrow, bank, title, tax, insurance, permit, or personal data;
- production write-back or provider activation;
- destructive resets against shared staging data without explicit approval;
- automatic production deployment or activation.
