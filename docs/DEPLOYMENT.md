# Deployment instructions

These instructions prepare staging or a disabled production deployment. They do not authorize purchasing services, activating production workflows, or enrolling real contractors.

## 1. Repository and access preparation

1. Confirm the repository privacy transition has been completed before staging or production. During synthetic development the repository is temporarily public by management direction.
2. Protect `main`: require pull request, passing CI, and required human review.
3. Restrict collaborator access to named company personnel and approved automation.
4. Enable Dependabot alerts or an approved equivalent if available within budget.
5. Confirm no credentials exist in Git history before production use. If any exposure is found, rotate affected credentials and preserve evidence for assessment.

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
