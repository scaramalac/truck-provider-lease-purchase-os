# Phase 13 Production Infrastructure Specification

Status: ATLAS specification draft  
Lane: ATLAS specification/docs  
Date: 2026-12-15  
Boundary: this is a provider-neutral production-infrastructure planning specification. It does not purchase services, deploy infrastructure, issue credentials, migrate data, activate production, enroll contractors, execute legal documents, move money, or authorize live operations. All existing synthetic/pre-production and launch-gate boundaries remain controlling.

## 1. Purpose and controlling doctrine

Define the minimum production infrastructure architecture required before any later management decision to prepare a disabled production environment. The specification is written in generic infrastructure types only. It intentionally names no cloud, hosting, database, storage, email, monitoring, or security vendor.

Controlling doctrine:

1. Production infrastructure may be designed and validated only in disabled form until all legal, security, accounting, privacy, insurance, financing, and management approvals exist.
2. Deployment is not activation. A running production-shaped service with launch gates closed is still not authorization for live contractor, legal, financial, tax, insurance, title, filing, or provider operations.
3. Synthetic data must never be treated as production evidence. Real production data must never be placed in development or staging.
4. Request-serving credentials, controlled-operations credentials, migration credentials, backup credentials, and break-glass credentials are separate trust lanes.
5. The application remains the enforcement layer of record for launch gates, actor authorization, audit-chain evidence, and least-privilege database access; infrastructure must never bypass those controls.
6. Existing blocker: mutable database-level `app.environment` is not sufficient as the sole destructive-restore identity control for production. Provider-independent immutable environment metadata, separated restore credentials, or dual-control evidence is required before production restoration authority is granted.

Relevant existing implementation primitives:

- `docs/PHASE13_INFRASTRUCTURE_ARCHITECTURE.md` — provider-independent skeleton and unresolved blockers;
- `docs/PHASE13_STAGING_DEPLOYMENT.md` — synthetic staging runbook;
- `docs/DEPLOYMENT.md` — disabled staging/production preparation instructions;
- `docs/BACKUP_RESTORE.md` — local coordinated backup/restore validation boundary;
- `deploy/scripts/validate-environment.sh`, `backup-database.sh`, `restore-database.sh`, `provision-runtime-roles.py`, `grant-runtime-access.sh`, `staging-smoke.sh`;
- `docs/PHASE13_SECRETS_MONITORING_COST.md` and `infra/monitoring/alerts.yml`.

## 2. Deployment topology

### 2.1 Initial target: single-node service with strong recovery, not high availability

The appropriate initial production-pilot topology for a small carrier is one small application serving node behind managed TLS termination and one managed PostgreSQL-compatible database with automated backups and point-in-time recovery. This is a cost-conscious, operationally simple topology. It is not highly available and must be honestly represented as such.

Required components:

| Component | Initial production shape | Required properties |
|---|---|---|
| Application serving | one small always-on application instance | immutable release artifact, exact commit/version metadata, health check, restart supervision, no local persistent state |
| TLS/network entry | managed TLS termination or equivalent edge proxy | modern TLS, secure headers preserved, no secret-bearing URLs in logs, environment-specific hostname |
| PostgreSQL-compatible database | one managed primary database instance | automated backup, transaction-log/PITR capability, encryption at rest/in transit, separated roles, no public broad access |
| Object storage | private versioned object storage namespace | no public access, versioning, retention/legal-hold capability, server-side encryption, hash manifest integration |
| Scheduled jobs | controlled job runner separate from request serving | migration/backup/audit/export jobs use controlled credentials and emit evidence |
| Secrets | managed secret store or controlled company secrets vault | environment-separated namespaces, audited access, rotation metadata, secret references in deployment configuration |
| Observability | independent low-volume log/metric/alert store | sensitive-data scrubbing, release/organization metadata without row payloads, alert ownership |
| Backup evidence | isolated backup/evidence storage namespace | immutable or retention-protected manifests, restore drill reports, hash verification |

### 2.2 Why not multi-node initially

