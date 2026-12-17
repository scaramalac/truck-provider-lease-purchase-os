# Production readiness and pilot preparation checklist

Status date: 2026-12-11. This checklist distinguishes implemented synthetic-data controls from external production dependencies. It is not legal, accounting, security, or production approval. Inventory counts that had become actively misleading were corrected on 2026-12-17, but the row statuses remain a dated readiness checklist rather than a fresh independent certification; use `docs/ARCHITECTURE-CURRENT-STATE.md` for the current implementation snapshot and `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` for consolidated validation classification.

## Status legend

- **Verified** — implemented and covered by local/CI automated validation.
- **Implemented — external verification pending** — implemented in the application, but not independently validated in a production-like service.
- **Prepared** — instructions, adapter boundary, schema, or runbook exists; the external service itself is not configured.
- **Blocked — external** — requires credentials, paid infrastructure, management action, legal approval, or accounting approval.
- **Not approved** — must remain inactive.

## Readiness matrix

| Area | Current status | Evidence / implementation | Exact remaining dependency |
|---|---|---|---|
| Repository privacy transition | Open — production launch gate | Repository is temporarily public during synthetic development by management direction; public artifact export allowlist is empty by default | Before production, transition to private repository/infrastructure, verify branch protection and collaborator access, and assess historical public exposure with counsel |
| Historical exposure assessment | Blocked — management/legal | `docs/PROVENANCE.md`, `scripts/export-public-allowlist.ts` | Review public repository history, GitHub traffic/clones if available, cached pages, forks, and prior artifact distribution with counsel |
| Secure production hosting | Prepared | `docs/DEPLOYMENT.md`, `docs/ENVIRONMENTS.md`, `docs/PILOT_INFRASTRUCTURE.md` | Create company-owned hosting account, US region, environment variables, branch protection, and deployment approval; no services purchased |
| Production authentication configuration | Implemented — external verification pending | Custom sessions, invitations, resets, expiration/revocation, throttling, TOTP MFA, privileged MFA enforcement | Decide whether to retain reviewed custom authentication or migrate to Supabase Auth/managed equivalent; production secret generation and rotation required |
| Managed PostgreSQL | Prepared | 244 versioned migrations at the 2026-12-17 integration snapshot, local/CI PostgreSQL validation, migration/runtime role separation | Provision managed production database, backups/PITR, least-privileged roles, network policy, migration role, runtime role |
| Private object storage | Implemented locally; production blocked | Private local storage outside `public/`, hashes, metadata, authorization, short-lived one-time download tokens | Provision private versioned object storage with retention/legal hold and signed-url credentials |
| Malware scanning | Partially implemented | Type/size/extension validation plus local heuristic quarantine/scan evidence | Integrate production-grade malware scanning/quarantine service; never treat local heuristics as production scanning |
| Email delivery | Blocked — external | Invitation/reset workflows exist; development links are admin-visible only for synthetic testing | Configure approved email provider, verified domain, SPF/DKIM/DMARC, secret storage, delivery monitoring |
| Monitoring | Blocked — external | Application errors are not represented as production-monitored | Configure structured logs/error monitoring with sensitive-data scrubbing, alert routing, uptime checks |
| Independent audit retention | Partially implemented | Append-only database triggers, hash chain, `npm run verify:audit-chain`, audit export endpoint | Implement write-once/object-lock/off-platform evidence retention and independently signed hash-chain export |
| Production backups | Implemented locally; production blocked | `npm run test:backup-restore`, `docs/BACKUP_RESTORE.md`, CI artifact | Configure managed backups/PITR, production restore drills, retention schedule, documented restore ownership |
| Datatruck connection | Prepared adapter; external blocked | Validated CSV import foundation, duplicate/correction/void handling, exact control totals, no live API/write-back | Obtain official API documentation, approved credentials, field mappings, permission scope, and management approval |
| Accounting integration | Prepared boundary | Double-entry journal, external GL mappings/references, reversal-only corrections | Select accounting system, approve chart mapping, credentials, reconciliation ownership, and export/write-back policy |
| Bank reconciliation | Partially implemented foundation | Ledger/reconciliation control structures and settlement accounting workflows | Connect approved bank feed or import process; define reconciliation calendar, exception ownership, and evidence retention |
| Treasury interest methodology | Implemented for synthetic escrow; external approval pending | Exact daily principal, actual/actual leap-year-aware rational interest, final half-up cent rounding | Confirm bank/APY methodology, leap-year/day-count treatment, payout timing, tax/reporting treatment with accountant/counsel |
| Actual equipment financing structure | Schema/workflow implemented; legal unresolved | Purchase schedules, installments, payments, payoff/termination, title events, independent-provider and proposed Equipment Group in-house financing models | Independent counsel must approve actual ownership/control facts, true lease/conditional sale/secured financing characterization, contractor-choice structure, licensing, tax/title, UCC lien perfection, default/cure/repossession/disposition, bankruptcy and payment-continuation treatment |
| Attorney-approved agreements | Blocked — legal approval | 49-document inventory at the 2026-12-17 integration snapshot, immutable versions, dependency mapping, redlines, execution blockers | Licensed counsel review/approval in each applicable jurisdiction; no document is represented as legally approved |
| Contractor classification | Blocked — legal/accounting | Application records 1099 contractor model but does not validate classification | Counsel/accountant must evaluate federal/state tests, control facts, lease/operator independence, tax and insurance consequences |
| Financing-provider independence and related-party structure | Partially implemented | Separate legal-entity ownership/allocation, equipment-owner relationships, financing-provider election input and related-party disclosure blockers | Verify beneficial ownership, management, control, guarantees, financial support, family/proxy/nominee facts, conflicts, lease/loan documents, insurance, title/lien perfection, tax registrations, arm's-length terms and genuine contractor alternatives |
| Financial disclosure | Partially implemented | Disclosure templates, financial calculators, settlement/escrow reporting | Counsel-approved final disclosure wording, timing, acknowledgments, adverse-action/consumer/commercial credit analysis if applicable |
| Operational procedures | Partially implemented | User/admin manuals, lifecycle workflows, disputes, substitutions, compliance tasks | Management must approve real operating procedures, staffing, escalation matrix, training, and evidence retention |
| Management approval | Blocked — management | Launch-gate model and management decision register | Explicit management approval with evidence before any pilot activation |
| Pilot enrollment readiness | Prepared — not active | Synthetic lifecycle simulation, controlled pilot plan, launch gates | Complete external dependencies, counsel/accounting/security approvals, production infrastructure, UAT signoff, pilot consent/communication materials |

