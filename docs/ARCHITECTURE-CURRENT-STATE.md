# Architecture — Current Integration State

Status date: 2026-12-17. Prepared for the `devin/phase11-ancillary-election-consent` integration branch from the product tree visible to this lane on 2026-12-17. The branch is actively receiving fleet coordination commits, so treat this as a point-in-time architecture record rather than certification evidence; the exact publication commit is recorded in technical-writer lane evidence.

This document describes what is implemented now. It does not claim production readiness, legal approval, real provider integration, contractor activation, or permission to use real data. Where existing documents describe target production architecture, this document favors the implemented integration-branch reality.

## Executive truth statement

The repository currently implements a **synthetic-data Next.js/PostgreSQL modular monolith** for a truck lease-purchase transportation management system. It is not a deployed production service and it is not a collection of independent microservices. Most consequential business rules are enforced close to the database with SQL migrations, triggers, constraints, row-level security, immutable/append-only records, and transaction-scoped actor context.

The system has substantial working surfaces for management, contractor portal users, legal workflow, synthetic electronic signing, settlement/accounting, equipment ownership, ancillary services, performance intelligence, imports, reports, audit evidence, and operational readiness. All legally or financially consequential activation remains blocked or synthetic-only.

The most important current-state qualifiers are:

1. **Synthetic boundary is active.** Real contracts, signatures, contractor/company data, purchases, bank payments, production filings, title transfers, and provider write-back are not authorized. This is an authorization/activation boundary, not a comprehensive technical guarantee that real-world data cannot be entered into nonproduction records.
2. **Legal documents are inventory/templates, not executable agreements.** The current inventory contains 49 documents, all still requiring counsel/business approval before production execution.
3. **Electronic signing is provider-neutral but synthetic-only.** No real sandbox or production e-signature adapter has been validated.
4. **Authentication is application-owned and in transition.** Separated database actor roles exist, but the runtime privilege model still contains documented transitional broad access pending CUT/AUTH-B and later hardening lanes.
5. **PostgreSQL is the control plane.** Financial correctness, legal gates, evidence lineage, idempotency, tenant/contractor scoping, concurrency controls, and audit chaining are primarily database-enforced rather than merely application-convention-enforced.
6. **External services are prepared boundaries, not active dependencies.** Managed PostgreSQL, object storage, malware scanning, email delivery, monitoring, accounting/banking integrations, live Datatruck access, and real provider credentials remain external dependencies.

## Static implementation inventory

At the reviewed snapshot the repository contains approximately:

| Area | Current inventory |
|---|---|
| Application routes | 47 page routes and 17 route handlers under `app/` |
| Library/domain modules | 121 TypeScript files under `lib/`; major module directories include `actions`, `ancillary`, `auth`, `contracts`, `documents`, `evidence`, `finance`, `integrations`, `legal-workflow`, `lifecycle`, `operations`, and `performance` |
| Database migrations | 244 SQL migration files |
| Tests | 161 unit-test files (165 total files under `tests/unit/`, including 4 helpers) and 21 Playwright end-to-end specifications (22 total files under `tests/e2e/`, including 1 helper) |
| Operational/product scripts | 56 total files under `scripts/` (52 TypeScript/MJS automation files plus Python/fixture/configuration files) and 12 files under `deploy/scripts/` |
| Infrastructure skeleton | provider-neutral Terraform module/staging example under `infra/terraform/`; no deployed infrastructure |

