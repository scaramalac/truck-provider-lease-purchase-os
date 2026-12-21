# Deployment automation skeleton

Provider-neutral operational scripts for Phase 13. They do not deploy services or activate production workflows.

- `scripts/validate-environment.sh <environment> [request-serving|controlled-operations]`: validates required environment shape, explicit operator confirmation, and distinct database role identities for runtime/migration/backup credentials; request-serving validation is the default and hard-fails if `DATABASE_URL_SYSTEM` or `MIGRATION_DATABASE_URL` is present, even when empty, while controlled-operations validation permits those controlled-job credentials and still checks role separation;
- `scripts/backup-database.sh <environment>`: writes a PostgreSQL custom-format backup, SHA-256 digest, and manifest using `BACKUP_DATABASE_URL` for staging/production after proving backup role separation from the migration-maintained actor role registry;
- `scripts/restore-database.sh <environment> <backup-file>`: restores only after explicit destructive-restore confirmation into `RESTORE_DATABASE_URL` and after verifying the target database's `app.environment` identity;
- `scripts/provision-runtime-roles.py`: creates or updates separated synthetic actor database login roles before migrations without printing credential material;
- `scripts/grant-runtime-access.sh`: reapplies migration-governed least-privilege grants for every registered actor role after migrations or restore drills;
- `scripts/check-runtime-role-topology.sh`: resolves serving/controlled roles from `runtime_actor_role_policy` and fails closed on inheritance, elevated PostgreSQL role attributes, or authority-transfer membership involving runtime roles/the migration owner;
- `scripts/check-runtime-privileges.sh`: verifies representative actor-role insert/update/function-execute privilege boundaries for the supplied runtime URL without printing secrets;
- `scripts/staging-smoke.sh`: runs synthetic staging migrations, runtime grants, seed, validation checks, and staging-like request-server environment attestation evidence.

Database URLs are read from the process environment. `scripts/pg_exec.py` converts them to libpq `PG*` variables inside the child process so passwords are not passed as command-line arguments. Do not write database URLs to files or pass them through shared logs.
