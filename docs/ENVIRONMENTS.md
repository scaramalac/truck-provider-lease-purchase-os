# Environment and managed-service configuration plan

This is a configuration plan, not purchase authorization. Do not purchase services or activate production workflows without explicit management approval.

## Environment separation

| Environment | Purpose | Data | Activation state |
|---|---|---|---|
| Local development | implementation and developer validation | synthetic only | consequential production actions disabled |
| Automated test/CI | migrations, controls, unit/integration/E2E tests | ephemeral synthetic only | disabled |
| Staging | management/UAT validation | synthetic or approved anonymized copies only | disabled |
| Production | future controlled pilot | real data only after legal/security/financial launch gates | initially deployed with activation disabled |

Production credentials and databases must not be shared with development. Use separate managed projects, databases, storage buckets, secrets, and access policies. Destructive reset requires `ALLOW_DESTRUCTIVE_RESET=1` and a local database host in addition to non-production `APP_ENV`.

Local and CI environment files are split by process lane: `.env` is request-safe configuration for the Next server, while `.env.operations` holds controlled migration/system credentials loaded only by operational scripts and test harnesses. The request server fails closed if either controlled credential variable is present in its own process environment.

## Current implementation deviations

1. Authentication/MFA is implemented directly in the application for the local foundation. Supabase Auth or another managed authentication provider should be evaluated before production; migrating must preserve MFA, invitation, reset, revocation, contractor scoping, and audit requirements.
2. Document storage is private local filesystem storage for development. Production should use private object storage with versioning, retention/legal-hold controls, malware quarantine/scanning, and short-lived signed URLs.
3. PostgreSQL 14 is used locally because it is available in the VM package repositories; CI uses PostgreSQL 16. Production should use the selected managed PostgreSQL version after compatibility validation.
4. Malware scanning is not active locally. Uploaded file type/size/extension validation exists, but production must add a quarantine/scanning path before real documents are accepted.
5. Scheduled jobs, structured monitoring, and managed object storage are designed but not yet implemented as production services.
6. The foundation uses the `pg` driver and version-controlled SQL migrations rather than Drizzle/Prisma because core financial, concurrency, RLS, launch-gate, and posting controls are database-native triggers, exclusion constraints, and PL/pgSQL functions. An ORM may be added later only where it does not weaken those controls.

## Proposed managed pilot accounts

Management should create these accounts using company-owned email aliases and a company password manager. Do not send passwords in chat.

1. GitHub organization/repository access
   - Confirm the temporary public development repository has been transitioned to private infrastructure before staging/production use.
   - Require pull requests and CI for `main`.
   - Enable GitHub Advanced Security/Dependabot only if budget-approved; otherwise use standard dependency alerts.
2. Vercel or equivalent managed hosting
   - Create a company team/account in a US region where available.
   - Connect only the transitioned private repository.
   - Create separate production and preview/staging environment variable groups.
   - Do not commit secrets to Git.
3. Supabase or equivalent managed PostgreSQL/storage
   - Create separate development/staging/production projects.
   - Select a US region close to the application host.
   - Enable database backups/point-in-time recovery appropriate for the approved plan.
   - Create least-privileged application database roles; do not expose service-role credentials to browser code.
   - Configure private buckets and object versioning.
4. Email delivery provider
   - Required for production invitations/password resets.
   - Configure SPF/DKIM/DMARC for the approved company domain before activation.
5. Error/structured monitoring provider
   - Configure data scrubbing before enabling.
   - Do not send passwords, tokens, full bank data, settlement files, or document contents.
6. Secret management
   - Use Vercel/Supabase environment secrets or an approved password/secrets manager.
   - Use scoped credentials with rotation and ownership records.

## Required production configuration before activation

- `APP_ENV=production`
- distinct production `DATABASE_URL`
- production `AUTH_SECRET` generated and stored in approved secret management
- correct `APP_URL`
- private object-storage configuration
- email delivery configuration
- monitoring configuration with sensitive-data scrubbing
- backups and restore test evidence
- launch gates still disabled until required legal, financial, security, and management approvals are recorded with evidence


`MIGRATION_DATABASE_URL` must identify the migration/database-owner role for migration execution. The migration runner fails closed when it is omitted rather than falling back to `DATABASE_URL` runtime credentials. Application runtime validation should use a lower-privilege runtime role that cannot execute schema migrations.