Multi-node active/active or multi-zone serving is not required for the first small-carrier pilot if the contractor count is low, usage is business-hour weighted, and the recovery objective is met. Premature clustering increases cost, operational complexity, session/state risk, deployment risk, and incident surface.

Move to multi-node only when one of these triggers is met:

1. management accepts a lower RTO than the single-node recovery target;
2. measured availability or utilization misses the approved pilot service objective for two consecutive review periods;
3. deployment rollback cannot be performed within the approved maintenance window;
4. the application becomes externally dependent on continuous availability for time-critical legal/financial deadlines;
5. security or compliance review requires stronger isolation/availability controls.

### 2.3 Multi-node expansion shape if triggered

If approved later, expand horizontally rather than mutating the initial node in place:

- two or more stateless application instances behind the same network entry;
- database remains managed primary with backup/PITR; read replicas are optional for reporting only after authorization/RLS behavior is verified;
- object storage remains the shared authoritative document store;
- deployment uses rolling or blue/green-style cutover with exact version evidence;
- session/authentication state must not depend on local node memory;
- no node-local document, ledger, audit, or secret state.

## 3. Environment separation

Use at least three isolated environment classes:

| Environment | Data allowed | Purpose | Hard prohibitions |
|---|---|---|---|
| development/local | synthetic only | implementation and local validation | no real contractor/personal/financial/legal data |
| staging | synthetic only; optionally anonymized data only if explicitly approved by privacy/security/legal review | deployment rehearsal, restore drills, UAT, RC validation support | no production write-back, no production credentials, no real consequential data by default |
| production-disabled | initially empty of business data; real secrets limited to infrastructure only | exact-commit production-shaped deployment with launch gates closed | no contractor activation or consequential workflow until separate authorization |
| production-pilot | approved real pilot data only after activation decision | controlled pilot operations | not specified here; requires separate pilot authorization |

Every environment requires independent database, object namespace, secret namespace, deployment project/account boundary where economically feasible, monitoring namespace, access policy, encryption keys or key references, backup destination, and operator approval trail.

Required environment identity controls:

- exact `APP_ENV` value;
- canonical `APP_URL`;
- immutable or externally controlled environment metadata for restore/destructive operations;
- database-level environment identity as a defense-in-depth signal, not sole authority;
- release SHA and migration manifest hash visible in deployment evidence;
- controlled restore target confirmation and dual-person verification for production-shaped restores.

## 4. PostgreSQL backup and restore architecture

### 4.1 Backup layers

Production database recovery requires layered controls:

| Layer | Minimum requirement | Purpose |
|---|---|---|
| continuous transaction-log/PITR capability | enabled before any real pilot data | recover to a point before operator error, corruption, or destructive application defect |
| scheduled full backup | at least daily successful backup | baseline recovery object independent of continuous log replay complexity |
| backup manifest | timestamp, source environment identity, database version, backup type, hash, size, completion status, operator/job identity, retention class | prove what exists without exposing row contents |
| backup storage isolation | separate namespace/account/trust boundary from primary where economically feasible | survive primary compromise or accidental deletion |
| immutable/retention-protected copy | retention-protected backup or evidence copy for critical restore points | ransomware/operator-error resistance |
| coordinated document-object inventory | object hashes and metadata reconciled to database references | database alone is not sufficient for legal/document recovery |
| audit-chain export | scheduled immutable export of audit metadata/hash chain | independent integrity evidence |

### 4.2 Retention baseline

These are planning baselines, not legal retention advice. Final retention requires counsel, accounting, tax, insurance, privacy, and management approval.

- PITR window: minimum 14 days before pilot; prefer 30 days if cost permits.
- Daily full backups: minimum 35 days.
- Monthly restore points: minimum 12 months for financial/audit reconstruction.
- Executed legal-document recovery evidence and audit exports: retain according to counsel-approved legal retention schedule; never rely on ordinary lifecycle deletion.
- Synthetic/staging backups: short retention unless needed for an active investigation or release audit.

### 4.3 Restore classes

