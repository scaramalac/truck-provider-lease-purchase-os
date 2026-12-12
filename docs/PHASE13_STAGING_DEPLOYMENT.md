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
- `DATABASE_URL=<staging-runtime-database-url>`
- `AUTH_SECRET=<environment-unique-random-secret>`
- `PRIVATE_STORAGE_ROOT=<staging-private-storage-location>`
- `ALLOW_PREVIEW_DEMO_MFA_BYPASS=false`

Controlled job-only values include `MIGRATION_DATABASE_URL`, `BACKUP_DATABASE_URL`, `RESTORE_DATABASE_URL`, `CONFIRM_ENVIRONMENT`, `SEED_OWNER_PASSWORD`, `BACKUP_ROOT`, and `RUN_FULL_VALIDATE`. They must not be added to the runtime application environment.

## Validation commands

From the repository root on the deployment operator's machine or controlled job runner:

```bash
export CONFIRM_ENVIRONMENT=staging
bash deploy/scripts/validate-environment.sh staging
```

Run database migrations twice to prove repeatability:

```bash
npm ci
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

`staging-smoke.sh` defaults to lightweight validation. Set `RUN_FULL_VALIDATE=1` to run lint, typecheck, unit tests, and build when the staging job has enough time and dependencies.

## Backup and restore drill

Create a backup:

```bash
export CONFIRM_ENVIRONMENT=staging
export BACKUP_DATABASE_URL='<staging-backup-database-url>'
bash deploy/scripts/backup-database.sh staging
```

`BACKUP_DATABASE_URL` is a controlled job credential, not the runtime `DATABASE_URL`. The least-privileged runtime role is intentionally not assumed to have full database backup visibility. The backup job must prove role separation by comparing database role identities, not password-bearing URL strings. Provide `DATABASE_URL` when it is already available to the controlled job; if the runtime credential is intentionally unavailable for credential isolation, provide non-secret `RUNTIME_DATABASE_USER` with the exact runtime PostgreSQL role name instead. The backup script fails closed when neither identity source is present or when both roles resolve to the same user, even if the passwords differ. Because enforced RLS also limits ordinary owners, prefer provider-native snapshots or a read-only backup role explicitly designed and approved to bypass RLS for backup-only use.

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
bash deploy/scripts/check-runtime-privileges.sh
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
