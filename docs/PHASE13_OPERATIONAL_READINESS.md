# Phase 13 staging operational readiness validation

Status: executable validation slice. It checks repository artifacts and operational evidence structure only; it does not deploy, purchase services, rotate secrets, or activate production workflows.

## Validator

Run from the repository root:

```bash
python3 deploy/scripts/check-operational-readiness.py
```

The validator reads `infra/policy/staging-operational-readiness.json` and checks readiness boundaries:

1. **Monitoring alert validation** — required alerts exist, and each alert has a duration, severity, and sensitive-data-boundary annotation.
2. **Backup/restore runbook automation checks** — operational scripts retain destructive-restore confirmation, target-environment identity verification, transactional restore, backup credential separation, runtime grant restoration, and documented restore-drill steps.
3. **Environment drift detection** — runtime and job-only operations examples contain exactly the expected non-overlapping key sets, preventing undocumented environment contract drift.
4. **Secrets-rotation evidence checklists** — required rotation evidence fields exist before any real rotation is approved.
5. **Cost-ceiling policy validation** — staging remains synthetic-only, activation-disabled, and cost-ceiling-controlled at the approved planning ceiling.
6. **Runtime role topology validation** — staging smoke resolves serving/controlled runtime roles from `runtime_actor_role_policy` and fails closed on role inheritance, elevated PostgreSQL role attributes, or authority-transfer membership involving runtime roles/the migration owner.
7. **Request-server environment attestation** — staging smoke must retain the production-server attestation command that writes machine `/login` readiness and controlled-credential-absence evidence without environment values or credential material.

For runtime privilege governance, the validator requires `deploy/scripts/grant-runtime-access.sh` to delegate to `public.align_runtime_privileges(...)`, rejects direct broad privilege mutations in that wrapper, and verifies that migration `0221` retains the migration-maintained `schema_migrations` revocation/read-only grant controls. Privilege policy remains migration-owned rather than duplicated into shell scripts. Role-topology validation is continuous deployment/readiness evidence and does not replace the migration-time fail-closed checks in `0223`.

A passing result means the static operational controls are internally consistent. It does not prove that a real staging service exists, that provider-native monitoring/backups are configured, or that a real deployed staging web process was attested; the current artifact is staging-like local production-server evidence.

## Environment contract split

Runtime application keys remain in `.env.staging.example`. Controlled job-only keys are in `deploy/env/staging-operations.env.example` so migration, backup, restore, and seed credentials do not become long-running application environment variables. `CONFIRM_RESTORE` is intentionally absent from the example because destructive-restore confirmation must be typed deliberately for each drill rather than preconfigured.

Drift examples the validator is intended to catch:

- a runtime example gaining `MIGRATION_DATABASE_URL`, which would violate job-credential isolation;
- an operations example losing `BACKUP_DATABASE_URL`, which would make the backup role undocumented;
- a runbook losing the `ALTER DATABASE ... app.environment` restore identity step;
- monitoring losing backup-age or cost-ceiling alerts;
- cost or activation controls being weakened in the Terraform skeleton.

## Evidence use

When CI is available, run the validator and archive its output with the exact checkout SHA. Until then, local output is provisional operator evidence only.
