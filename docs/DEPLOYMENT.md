# Deployment instructions

These instructions prepare staging or a disabled production deployment. They do not authorize purchasing services, activating production workflows, or enrolling real contractors.

## 1. Repository and access preparation

1. Confirm the repository privacy transition has been completed before staging or production. During synthetic development the repository is temporarily public by management direction.
2. Protect `main`: require pull request, passing CI, and required human review.
3. Restrict collaborator access to named company personnel and approved automation.
4. Enable Dependabot alerts or an approved equivalent if available within budget.
5. Confirm no credentials exist in Git history before production use. If any exposure is found, rotate affected credentials and preserve evidence for assessment.

## 1a. The deployment act (PAPER-9, byte-implemented)

The deployment workflow performs the complete act through `deploy/scripts/deploy-ecs.sh` — no placeholder steps. Ordering contract, fail-closed at every transition:

1. **Rollback witness capture** — the pre-deployment task definition revision is captured before any mutation; deployment without a rollback anchor refuses to start.
2. **Migration task witness** — the migration task runs to completion and must exit 0 before any serving-plane change. Schema before serving, always.
3. **Migration-currency gate** — the PR157 witness verifies the database exactly matches the artifact-embedded migration chain (exact-match semantics). Noncurrency aborts before service update; the serving plane is untouched at that point.
4. **Digest-pinned revision** — the new task definition revision carries the registry-attested immutable image digest, never a mutable tag. Tag-shaped references are refused before any AWS call.
5. **Service update + stabilization wait** — bounded.
6. **Executable smoke** — `/api/health` must return 200 through the ingress path within the retry budget. Echo-checks and tautologies are not smoke.

**Failure classification and rollback decision authority**: at pilot, rollback authority is automated policy, not human-in-loop — stabilization failure or smoke failure triggers rollback to the captured prior revision automatically. The rollback itself must stabilize AND pass health verification before the verdict is complete; rollback failure is a distinct louder verdict (`rollback-stabilization-failure` / `rollback-health-failure` — manual incident posture), never silently composited into a deploy failure.

**Scope honesty**: this rollback is the SERVICE-level rollback (serving revision). Schema rollback is deliberately NOT part of the deployment act — migrations are forward-only and the data-layer recovery path is restore-plus-forward per `docs/MIGRATION_ROLLBACK.md`. A deployment that passes the migration gate but fails smoke rolls back serving bytes only; the schema stays forward, which is exactly what forward-only doctrine requires.

**Local validation**: `DEPLOY_DRY_RUN=1 bash deploy/scripts/deploy-ecs.sh ...` prints the exact AWS API call sequence and verdict transitions without executing anything; `tests/unit/deploy-act-ordering.test.ts` machine-pins the ordering, the mutable-tag refusal, and the workflow wiring (15 tests). Never executable without provisioning — the deploy role, cluster, and repositories are owner-approved infrastructure, registered not pretended.

## 2. Create isolated environments

Create separate staging and production infrastructure. Never share databases, object buckets, secrets, or admin credentials across environments.

Required environment variables:

| Variable | Purpose | Rule |
|---|---|---|
| `APP_ENV` | `staging` or `production` | exact lowercase environment name |
| `APP_URL` | canonical application URL | no trailing path |
| `AUTH_SECRET` | encrypt/sign authentication data | generated randomly, stored only in approved secret manager |
| `DATABASE_URL` | least-privileged runtime database role | never exposed to browser code |
| `MIGRATION_DATABASE_URL` | migration/database-owner role | deployment job only; not application runtime |
| `APP_VERSION` | deployed commit or release identifier | set by CI/CD |

Do not commit `.env`, `.env.operations`, or secrets. Use hosting-provider secret storage; request-safe application settings and controlled operations credentials must remain separate secret scopes.

## 3. Provision managed PostgreSQL

1. Select a US region approved by management.
2. Create separate staging/production databases.
3. Enable automated backups and point-in-time recovery if available.
4. Create a migration owner role and a separate runtime role.
5. Grant runtime only required table/function/sequence permissions. The runtime role must not own schema or run migrations.
6. Apply migrations:

   ```bash
   npm ci
   npm run db:migrate
   ```

7. Verify repeat migration execution:

   ```bash
   npm run db:migrate
   ```

8. Run smoke validation in a non-production database before production deployment:

   ```bash
   npm run lint
   npm run typecheck
   npm run test
   npm run build
   npm run validate:legal
   npm run scan:secrets
   npm run test:backup-restore
   ```

## 4. Provision private document storage

1. Create separate private buckets for staging and production.
2. Disable public access.
3. Enable object versioning.
4. Enable retention/legal-hold or object-lock capability appropriate for executed documents after counsel approval.
5. Create least-privileged server credentials. Never expose write/delete credentials to browser code.
6. Add production-grade malware scanning/quarantine before accepting real documents.
7. Update the storage adapter configuration. Validate upload, authorized download, denied cross-contractor access, overwrite protection, deletion protection, and restore behavior using synthetic files first.