Migration filenames span numeric identifiers 1 through 248. Numeric gaps currently are `210`, `216`, `217`, `218`, `219`, `220`, and `232`; documented z-suffix exceptions are `0158z`, `0181z`, and `0204z`. The current chain ends at `0248_posting_batches_source_unique_constraint_rename.sql`. The migration-list control is dynamic rather than a handwritten static array: on a fresh LF-conformant checkout, `node scripts/sync-migration-list.mjs --check` reports `dynamic reconciliation conformant (244 migrations)` with committed-blob/CI-observed manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` at this snapshot. QA has identified that long-lived CRLF Windows worktrees can instead emit `91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b` because current hashing consumes raw working-tree bytes; that discrepancy is an unresolved validation-evidence canonicality defect queued for batch adjudication, not evidence of a different migration order. Host-local raw-worktree hashes should not be treated as binding cross-host evidence unless they carry LF-canonical provenance.

## Runtime topology

```mermaid
flowchart LR
  Browser[Management browser or contractor portal browser] --> Next[Next.js App Router modular monolith]
  Next --> Auth[Application session, organization selection, TOTP MFA, RBAC checks]
  Next --> Actions[Server actions and route handlers]
  Actions --> Guards[Permission, actor-lane, organization, contractor, MFA, launch-gate checks]
  Guards --> RuntimeRoles[Separate PostgreSQL runtime credentials]
  RuntimeRoles --> PG[(PostgreSQL)]
  PG --> RLS[Forced row-level security on governed tables]
  PG --> Triggers[Legal, financial, immutability, concurrency, overlap and lifecycle triggers]
  PG --> Ledger[Double-entry ledger and settlement/escrow state]
  PG --> Audit[Append-only audit events and hash-chain controls]
  Actions --> Storage[Private object storage abstraction]
  Storage --> Local[Local private filesystem backend - current configured backend]
  Storage -. future .-> Object[Private versioned object storage - external production dependency]
  Actions --> Exports[CSV/XLSX/PDF/report artifact generation]
  Actions --> Integrations[Datatruck CSV/reference adapters and synthetic provider boundaries]