| Restore class | Target | Required procedure |
|---|---|---|
| object/file restore | isolated storage prefix | verify object hash, metadata, access policy, and database reference before relinking |
| database point-in-time restore | isolated restored database instance | restore to approved timestamp, apply runtime grants, run migration/manifest consistency checks, verify RLS/privileges, verify audit chain, compare application-level reconciliation |
| full environment rebuild | new isolated environment | rebuild from versioned infrastructure specification, restore database/object evidence, rotate or reissue credentials, verify launch gates remain closed, perform smoke tests, record evidence |
| rollback restore after bad deployment | isolated or production depending on incident class | prefer forward-fix where data mutation risk exists; destructive restore requires incident commander and management approval |

### 4.4 Mandatory restore drills

Before pilot authorization and then on schedule:

1. pre-pilot full restore drill must pass using synthetic or approved anonymized data;
2. monthly isolated database restore verification;
3. quarterly coordinated database + object-storage + configuration recovery drill;
4. after any material backup infrastructure, database version, migration framework, object layout, or credential model change;
5. after any incident that questions backup completeness.

A drill passes only when it records:

- exact backup and source environment identity;
- restore start/end timestamps and measured duration;
- data-loss window actually demonstrated;
- operator and second verifier;
- database fingerprint/schema migration verification;
- object hash reconciliation;
- audit-chain verification result;
- application smoke result in the isolated environment;
- defects and corrective actions.

`npm run test:backup-restore` is local coordinated validation evidence only. It does not satisfy production PITR, offsite isolation, immutable retention, or full environment-rebuild requirements.

## 5. Secrets-management boundaries

### 5.1 Trust lanes

| Lane | Examples | Rules |
|---|---|---|
| request-serving runtime | anonymous/management/contractor runtime database URLs, authentication secret, runtime storage-read/write capability | present only in serving environment; no migration, system, backup, restore, or break-glass credentials |
| controlled operations | migration owner, system-lane database role, controlled job storage access | controlled job runner only; never long-running request process |
| backup/restore | backup-capable role, restore target credentials, backup encryption material | separate from runtime and migration; tightly audited; restore use requires explicit approval |
| observability | log/metric ingestion tokens | write-only where possible; no row payloads, credentials, document contents, bank details, MFA material |
| external providers | email, storage, monitoring, integration credentials | least privilege per environment; production/staging credentials never shared |
| break glass | emergency administrative access | sealed/approval-controlled, dual-control where feasible, every use incident-reviewed |

### 5.2 Required controls

1. Secret values never appear in repository, tickets, chat, logs, CI artifacts, screenshots, or runbooks.
2. Configuration stores secret references plus version/rotation metadata.
3. Environment secret namespaces are independent.
4. Rotation procedure, owner, interval, dependent services, rollback method, and last-rotation evidence are documented before production use.
5. Secret scanning runs before commit/export and in CI; exposure causes revocation/rotation, not merely deletion.
6. Access is least-privilege and individually attributable; shared human accounts are prohibited.
7. Runtime request-server environment must fail closed if controlled operations credentials are present; existing probe/attestation controls must pass on the exact deployed commit.
8. Secret-manager availability loss must not cause insecure caching or plaintext emergency files. Use approved break-glass procedure only.

## 6. Environment promotion pipeline

Promotion is exact-commit and evidence-gated. No code reaches a production-shaped environment merely because it is on a branch.

### 6.1 Stages

| Stage | Required evidence | Approval gate |
|---|---|---|
| development/local | local validation as development evidence only | none beyond branch/change control |
| integration CI | full heavy CI on exact commit, no skipped validate job when used as RC evidence, scans/tests/build/audit artifacts available | integration maintainer accepts exact commit |
| staging | staging environment validation, migrations twice, synthetic seed only, staging smoke, backup/restore evidence, request-server credential attestation, audit-chain verification | release owner approves staging result for UAT/RC use |
| release candidate | `docs/phase12-rc-validation-plan.md` gates pass on exact final commit and same CI run; warnings dispositioned | independent reviewer records RC verdict |
| production-disabled deployment | infrastructure readiness checklist, secrets boundaries, monitoring/alert test, backup/PITR configured, restore drill passed, rollback plan rehearsed, launch gates verified closed | management deployment approval only; still not business activation |
| production-pilot activation | separate legal/security/accounting/privacy/insurance/financing/management approvals plus pilot operations plan | explicit activation decision; outside this specification |