## 5. Configure authentication and email

1. Generate a unique production `AUTH_SECRET` using approved secret management.
2. Decide whether to retain the reviewed custom authentication implementation or migrate to Supabase Auth/managed equivalent. Migration must preserve MFA, invitations, resets, revocation, throttling, contractor scoping, organization selection, and audit behavior.
3. Configure an approved email provider.
4. Verify the sending domain and SPF/DKIM/DMARC.
5. Send test invitation/reset messages only to management-controlled synthetic addresses.
6. Confirm links expire, tokens are single-use, sessions can be revoked, and privileged users must complete MFA.

## 6. Configure monitoring and audit retention

1. Configure structured application logs and error monitoring.
2. Scrub passwords, tokens, MFA secrets, bank details, document contents, settlement files, and unnecessary personal data.
3. Configure uptime and database-health alerts.
4. Configure immutable/off-platform audit export retention, such as object-lock storage or an approved independent logging service.
5. Run `npm run verify:audit-chain` after synthetic events and preserve verification output as evidence.

## 7. Deploy application

1. Build using the exact commit under review.
2. Run migrations with the migration role before or during deployment using a controlled migration job.
3. Start the runtime using the least-privileged database role.
4. Verify `/login` renders and no synthetic seed owner password is reused in production.
5. Create the initial company-owner account through a controlled invitation/bootstrap procedure approved by management.
6. Confirm production consequential actions remain blocked by launch gates.
7. Record the deployed commit SHA, migration version, configuration version, package hash, deployer, timestamp, and rollback procedure.

## 8. Restore drill before pilot

1. Create a database backup and coordinated document-object backup.
2. Restore into an isolated restore environment.
3. Reapply runtime grants if the restore process drops them.
4. Verify document availability by hash and authorized download.
5. Verify audit-chain integrity.
6. Record time-to-restore, data-loss window, operator, evidence location, and defects.
7. Do not proceed to pilot until restoration passes.

## 9. Activation remains disabled

Deployment alone does not activate the business program. The following require separate evidence-backed approvals and must remain disabled until then:

- real contractor activation;
- binding contract execution;
- settlement posting;
- escrow contributions/disbursements;
- bank payments;
- ancillary service charges;
- production title-transfer workflows;
- real filings/permits/insurance;
- production Datatruck write-back.

## 10. Rollback

1. Stop writes and preserve evidence.
2. Roll back application code to the prior verified commit.
3. Do not automatically reverse financial/audit migrations. Follow `docs/MIGRATION_ROLLBACK.md`.
4. Restore the prior database/document backup if schema incompatibility or data corruption requires it.
5. Record incident, approvals, affected records, and verification results.

## Direct database access restrictions (production)

This section is the runbook required by remediation item R-8. It is exact about what is machine-enforced versus procedure-enforced.

### Machine-enforced protections

The following are enforced in code or schema and verified by test machinery:

1. `scripts/reset-db.ts` refuses to run when `APP_ENV=production`, refuses unless `ALLOW_DESTRUCTIVE_RESET=1` is explicitly set, and refuses against any non-localhost database host. This protects script entry points only.
2. Runtime database roles (`lpos_runtime_*`) are least-privileged: they do not own schema, cannot run migrations, cannot drop tables, and are constrained by row-level security. Append-only evidence tables reject UPDATE/DELETE at the database layer regardless of role.
3. Migration-owner credentials are scoped to the deployment job and are never present in application runtime environments.

### NOT machine-enforced — honest disclosure

Direct `psql`/`dropdb` access using the migration-owner or database-superuser credentials outside the reset script is **not machine-blocked**. Anyone holding those credentials can destroy the production database regardless of script-level protections. This surface is procedure-enforced only, except where the hosting provider's platform controls apply (see below).

### Credential custody (procedure-enforced)

1. Production migration-owner and superuser credentials are held exclusively in the approved secret manager; they are never stored in the repository, in developer dotenv files, or in CI logs.
2. Named credential holders: only the deployment automation identity and the designated operations officer hold production database credentials. Access is individual, never shared.
3. Contractor runtime credentials are distinct per environment and carry no schema ownership.

### Break-glass procedure

1. Direct production database access occurs only under a documented break-glass event: a written incident record opened before access, naming the operator, the reason, and the expected operations.
2. Every break-glass session is conducted through a logged channel (provider query editor with audit logging, or a session-recording bastion). Interactive unlogged psql access to production is prohibited.
3. After the event, credentials used are rotated if they were exposed outside the secret manager, and the incident record is closed with the operations performed.

### Provider-level protection (platform-dependent, manual-evidence)

Where the hosting platform permits, production deletion protection must be enabled at the provider level: deletion-protection flags on the database instance, separation of the database-admin credential scope from application deploy credentials, and provider audit logging of administrative actions. Verification of this configuration is a **manual-evidence item**: it is confirmed in deployment configuration review and cannot be machine-verified from this repository, because the repository does not control the provider account. The review evidence is recorded in the compliance evidence chain.
