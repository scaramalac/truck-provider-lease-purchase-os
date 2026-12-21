# Runbook: Incident Response and Stop-Work

Status: Phase-15 operations draft  
Scope: security/financial/legal-operational incidents in the synthetic and controlled-pilot environment, using implemented auth administration, audit export, governance corrective actions, launch gates, and pilot exception taxonomy  
Boundary: there is no production incident automation or dedicated incident table yet. This runbook therefore combines implemented controls with mandatory manual incident-commander procedures. Production use requires a security-approved incident-response owner and monitoring evidence under acceptance item `ACC-SEC-001`.

## 1. Control objectives

- Stop harm before investigating convenience or schedule impact.
- Preserve evidence before remediation where safe and lawful.
- Scope organization/contractor impact precisely.
- Revoke access and control credentials without exposing secrets.
- Use corrective actions with evidence before closure.
- Require explicit management decision before resume.
- Treat legal hold or counsel stop instruction as mandatory stop-work.

## 2. Incident taxonomy and severity

Use the pilot exception taxonomy in `lib/operations/pilot-operations.ts` as the initial classification model.

Mandatory stop-work critical categories:

| Category | Owner role | Escalation |
|---|---|---:|
| `cross_boundary_data_exposure` | security incident commander | 1 hour |
| `missing_or_misapplied_contractor_funds` | financial controls owner | 1 hour |
| `unauthorized_or_duplicate_contractor_charge` | financial controls owner | 1 hour |
| `launch_gate_or_database_control_bypass` | engineering operations owner | 1 hour |
| `legal_or_counsel_stop_instruction` | executive sponsor | 1 hour |
| `security_incident_affecting_protected_records` | security incident commander | 1 hour |

Mandatory stop-work high categories:

- `unreconciled_financial_mismatch` — reconciliation owner, 8 hours;
- `executed_document_integrity_mismatch` — legal operations owner, 8 hours.

Other high/medium categories follow the taxonomy: operating-assumption invalidation, disclosure/performance contradiction, integration exception, contractor communication repeat, launch-critical compliance overdue, profitability material variance, and operational control failure.

## 3. Immediate response sequence

### 3.1 Declare and assign command

1. Declare the incident category, severity, start time, and incident commander.
2. If category is critical or mandatory stop-work, halt the affected workflow immediately.
3. Identify whether any real contractor, real funds, credentials, protected documents, legal artifacts, or production-like external systems are affected. In the current synthetic system, the expected answer is no; if not, escalate as a production-security event.

### 3.2 Stop work and contain

Use the narrowest effective containment first, then broaden if scope is uncertain:

- stop settlement draft/approval/posting for financial incidents;
- stop escrow/reserve disbursements/refunds for contractor-funds incidents;
- stop document execution/signing for document-integrity incidents;
- stop integration imports/approvals for integration corruption or duplication;
- revoke affected user sessions for credential/access incidents;
- revoke or narrow affected roles where privilege misuse is suspected;
- stop launch/pilot activity where any mandatory stop-work criterion applies.

Implemented containment primitives:

- `revokeUserSessionsAction` calls `admin_revoke_user_sessions` under `users.manage`;
- `revokeUserRoleAction` calls `admin_revoke_user_role` under `users.manage`;
- password reset and invitation flows are idempotent and permission-controlled;
- MFA-verified sessions are required for sensitive document access;
- audit export endpoint requires `audit.read_scoped` and `reports.export_scoped` plus MFA verification when applicable;
- launch gates record approval/rejection states and evidence references;
- governance corrective actions can require evidence before `verified_effective`.

### 3.3 Preserve evidence

Before cleanup or corrective postings, capture:

- audit CSV export with purpose, date range, action filter, and entity filter where appropriate;
- affected record ids and current status snapshots;
- settlement/escrow/purchase/title/document version and hash references;
- database migration/application version shown in audit rows;
- authentication/session/actor information available through authorized audit views;
- integration source files/control totals;
- screenshots or exported artifacts where relevant, stored as confidential evidence.

Do not paste credentials, session tokens, MFA secrets, reset links, invitation links, or personal sensitive data into tickets, chat, or runbook evidence.

### 3.4 Scope and assess

Answer in writing:

1. Which organization(s), contractor(s), user(s), role(s), document(s), and financial ledger(s) are affected?
2. Did data cross an organization or contractor boundary?
3. Did money move or a liability/ownership representation change?
4. Was a launch gate, approval boundary, RLS/control, or database process bypassed?
5. Is any executed document hash/version mismatched?
6. Is legal hold, counsel stop, regulator notice, or contractor notification implicated?
7. What exact workflow remains safe to continue?

### 3.5 Correct and recover

Open corrective actions through `createCorrectiveActionAction` and update them through `updateCorrectiveActionAction`.

Implemented governance controls:

- corrective action creation requires `governance.manage`;
- status updates require `governance.manage`;
- `verified_effective` requires an evidence document id;
- updates are audit-logged.

Financial correction rules:

- never edit posted settlement, escrow, or journal rows in place;
- use settlement reversal/correction workflow for settlement errors;
- use escrow reversal/correction workflow for reserve/escrow errors;
- reconcile after correction and retain reconciliation ids;
- treat duplicate/unauthorized charges as critical even if reversed.

Access correction rules:

- revoke sessions/roles before resetting credentials where compromise is suspected;
- use password reset/invitation idempotency; do not create duplicate tokens to bypass conflict errors;
- verify MFA state before restoring access;
- document who approved restoration.

Document/legal correction rules:

- do not re-execute or substitute a document version silently;
- compare exact version/hash;
- preserve mismatched artifact and evidence;
- obtain counsel direction before contractor-facing correction.

### 3.6 Resume decision

Resume requires an explicit continue, modify, pause, or stop decision by the accountable owner/executive sponsor. For pilot operations, follow the synthetic rollback discipline:

1. assess settlement/escrow scope;
2. register contractor impact without sending unapproved communications;
3. capture financial position/reconciliation snapshot;
4. preserve evidence/audit export references;
5. open corrective actions and assign owners;
6. record management decision.

No automatic resume occurs because a technical error is fixed.

## 4. Specific incident playbooks

### 4.1 Cross-boundary data exposure

- mandatory stop-work;
- revoke implicated sessions/roles;
- preserve audit export and object access evidence;
- identify all organizations/contractors involved;
- disable or constrain affected export/download path if necessary;
- security incident commander and counsel decide notification/communication;
- no contractor-facing message without approved communication review.

### 4.2 Missing/misapplied contractor-owned funds

- freeze reserve/escrow disbursement/refund activity;
- reconcile subledger to ledger and bank/control evidence;
- preserve transaction sequence and journal lineage;
- correct only through reversal and new posting;
- classify as critical regardless of amount.

### 4.3 Unauthorized or duplicate contractor charge

- stop related settlement and ancillary charge activity;
- verify election/consent evidence and idempotency lineage;
- reverse/correct through settlement workflow;
- open corrective action for control failure;
- counsel/compliance review if pattern suggests systemic abuse.

### 4.4 Launch-gate or database-control bypass

- stop pilot/launch activity;
- preserve actor, approval reference, migration/application version, and audit chain rows;
- revoke access used for bypass;
- verify no direct database manipulation remains unreviewed;
- executive sponsor decides whether environment must be rebuilt.

### 4.5 Executed document integrity mismatch

- stop signing/execution;
- preserve expected and actual hashes;
- compare template/version/rendition lineage;
- notify legal operations owner and counsel;
- do not represent the mismatched artifact as executed or approved.

### 4.6 Security incident affecting credentials, documents, financial data, or audit evidence

- mandatory stop-work for affected scope;
- revoke sessions/roles and rotate credentials through approved secret-handling channels;
- preserve audit evidence before remediation;
- validate MFA and access provisioning;
- security incident commander decides external forensics/notification escalation.

## 5. Evidence package per incident

Retain:

- incident id, category, severity, commander, timeline;
- stop-work trigger and exact scope;
- audit export file hash/purpose/row count;
- affected user/session/role actions, without secrets;
- settlement/escrow/ledger reconciliation references;
- document/version/hash evidence;
- corrective action ids and verification evidence;
- management resume/stop decision;
- post-incident review and control-change implementation evidence.

## 6. Production readiness gap

Before production activation, implement and validate a dedicated incident register, monitoring/alerting evidence, secure notification channels, access-provisioning review, malware-scanning validation, immutable/off-platform audit retention, and named incident-response ownership. Acceptance item `ACC-SEC-001` blocks production data, credentials, documents, and contractor enrollment until this evidence exists.