### 6.2 Promotion rules

1. Exact 40-hex commit, migration manifest hash, document-package hash where relevant, infrastructure configuration hash, deployer identity, timestamp, and environment identity are recorded for every promotion.
2. Rollback plan exists before deployment and identifies whether rollback is application-only, configuration-only, database-forward-fix, or restore-dependent.
3. Database migrations are forward-only by default; destructive rollback is an incident action requiring explicit approval.
4. Staging success does not create production authorization.
5. Production-disabled deployment evidence does not create contractor, legal, financial, tax, insurance, filing, title, provider, or payment authorization.
6. Emergency changes require the same evidence after the fact plus incident review; they do not bypass gates.

## 7. Observability minimums

### 7.1 Signals

Minimum signal classes before production-disabled deployment is considered complete:

| Signal | Minimum behavior | Sensitive-data boundary |
|---|---|---|
| availability | external check of login/health endpoint at least every 5 minutes | no cookies, credentials, or personal payloads |
| application errors | structured errors tagged by exact release SHA/environment | scrub secrets, sessions, MFA, bank/tax identifiers, document contents, raw legal/settlement payloads |
| database health | connection saturation, lock anomalies, migration job failure, backup failure | metadata only, no row contents |
| audit-chain integrity | scheduled verification at least daily and after material migration/recovery events | chain hashes/metadata only |
| settlement integrity | anomaly detection for ledger imbalance, duplicate posting, negative/unexpected escrow balance, reversal without linkage, purchase-credit forfeiture anomalies, settlement state transitions inconsistent with event order | financial metadata and ids only; no bank details or full settlement payloads |
| document/object integrity | missing object/hash mismatch, quarantine anomaly, unauthorized access denials | object id/hash only, never bytes |
| authentication/security | failed login/MFA spikes, session revocation, permission-denied anomalies, privileged role changes | user ids/metadata only, no tokens/secrets |
| backup/recovery | successful backup age, backup failure, restore-drill due/overdue/failed | manifest hashes/timestamps only |
| cost | monthly estimate versus approved ceiling | cost-center metadata only |

### 7.2 Audit-chain scheduling

Implement scheduled audit-chain verification before real pilot data exists:

- at least once every 24 hours;
- immediately after migration, restore, recovery, or manual database intervention;
- after settlement posting/reversal batches during pilot operations;
- after audit export or archival transfer;
- failure is critical because it challenges integrity evidence.

Verification evidence must include run timestamp, exact environment, database/application version where available, chain range, result, operator/job identity, and artifact hash. It must not export raw sensitive event payloads beyond approved audit-export controls.

### 7.3 Settlement anomaly alerts

Minimum alert conditions for pilot-readiness design:

1. settlement journal lines do not balance by entry/event;
2. settlement posted without required approval/status transition;
3. duplicate settlement posting, duplicate deduction, duplicate escrow movement, or duplicate integration import;
4. escrow/reserve balance becomes negative or inconsistent with ledger events;
5. refund/disbursement occurs without linked approved source and reconciliation id;
6. purchase-credit forfeiture or ownership-credit writeoff posts while the controlling counsel decision is unresolved;
7. contractor-facing amount differs from ledger amount outside approved rounding rules;
8. dispute deadline/appeal state blocks settlement finality but posting proceeds;
9. hash/version mismatch in executed document or supporting artifact;
10. any manual database change outside controlled migration/correction workflow.

These alerts are detective controls; they do not replace the preventive ledger/workflow gates.

## 8. Disaster-recovery targets

These are initial targets for a small-carrier pilot, not service-level guarantees. Management may tighten them, but loosening requires explicit risk acceptance.

