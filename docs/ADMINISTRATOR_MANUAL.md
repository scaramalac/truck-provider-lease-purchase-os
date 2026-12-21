# Administrator manual — synthetic application release

This manual is for technical/system administrators. It does not authorize production activation or paid infrastructure.

## 1. Environment setup

Required local components:

- Node.js 22+;
- PostgreSQL 14+ locally, PostgreSQL 16 in CI;
- npm dependencies from `package-lock.json`;
- a local private request-safe `.env` copied from `.env.example`, plus a local private controlled-operations `.env.operations` copied from `.env.operations.example` for migration, seed, fixture, and controlled-job use.

Initial setup:

```bash
npm ci
npm run db:migrate
SEED_OWNER_PASSWORD='<local-only-password>' npm run db:seed
npm run dev
```

Reset only a local synthetic environment:

```bash
ALLOW_DESTRUCTIVE_RESET=1 npm run db:reset
npm run db:migrate
SEED_OWNER_PASSWORD='<local-only-password>' npm run db:seed
```

`db:reset` refuses production environments, non-local database hosts, and missing explicit destructive-reset confirmation.

## 2. Validation commands

Core validation:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run export:public
npm run scan:secrets
npm run validate:legal
```

Browser validation:

```bash
E2E_OWNER_PASSWORD='<local-only-password>' npm run test:e2e
```

Control/evidence validation:

```bash
npm run test:backup-restore
npm run simulate:lifecycle
npm run simulate:lifecycle
npm run verify:audit-chain
npm run test:performance
E2E_OWNER_PASSWORD='<local-only-password>' npm run test:frontend-performance
```

The lifecycle simulation is intentionally run twice to validate idempotent replay. Runtime evidence is written to ignored directories; reviewed snapshots are under `docs/evidence/`.

Phase 9 frontend validation additions:

- `tests/e2e/responsive-matrix.spec.ts` verifies document-level horizontal containment and shell controls across 360, 390, 430, 768, 1024, 1280, 1440 and 1920 pixel widths for login, representative management workflows and the contractor portal.
- `tests/e2e/mobile-accessibility.spec.ts` includes expanded mobile overflow and axe serious/critical coverage for redesigned management modules and the contractor portal.
- `npm run test:frontend-performance` writes ignored navigation/resource timing evidence to `.frontend-performance/frontend-performance.json`; it is a synthetic Chromium audit, not Lighthouse or real-user monitoring.
- The centralized UI tokens live in `app/globals.css`, Tailwind theme configuration, `components/ui/primitives.tsx`, `components/ui/form-classes.ts`, `components/ui/interactive-table.tsx` and related shell/chart components. Do not reintroduce page-specific hard-coded gray administrative styling.

## 3. Database administration

- Apply migrations only in numeric migration-identifier order through `npm run db:migrate`.
- The migration runner requires an explicit `MIGRATION_DATABASE_URL` loaded from the controlled operations environment; it must not fall back to `DATABASE_URL` runtime credentials. Never place migration or controlled system credentials in the Next request-serving environment.
- Production runtime should use a lower-privilege role that cannot migrate schema.
- Migration rollback is restore-plus-forward-correction, not arbitrary deletion. Follow `docs/MIGRATION_ROLLBACK.md`.
- Do not manually edit posted journals, escrow history, audit history, immutable documents, integration history, or launch-gate evidence.
- After bulk imports or lifecycle simulation in an isolated environment, normal autovacuum/analyze may be needed for current planner statistics. The performance smoke script analyzes relevant tables before measurement.

## 4. User and role administration

1. Invite users by email through Administration.
2. Assign the minimum roles necessary for the person's job.
3. Roles with financial, compliance, legal, audit, executive, launch-gate-critical, or administrative impact require privileged-role assignment authority.
4. Privileged users must complete MFA before protected access.
5. Review active sessions and revoke sessions after loss, termination, role change, or suspicious activity.
6. Contractors must be linked only to their own contractor record through `contractor_users`.
7. Never use shared accounts for preparer/approver/poster roles; separation-of-duties controls depend on distinct identities.

## 5. Organization isolation

- Users may belong to multiple organizations but must explicitly select the active organization.
- Server actions pass organization and contractor context into PostgreSQL RLS settings.
- Cross-organization references are constrained by tenant-aware composite foreign keys.
- Test cross-organization and cross-contractor denial after any authentication, RLS, membership, or data-model change.

## 6. Document administration

- Documents are stored outside `public/` in private local development storage.
- Metadata stores SHA-256, size, content type, classification, retention, legal-hold, ownership, and immutability state.
- Download URLs are short-lived and single-use.
- Ordinary application users cannot overwrite/delete immutable executed or legal-hold records.
- Local heuristic scanning is a development control only. Production requires real malware scanning/quarantine and object versioning/legal-hold support.

## 7. Audit administration

- Audit events are append-only for ordinary runtime access.
- `npm run verify:audit-chain` independently recomputes the hash chain and checks monotonic sequence/fork evidence.
- Database hash chaining is tamper evidence inside the database, not independent immutable storage.
- Before production, implement write-once/off-platform retention and preserve periodic verification output.
- Do not log passwords, MFA secrets, tokens, full bank numbers, document contents, or unnecessary sensitive data.

## 8. Financial controls

- Posted journal entries must balance.
- Corrections use reversal/replacement entries, never historical mutation.
- Preparer, approver, and poster identities must be distinct where required.
- Contractor-owned escrow/maintenance/tire reserves must remain liabilities and never be counted as carrier revenue.
- Exact integer cents are authoritative for posted USD amounts.
- Validate canonical escrow regression after escrow changes: opening principal `$10,000`, accrued interest `$100`, interest paid `$100`, ending principal `$10,000`, ending interest payable `$0`.

## 9. Launch-gate administration

Production consequential actions must remain blocked unless evidence-backed approvals exist. Review these domains before any pilot:

- contractor activation;
- contract execution;
- settlement posting;
- escrow contributions/disbursements;
- bank payments;
- title transfer;
- ancillary service charges;
- Datatruck production integration;
- insurance/tax/permit/filing execution.

A launch-gate approval must include actual evidence references and the required approval domains. Never approve a gate merely to make a workflow pass.

## 10. Backup and restoration

Run periodic validation:

```bash
npm run test:backup-restore
```

The drill validates coordinated database/document restoration. In production, record:

- backup type and timestamp;
- restore start/end;
- data-loss window;
- operator;
- document hash verification;
- runtime grant restoration;
- audit-chain verification;
- defects and corrective actions.

## 11. Incident response

Follow `docs/INCIDENT_RESPONSE.md`. Immediate priorities:

1. Preserve evidence; do not overwrite logs or audit records.
2. Disable compromised sessions/credentials.
3. Contain affected infrastructure.
4. Assess tenant/document/financial/audit exposure.
5. Rotate secrets using approved secret management.
6. Restore only after integrity and legal-hold requirements are evaluated.
7. Record timeline, decisions, approvers, and corrective actions.

## 12. Public export boundary

`npm run export:public` validates that only explicitly allowlisted artifacts are exported. The baseline allowlist is empty. Do not copy private implementation, internal economics, legal research, security architecture, credentials, or confidential records into the public recruiting/education repository.

## 13. Production handoff

Before production handoff, confirm `docs/PRODUCTION_READINESS.md`, `docs/DEPLOYMENT.md`, `docs/FINAL_RISK_REGISTER.md`, and launch-gate evidence are complete. A running application is not production approval.