## Activation controls that must remain closed

The following are deliberately blocked by server-side code and database triggers until evidence-backed approvals exist:

1. Production contractor activation.
2. Binding contract execution.
3. Real settlement posting.
4. Real escrow contributions or disbursements.
5. Real bank payments.
6. Production title-transfer workflows.
7. Unapproved ancillary/optional-service charges.
8. Production Datatruck write-back.
9. Real insurance, permit, tax, filing, or registration execution.

## Minimum pre-pilot evidence package

Before pilot activation, management must have these artifacts outside this repository as well as inside the launch-gate system:

- signed counsel approval identifying exact document versions and transaction characterization;
- accounting approval for chart mapping, reserves, escrow interest, revenue recognition, and contractor classification tax treatment;
- security approval for infrastructure, authentication, storage, monitoring, backups, malware scanning, incident response, and access provisioning;
- successful production-like restore test;
- approved pilot contractor communication/disclosure packet;
- bank/escrow account reconciliation procedure;
- Datatruck/accounting integration test evidence using non-production data;
- insurance/broker/legal analysis for optional insurance or referral compensation;
- final management go/no-go decision with named approvers and timestamps.

## Non-activation statement

No real contractor enrollment, contract execution, financial movement, title transfer, filing, permit issuance, insurance purchase, or production Datatruck write-back is authorized by this checklist.
