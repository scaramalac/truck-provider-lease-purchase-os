# Architecture overview

Status: implemented modular monolith using synthetic data only. Production services are prepared but not activated.

## Logical architecture

```mermaid
flowchart LR
  Browser[Browser / contractor portal / management UI] --> Next[Next.js App Router modular monolith]
  Next --> Auth[Server-side auth, sessions, TOTP MFA, RBAC]
  Next --> Actions[Server actions and route handlers]
  Actions --> Guards[Permission, organization, contractor, MFA and launch-gate checks]
  Guards --> PG[(PostgreSQL)]
  PG --> RLS[Forced row-level security]
  PG --> Triggers[Financial, audit, immutability, overlap and launch-gate triggers]
  PG --> Ledger[Double-entry ledger]
  PG --> Escrow[Escrow/reserve accounting]
  PG --> Audit[Append-only audit events + hash chain]
  Actions --> Storage[Private document storage abstraction]
  Storage --> Local[Local private filesystem - development]
  Storage -. future .-> Object[Private versioned object storage - production dependency]
  Actions --> CSV[Datatruck CSV adapter]
  CSV --> Import[Validated import batches, control totals, corrections and replay protection]
  Next --> Reports[Dashboards, exports, printable settlement statement]
```

## Module map

```mermaid
flowchart TB
  Foundation[Identity, organizations, RBAC, configuration, documents, audit]
  Masters[Contractors, equipment, assignments, compliance]
  Contracts[Legal templates, disclosures, synthetic contract lifecycle]
  Ownership[Purchase schedules, installments, payments, title events]
  Settlement[Freight, settlement calculation, approvals, posting, disputes]
  Accounting[Ledger, periods, batches, reversals, reconciliation]
  Reserves[Escrow, maintenance/tire reserves, interest, refunds]
  Revenue[Profitability, ancillary services, IFTA/permits/insurance controls]
  Governance[KPIs, risks, controls, workflows, notifications, corrective actions]
  Integrations[Datatruck CSV, provider adapters, immutable import history]

  Foundation --> Masters --> Contracts --> Ownership
  Masters --> Settlement --> Accounting
  Contracts --> Settlement
  Ownership --> Settlement
  Settlement --> Reserves
  Settlement --> Revenue
  Accounting --> Governance
  Reserves --> Governance
  Integrations --> Settlement
```

## Data-control architecture

- Tenant-owned records carry direct or enforced organization ownership.
- Contractor-owned records carry direct or enforced contractor ownership.
- Composite tenant-aware foreign keys use parent `(id, organization_id)` uniqueness.
- RLS uses database session settings for organization, contractor, and actor type; privileged system paths are server-only and reviewed.
- Posted financial records reject ordinary update/delete and corrections use linked reversals/replacements.
- Equipment assignment and escrow period overlaps use transactional/database constraints.
- Integration idempotency uses provider/environment/organization/entity/external-record/revision identity and content hashes.
- Configuration and legal document versions are immutable; contract instances reference exact versions.
- Audit events use append-only ordinary-access controls plus database-generated previous/current SHA-256 chain hashes and monotonic chain ordering.

## Security boundary

Browser code never receives service-role database credentials. Server actions perform permission checks before database work, then RLS provides defense in depth. `systemDb` is reserved for migrations/seeding, authentication bootstrap, controlled token/document operations, audit insertion, and tests; every new use requires review.

## Production dependency boundary

Implemented locally does not mean production-ready service configuration. Managed PostgreSQL, private object versioning/legal hold, malware scanning, email delivery, monitoring, immutable audit retention, bank/accounting/Datatruck connections, production backups, and paid infrastructure remain external dependencies until explicitly configured and approved.