```

Browser code does not receive service-role or migration credentials. Long-running request-serving environments are designed to exclude `DATABASE_URL_SYSTEM` and `MIGRATION_DATABASE_URL`; controlled operational jobs may carry those credentials only in the explicit controlled-operations lane.

## Application surface

### Management/authenticated surface

The authenticated application includes dashboards and operational pages for:

- administration and management decisions;
- contractors and contractor detail/profile;
- equipment, equipment financing, ownership progress, and lease agreement preparation;
- settlements, disputes, escrow/reserves, profitability, reports, operating KPIs, operations, compliance, and integrations;
- legal documents, legal workflows, workflow detail, and management signing/countersigning;
- ancillary revenue/services;
- performance management, analytics, operations, policy, screening, and snapshots;
- UAT/help and organization selection.

### Contractor portal surface

Contractor-facing pages include the portal home, agreement list/signing ceremony, performance report, settlement detail, and settlement CSV export. Contractor access is scoped by contractor identity and organization context, but cross-tenant rebinding within a database actor class is still application-enforced defense-in-depth rather than a complete database-authenticated tenant boundary.

### Public/auth surface

Public or pre-authentication routes include login, invitation acceptance, password reset, MFA setup, forbidden, and organization selection support. Authentication uses application-owned sessions, invitations, reset tokens, TOTP MFA, role/permission resolution, and database governed functions.

### Route-handler/API surface

There are 16 API route handlers under `/api` plus the contractor statement CSV route. Important families are:

- audit export;
- authenticated document download;
- finance general-ledger/profitability exports;
- legal document package/version/redline artifacts;
- legal workflow CSV/XLSX/PDF reports;
- performance report exports;
- ancillary report export;
- synthetic signature webhook ingestion at `/api/webhooks/signature/[provider]/[organizationId]`.

These routes are not a public stable API contract. They are server surfaces for the monolith's UI, export, and controlled integration behavior.

## Database and control-plane architecture

### Migration chain

The schema is built by ordered SQL migrations. `tests/unit/database-foundation.test.ts` now derives the migration list with `readdirSync(...).filter(...).sort()` rather than relying on a handwritten union-prone static array. `scripts/sync-migration-list.mjs` validates filename shape, duplicate numeric IDs, documented z-suffix exceptions, dynamic reconciliation, and a SHA-bound manifest. This is the durable repair for the prior cascade/static-list drift class.

### Tenant and actor model

Tenant-owned records generally carry `organization_id`; contractor-owned records carry contractor scope directly or through tenant-aware parent keys. Many tables use composite `(id, organization_id)` foreign keys so child rows cannot reference a parent in another tenant. RLS uses transaction-local organization, contractor, and user settings as scoping inputs.

`lib/db.ts` selects separate database credential pools by actor class:

- management contexts use `DATABASE_URL_MANAGEMENT`;
- contractor contexts use `DATABASE_URL_CONTRACTOR`;
- controlled system contexts use `DATABASE_URL_SYSTEM`;
- anonymous/pre-tenant contexts use `DATABASE_URL_ANONYMOUS` when present, otherwise `DATABASE_URL`.

Migration `0223` derives `app_actor_type()` from the registered database role rather than trusting a mutable `app.actor_type` setting. `withDbContext` verifies that the connected role resolves to the requested actor lane and rolls back on mismatch.

This is stronger than mutable actor spoofing, but it is not yet final least privilege. Migration `0225` explicitly records open blockers for broad transitional business-table privilege classification, including legacy mutable access and deferred anonymous/business-table narrowing. Migration `0230` forces RLS on core auth control-plane tables and preserves narrow management RBAC reference reads. The remaining CUT/AUTH-B work and per-table least-privilege classification are unresolved production blockers.

### Immutability, corrections, and idempotency

The design avoids ordinary destructive correction of consequential records:

- posted financial records reject ordinary update/delete and use linked reversals/replacements;
- evidence and approval primitives are append-only;
- template versions, generated contract inputs/artifacts, signature envelope document membership/hashes, ancillary charge facts, and many legal/financial lineage fields are immutable after controlled transitions;
- exact retry keys and source references are normalized and database-constrained so repeated submissions do not create duplicate financial or document effects;
- correction and reversal records carry predecessor lineage rather than overwriting history;
- concurrency uses database constraints, row locks, advisory locks, exclusion constraints, and transaction-scoped serialization rather than browser-hidden state.

### Audit evidence

Audit events are append-only under ordinary access and use database-generated previous/current SHA-256 chain state plus monotonic ordering. `npm run verify:audit-chain` is the focused verification command. Recent audit insertion rules require audit evidence to share the caller's transaction client when the surrounding work is transactional, so audit rows commit or roll back with the business mutation rather than crossing connection boundaries.

This is tamper-evident database evidence, not independent off-platform immutable retention. Production still requires write-once/object-lock or independently signed external retention.

## Domain architecture

### Identity, authentication, RBAC, and tenancy

Implemented:

- custom email/password sessions with expirations/revocation;
- invitation and reset-token workflows;
- TOTP MFA enrollment and verification;
- organization membership selection;
- role/permission resolution;
- actor-aware database session context;
- production isolation checks that fail closed when controlled credentials or preview-only exceptions appear in the wrong process.

Important limitation: authentication assurance is partly application-tier-bound. Database functions enforce state transitions and monotonic OTP step consumption, but they do not independently prove TOTP possession. Custom authentication remains a production-review decision; migration to managed authentication has not occurred.

### Contractor, equipment, lifecycle, and ownership

The system models contractors, contractor users, applications/onboarding, equipment units, assignments, purchase schedules, installments, payment events, equipment history, title-transfer events, market valuations, acquisition records, financing delinquency, credit-loss assessment, repossession/recovery, and portfolio snapshots.

Equipment assignment and escrow/purchase timing rules use database constraints and transactional controls. Title transfer is gated by legal and financial state rather than being a simple status edit.

### Contracts and transaction-specific generation

`lib/contracts/generation.ts` implements nonbinding contract-package generation:

1. validate transaction input against the controlled field dictionary;
2. capture immutable snapshots of current legal template versions;
3. lock the transaction input before generation;
4. select applicable documents from transaction facts;
5. render HTML/DOCX/PDF artifacts; PDF bytes include time-varying creation metadata/document IDs and package manifests include generation timestamps, so artifacts are immutable once stored but not byte-reproducible across equivalent generation runs;
6. validate cross-document consistency and unresolved-field behavior;
7. hash artifacts and package ZIPs;
8. store artifacts in private object storage;
9. link generated documents into the legal workflow checklist.

Generated artifacts visibly remain nonbinding synthetic artifacts. Post-event amendment/regeneration workflows are incomplete.

### Legal lifecycle and electronic signature

Phase 11 adds a legal lifecycle architecture centered on:

- a 49-document inventory and deterministic manifest;
- applicability rules and fact provenance;
- workflow definitions/instances/stages/required documents;
- dependency rules and exceptions;
- signatories, electronic consent, package intent, signature requests/envelopes/recipients/fields/events;
- embedded synthetic signing sessions;
- manual execution/wet-signature review;
- executed-document and delivery records;
- webhook intake, quarantine, reconciliation, and audit evidence.

The provider boundary is real architecture, but the only operational provider is synthetic. The synthetic adapter keeps provider envelope state in process-local memory rather than durable external state, so provider-dependent cancellation, completion marking, reconciliation, and signed-artifact retrieval are same-process nonproduction simulation behavior. Webhook validation uses exact-body HMAC verification, organization-scoped derived secrets, timestamp freshness controls, endpoint binding, body-size/rate controls, trusted-proxy rules, redacted quarantine retention, duplicate handling, and non-regressing status reconciliation. These controls do not constitute real vendor validation.

Webhook evidence is not uniformly append-only: raw payload/header evidence is immutable while retained, processing state can advance, and expired unverified quarantined rows can be purged under retention controls. Embedded-session completion contains a sequential-signing-order guard for sequential envelopes, but that guard currently lacks dedicated positive or negative test coverage.

Synthetic electronic completion paths write executed-document rows with `independent_validation_status='validated'` as part of the workflow itself; that status is not independent artifact validation. Manual wet-signature verification writes the same status only after a distinct-user review, but no independent artifact-validation service exists.

Database legal gates in migrations `0114`-`0116` connect legal execution state to contract execution, contractor activation, equipment assignment, settlement posting/lines, ancillary charges, and title transfer. Production rows fail closed without validated execution/delivery evidence. Synthetic fixtures are exempt or allowed only under the documented synthetic boundary and test transaction setting, so seed/UAT simulations can exist without pretending to be legal execution.

Missing or incomplete legal capabilities at the integration tip include real provider integration, enhanced identity proofing, contractor-facing E-SIGN consent withdrawal flow/disclosure, final PDF coordinate/operative-text validation, amendment/reissue workflows, reminders, legal deadline calculation/escalation, continuous completeness audits, recipient-specific database-enforced executed-copy delivery completeness, production delivery/access logging, and external immutable retention. Schema/dashboard primitives for amendments (`signature_amendment_records`) and deadlines (`legal_deadlines` plus a command-center count) exist but are not wired into operational engines.

### Settlement, accounting, escrow, and purchase finance

The settlement engine calculates gross linehaul/accessorial pass-through, contractor compensation, deduction ordering, protected-floor treatment, deferrals, recoupment, reserve handling, chargebacks, and adjustment credits/debits. The protected-floor waterfall orders deduction candidates and records per-line proof rows. Ancillary pass-through charges cannot be silently deferred inside settlement waterfall accounting; they must be resolved or explicitly handled before settlement issuance.

Accounting uses a double-entry chart/ledger, journal entries/lines, accounting periods, posting batches, reversal-linked corrections, reconciliation records, external GL mappings, and source/idempotency correlation. Settlement posting creates linked financial facts rather than mutable summary edits.

Escrow/reserve handling includes escrow accounts/transactions, interest periods/postings, maintenance/tire reserve treatment, refunds, and exact daily-balance/interest evidence. Equipment purchase finance includes schedules, installments, payment applications, purchase-credit accrual/resolution, payoff/title linkage, and strict input/idempotency controls.

### Ancillary optional services

Ancillary services are a synthetic management/disclosure/charging subsystem covering service catalog and price versions, contractor elections, consent evidence, disclosures, optional insurance/tax/permit-related services, rental inventory, maintenance orders, charge events, financial decomposition, settlement linkage, and profitability reporting.

The current consent/election chain is deliberately strict:

- active elections require affirmative election and typed consent evidence;
- exact disclosed terms are immutable and hash-bound;
- durable request keys prevent duplicate submission effects;
- lineage/reconciliation evidence controls activation;
- suspended/pending/quarantined elections cannot advance charges;
- charge facts are immutable and corrections use typed reversal/refund events;
- cyclic settlement/journal/document history is represented through ancillary charge ledger links.

Contractor-facing projections intentionally omit internal margins, compensation arrangements, and entity-level economics. Real fees, insurance, filings, permits, and contractor enrollment remain inactive.

### Performance intelligence

The performance subsystem models drivers, contractor assignments, scorecard policies/versions, metric definitions, canonical events, source records, adjudications, exposure records, roadside inspections, violations, telematics events, load offers, availability, equipment incidents, complaints, financial obligations, compliance requirements, alerts, snapshots, analytics, and reports.

It is a decision-support and evidence system, not an automatic legal/adverse-action engine. The intended boundary is that factual legal workflow events may be visible, but legal status must not silently mutate legal rights or trigger hidden penalties.

### Documents, evidence, approvals, and governance

Documents use a private object storage abstraction. The current configured backend is local private filesystem storage outside `public/`, with SHA-256 object identity, type/size/extension/signature validation, and local heuristic scanning for executable/active-content markers. This heuristic is not production-grade malware scanning.

Shared primitives include:

- `evidence_references` for typed, hash-bound, tenant-scoped evidence;
- `approval_events` for prepared/reviewed/approved/posted/correction/reversal lineage;
- launch gates and approvals;
- workflow definitions/instances/events;
- governance controls and risk registers;
- notifications/corrective actions.

These primitives are implemented and already adopted in ancillary consent/custodial verification, pass-through settlement correction, legacy classification confirmation, and Datatruck import approval flows. Adoption remains incomplete: legal workflows and other domain workflows must still bind evidence and approval lineage to concrete subjects and controlled state transitions before production reliance.

### Integrations and imports

Integration support is primarily offline/reference/CSV-oriented. Implemented pieces include CSV parsing/validation, control totals, idempotency keys, external-record identity, payload hashes, import batches/rows/entity mappings, Datatruck reference mappings, mock provider boundaries, retry execution, and contract-runner utilities.

The settlement-line CSV path intentionally fails closed rather than marking unsupported rows imported. There is no live Datatruck API connection, write-back, production accounting integration, bank feed, or real e-signature provider connection.

### Operational infrastructure

`infra/terraform/` contains a provider-neutral skeleton with an environment module and staging example only. `deploy/scripts/` includes environment validation, runtime-role provisioning, grants, backup/restore, runtime privilege checks, operational readiness checks, and staging smoke primitives.

These are operational building blocks, not evidence of deployment. No cloud account, managed database, production object bucket, email service, monitoring service, or production host has been provisioned by this repository state.

## Production dependency and activation boundary

The following remain external dependencies or approval gates, not implemented production facts:

1. private repository/infrastructure transition and historical public-exposure assessment;
2. managed PostgreSQL with backups/PITR, network controls, and least-privilege roles;
3. private versioned object storage with retention/legal hold and signed access;
4. production malware scanning/quarantine;
5. email delivery with verified domain and SPF/DKIM/DMARC;
6. monitoring/error tracking with sensitive-data scrubbing;
7. independent immutable/off-platform audit retention;
8. real provider sandbox and production e-signature approval;
9. attorney approval of exact templates, execution methods, jurisdictions, title/UCC/notarization/government-form handling, retention, and legal-hold procedures;
10. accounting/tax/legal approval of contractor classification, financing characterization, escrow/reserve treatment, ancillary compensation, and financial disclosures;
11. bank/accounting/Datatruck credentials and approved integration scope;
12. production backups/restore drills in the actual provider;
13. edge/WAF/rate-limit infrastructure;
14. final management go/no-go authorization.

Until those exist, activation controls must remain closed for production contractor activation, binding execution, real settlement posting, escrow movement, bank payments, title transfer, ancillary charges, filings/permits/insurance, and external write-back. At the current schema level, legal workflow production authorization is hard-disabled (`operational_activation_status <> 'production_authorized'` and `activation_blocked=true`); artifact-backed launch gates protect consequential non-synthetic writes, but they are not a complete provider-approval or production-deployment activation workflow.

## Known transitional limitations

These limitations are part of the honest current architecture:

1. **Runtime privileges are transitional.** Broad `legacy_mutable`/transitional rows remain documented in the privilege registry pending per-table least-privilege classification.
2. **Tenant rebinding is not a complete database-authenticated tenant boundary.** Organization/contractor GUCs are client-settable scoping inputs inside an authenticated actor class; application checks and RLS provide defense in depth.
3. **System-lane extraction is incomplete.** Some request-adjacent authentication, audit, administrative, and webhook flows still use controlled system-lane patterns that must be narrowed or replaced.
4. **Mutable environment identity is insufficient.** Database-level `app.environment` is not a standalone destructive-restore control; production requires provider-controlled immutable environment metadata or dual-control evidence.
5. **Local malware scanning is heuristic only.** It is useful development defense but not a production scanning service.
6. **Legal lifecycle is incomplete.** Real provider execution, amendment/reissue, reminders, deadlines, completeness audits, enhanced identity proofing, and production delivery/retention are not implemented.
7. **No production deployment exists.** Terraform and scripts are reviewable skeletons/primitives, not running infrastructure.
8. **Fleet validation is separate from product truth.** Integration-branch certification, convergence, scanner, and release-candidate evidence remain coordination concerns; this document does not certify them.
9. **Migration hash evidence is host-EOL-sensitive pending batch repair.** `.gitattributes` declares migration SQL LF-canonical, and fresh checkouts preserve that form, but pre-attribute CRLF working trees can produce different raw migration/manifest hashes and false immutability mismatches. The coherent normalize-versus-fail-closed doctrine across runner, ledger, release evidence, and manifest tooling remains an explicit migration-steward/CTO batch decision.

## Validation map

Common validation commands in the current repository are:

```bash
npm run lint
npm run typecheck
npm run test
npm run validate:migration-list
npm run validate:phase12
npm run validate:legal
npm run scan:secrets
npm run verify:audit-chain
npm run scan:evidence-dependencies
npm run build
npm run test:e2e
npm run validate
```

`npm run validate` currently chains lint, typecheck, unit tests, migration-list validation, evidence-dependency scanning, and build. Heavy database-dependent tests require the documented separated local/CI database roles and synthetic environment. Passing tests in a reused local database is not the same as final exact-candidate certification.

The repository also contains synthetic certification machinery in `lib/integrated-validation-collector.ts`, `lib/integrated-validation-executors.ts`, and `scripts/integrated-validation-collect.ts` for exact-commit provenance, product/evidence surface separation, harness-input presence, and related release-candidate probes. That machinery is coordination/validation infrastructure, not a production runtime feature, and its presence does not certify the current branch.

## Relationship to other architecture documents

- `docs/ARCHITECTURE.md` remains the concise baseline overview.
- `docs/PHASE11_ARCHITECTURE.md` is the legal/signature design document; some statements are design intent rather than implemented fact.
- `docs/PHASE13_INFRASTRUCTURE_ARCHITECTURE.md`, `docs/PHASE13_RUNTIME_PRIVILEGE_GOVERNANCE.md`, and `docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md` document infrastructure/auth-control slices and their explicit blockers.
- `docs/PRODUCTION_READINESS.md` is a dated readiness checklist, not a live measure of migration count or current implementation inventory.

When these documents conflict with this file about current integrated behavior, inspect the code and migrations before treating either as authoritative; update the stale document rather than preserving cascade-merge folklore.