| Scenario | Target RPO | Target RTO | Minimum recovery method |
|---|---:|---:|---|
| application node failure | 0 for durable business data | 4 hours | redeploy exact or approved rollback release to replacement node |
| database accidental deletion/corruption | 15 minutes where PITR is enabled | 8 hours | PITR into isolated database, validate, cut over only after approval |
| object loss/corruption | 5 minutes to near-zero depending on versioning/replication behavior | 8 hours | restore prior versions/object backup into isolated namespace and reconcile hashes |
| configuration/secrets loss | 0 for versioned configuration references; secrets require rotation/reissue | 4 hours | redeploy configuration, reissue secrets through controlled procedure |
| full single-region/infrastructure-service failure | 24 hours for database/object state where cross-copy exists | 24 hours initially | rebuild generic environment elsewhere from specification and restore evidence |
| destructive operator error affecting production data | 15 minutes or last verified restore point, whichever is better | 8-24 hours depending on scope | incident-controlled restore/forward recovery with dual approval |
| complete infrastructure-account compromise | last immutable verified backup | 2 business days initially | clean account/trust boundary rebuild, rotate all credentials, incident response |

Required qualifications:

1. RTO/RPO are demonstrated only by restore drills, not by vendor feature claims.
2. If the initial drill cannot meet the target, pilot activation remains blocked unless management accepts a written risk disposition.
3. Multi-node expansion is required if management requires materially lower application downtime than these targets.
4. Legal/audit evidence retention may require longer preservation than ordinary operational recovery retention.

## 9. Vendor-neutrality and portability requirements

1. Infrastructure must be expressible as generic components: compute service, managed PostgreSQL-compatible database, private versioned object storage, secret store, DNS/TLS termination, log/metric/alert store, controlled job runner, backup/evidence storage.
2. Infrastructure definitions, backup scripts, restore procedures, environment validation, and evidence manifests must be portable text under version control.
3. Provider-specific interfaces may be adapters, but business continuity must not depend on undocumented console-only state.
4. Data export must remain possible in open formats: PostgreSQL logical/custom dump, object bytes plus hashes, configuration manifests, audit CSV/JSON exports.
5. No proprietary-only control may be the sole evidence for backup success, audit integrity, environment identity, secret access, or launch-gate state.
6. Console-created resources must be reconciled into versioned configuration before being relied on.

## 10. Production-disabled readiness checklist

Before a production-shaped deployment may even be called ready-but-disabled, evidence must exist for:

- exact release candidate commit and validation artifacts;
- isolated production-shaped environment identity;
- runtime/controlled/backup/observability secret separation;
- request-server controlled-credential absence probe and attestation;
- migrations applied twice with manifest/database exactness;
- separated actor roles and least-privilege verification;
- backup/PITR enabled and first successful backup manifest;
- isolated restore drill passed;
- object storage private/versioned/retention policy configured;
- audit-chain verification scheduled and passing;
- monitoring alerts tested end-to-end with scrubbed payloads;
- launch gates verified closed;
- rollback procedure rehearsed;
- incident owner and escalation path assigned;
- cost projection within approved ceiling;
- written statement that deployment is not activation.

## 11. Acceptance criteria

This specification is implemented only when an independent reviewer can verify all of the following from artifacts:

1. topology decision and environment separation are documented and match actual deployed resources;
2. backup/PITR/retention configuration exists and a restore drill proves the stated RTO/RPO or records an approved deviation;
3. secrets are separated by trust lane with rotation evidence and no raw secrets in artifacts;
4. promotion evidence is exact-commit and approval-gated;
5. audit-chain verification and settlement anomaly alert rules are scheduled or implemented as approved monitoring controls;
6. disaster-recovery evidence includes measured restore time and data-loss window;
7. no vendor-specific lock-in is required to understand, export, or recover the system;
8. production activation remains explicitly unauthorized and launch-gated.

## 12. Explicit non-authorization

Nothing in this specification authorizes production use, real contractor enrollment, binding legal execution, real financing, real deductions, settlement posting, escrow movement, bank payment, ancillary charging, tax filing, insurance arrangement, title transfer, integration write-back, or handling of production personal/financial/legal data. Those actions require separate explicit approvals, evidence, and activation controls outside this document.
