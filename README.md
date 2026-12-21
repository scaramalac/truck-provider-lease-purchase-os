# Truck Provider Lease-Purchase OS

Temporary public development repository for the complete synthetic-data Truck Provider Lease-Purchase OS corrective implementation. Management has temporarily retained public visibility during development; transition to private infrastructure/repository access is a production launch gate. The application uses synthetic development data only. Production contractor activation, binding contract execution, settlement posting, escrow movement, bank payments, title-transfer workflows, live Datatruck access, and production write-back remain disabled.

## Technology

- Next.js App Router, React, strict TypeScript
- PostgreSQL with version-controlled SQL migrations and row-level security
- Custom server-side sessions, invitations, reset tokens, TOTP MFA, and RBAC for the current foundation
- Tailwind CSS
- Vitest and Playwright
- Private local development document storage outside `public/`

Documented deviations from the preferred managed production stack are in `docs/ENVIRONMENTS.md`; implemented security controls and limits are in `docs/SECURITY_CONTROLS.md`.

## Local setup

1. Install PostgreSQL 14+ and create a local development database/user. Alternatively use `npm run db:up`; the compose file maps container PostgreSQL to host port `54329`, so adjust `DATABASE_URL` accordingly.
2. Copy `.env.example` to `.env` and fill request-safe local values. Copy `.env.operations.example` to `.env.operations` and fill controlled local migration/system credentials; operational scripts and test harnesses load `.env.operations`, while the Next request server must never see those variables. `DATABASE_URL` runtime credentials are never a migration fallback. Never commit either private env file.
3. Install dependencies: `npm ci`.
4. Provision the separated local synthetic actor database roles before migration `0223`; use a controlled local PostgreSQL administrator/provisioning URL and do not commit the values:

   ```bash
   PROVISIONING_DATABASE_URL='postgresql://<local-admin-user>:<local-admin-password>@localhost:5432/postgres' python3 deploy/scripts/provision-runtime-roles.py
   ```

5. Apply migrations: `npm run db:migrate`.
6. Seed synthetic data with a private local owner password:

   ```bash
   SEED_OWNER_PASSWORD='<local-only-password>' npm run db:seed
   ```

7. Start the application: `npm run dev`.
8. Sign in as `info@truckprovider.com`, enroll TOTP MFA, and use synthetic data only.

To reset local data:

```bash
ALLOW_DESTRUCTIVE_RESET=1 npm run db:reset
# roles persist outside the database; rerun provision-runtime-roles.py if this is a new cluster
npm run db:migrate
SEED_OWNER_PASSWORD='<local-only-password>' npm run db:seed
```

`db:reset` refuses to run when `APP_ENV=production`, when the database host is non-local, or when `ALLOW_DESTRUCTIVE_RESET=1` is not explicitly set.

## Validation

Run current exact-head validation before relying on a branch; historical corrective evidence is in `docs/FINAL_ACCEPTANCE_AUDIT_CORRECTIONS.md`. Production startup fails closed if synthetic seed users or preview-only authentication exceptions are present.

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run export:public
E2E_OWNER_PASSWORD='<local-only-password>' npm run test:e2e
```

The Vitest suite applies checks against a real PostgreSQL database, including tenant isolation, contractor-scoped document RLS, equipment-assignment concurrency, lifecycle legal/title launch blockers, contractor audit-evidence scoping, escrow principal/interest separation, balanced journal posting, rollback of unbalanced entries, duplicate integration protection, immutable configuration/audit/document controls, canonical commercial options, launch gates, and separation of duties.

## Repository boundaries

Do not copy private implementation files, internal assumptions, legal research, credentials, security architecture, or confidential business records into the public recruiting/education repository. Public exports require an explicit allowlist and management approval. See `docs/PROVENANCE.md` and `docs/TABLE_DISPOSITION.md`.

## Final review package

- [Architecture](docs/ARCHITECTURE.md)
- [Production readiness checklist](docs/PRODUCTION_READINESS.md)
- [Requirements traceability matrix](docs/REQUIREMENTS_TRACEABILITY.md)
- [Final delivery package inventory](docs/FINAL_DELIVERY_PACKAGE.md)
- [User manual](docs/USER_MANUAL.md)
- [Administrator manual](docs/ADMINISTRATOR_MANUAL.md)
- [Deployment instructions](docs/DEPLOYMENT.md)
- [Security assessment](docs/SECURITY_ASSESSMENT.md)
- [Performance results](docs/PERFORMANCE.md)
- [Controlled pilot plan](docs/CONTROLLED_PILOT_PLAN.md)
- [Final defect and risk register](docs/FINAL_RISK_REGISTER.md)
- [Synthetic lifecycle simulation](docs/SYNTHETIC_LIFECYCLE_SIMULATION.md)
- [Ancillary optional services](docs/ANCILLARY_OPTIONAL_SERVICES.md)
