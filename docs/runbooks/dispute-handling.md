# Runbook: Contractor Dispute Handling

Status: Phase-15 operations draft  
Scope: contractor portal dispute submission and management register in `app/portal/page.tsx`, `app/(authenticated)/disputes/page.tsx`, and `lib/actions/lifecycle.ts`  
Boundary: the implemented workflow records and tracks disputes. It does not itself provide independent adjudication, legal sufficiency, or production-ready contractor communication.

## 1. Control objectives

- Contractors can submit confidential complaints/disputes through the portal.
- Dispatchers do not receive dispute-management permission by default.
- Disputes are visible to the submitting contractor with status and resolution summary.
- Management status changes are permissioned and audit-logged.
- Financially material disputes are linked to settlement, escrow, equipment, title, or performance evidence rather than resolved informally.
- Good-faith disputes are not treated as misconduct or retaliation grounds.

## 2. Implemented submission workflow

Contractors use the portal form backed by `submitContractorDisputeAction`.

Implemented fields and validation:

- category: `settlement`, `equipment`, `maintenance`, `escrow`, `contract`, `safety`, `service`, `title`, or `other`;
- subject: 3–180 characters;
- description: 10–4000 characters;
- priority: `low`, `normal`, `high`, or `urgent`, default `normal`.

Implemented behavior:

- requires contractor context and `dispute.create_self`;
- contractor must be in writable status; inactive contractors see read-only portal behavior for changes;
- record is inserted with `confidential=true`;
- submitted_by is the contractor user;
- audit event `dispute.submitted` records category, subject, and priority hash material;
- portal confirmation appears at `/portal?dispute=submitted`.

## 3. Management triage workflow

Use `/disputes`. The register is searchable/sortable and displays contractor, subject, category, priority, status, created date, and resolution summary.

Triage steps:

1. Acknowledge receipt internally by moving from `open` to `under_review` when review begins.
2. Read the contractor narrative without altering it.
3. Identify affected domain and evidence:
   - settlement: statement id, settlement lines, deduction bases, reconciliation records;
   - escrow/reserve: account id, transaction sequence, reconciliation, refund deadline;
   - equipment/maintenance: assignment, condition reports, repair documents, supporting media;
   - contract/title: contract instance, exact document version/hash, title events;
   - service/ancillary: election status, consent evidence, charge event, invoice;
   - safety/performance: immutable snapshot, protected-conduct boundary, incident attribution.
4. Preserve evidence before contacting the contractor or changing financial records.
5. Assign review ownership through the implemented `assigned_to` behavior, which is set to the acting manager when status is saved.

## 4. Implemented status model

`updateDisputeStatusAction` accepts:

- `open`;
- `under_review`;
- `resolution_proposed`;
- `resolved`;
- `closed`;
- `withdrawn`.

`resolutionSummary` is optional but limited to 2000 characters. Statuses `resolved` and `closed` set `resolved_at`. Every successful update inserts a contractor lifecycle event `dispute_status_changed` and requires `dispute.manage`.

Operational meaning:

| Status | Use |
|---|---|
| `open` | received but not yet actively reviewed |
| `under_review` | evidence collection/validation underway |
| `resolution_proposed` | proposed outcome recorded and pending acceptance/implementation |
| `resolved` | outcome implemented and explained |
| `closed` | no further action required after resolution or final review |
| `withdrawn` | contractor withdrew; preserve original record |

Do not use `resolved` merely because management decided against the contractor. Resolution means required financial/document corrections have been implemented or a final explanation has been issued.

## 5. Financial dispute controls

### Settlement disputes

- Compare the dispute facts to the exact statement, line descriptions, contractual bases, source freight records, and reconciliation records.
- Do not mutate posted settlement lines.
- Use settlement reversal/correction workflow when the dispute identifies an error.
- If a deduction lacks documented basis, treat it as a control failure even if the amount is small.

### Escrow/reserve disputes

- Reconcile the account before deciding.
- Confirm principal and interest transaction sequences.
- Confirm refund deadlines when termination/closeout is involved.
- Use escrow reversal/correction workflow rather than balance edits.

### Ancillary/service disputes

- Verify active election status and consent evidence.
- If consent evidence is quarantined or deficient, stop related charges and unwind through the settlement reversal/ancillary cancellation mechanics.

### Purchase-credit/title disputes

- Pull the purchase schedule, payment events, projection/open accrual, final settlement line, continuation election, and title-transfer events.
- Do not implement forfeiture, payoff, deficiency, or title outcomes until counsel decisions in `docs/counsel-decision-matrix-rr026.md` are resolved.

## 6. Fairness and escalation controls

The carrier is investigator, decider, and economic beneficiary in many deduction disputes. That creates fairness risk identified in RR-026 CDM-005. Until counsel determines whether independent review is required, apply these minimum controls:

- no retaliation or adverse inference for a good-faith dispute;
- dispatcher separation from confidential dispute management;
- evidence-first review by a manager with `dispute.manage`;
- written resolution summary in plain language;
- escalation to executive sponsor/compliance for high or urgent priority;
- escalation to counsel where legality, contract interpretation, repossession/default, classification, safety retaliation, or protected conduct is implicated;
- corrective action where the dispute reveals a system defect rather than a one-off mistake.

## 7. Stop-work triggers

Stop affected deductions, settlements, disbursements, or enforcement activity when a dispute alleges:

- unauthorized or duplicate charge;
- missing/misapplied contractor-owned funds;
- settlement/ledger mismatch;
- consent or election defect;
- safety retaliation or protected-conduct punishment;
- incorrect title/default/repossession treatment;
- cross-contractor data exposure.

Open the incident-response runbook if any trigger is critical or affects protected records/funds.

## 8. Evidence package per dispute

Retain or reference:

- original dispute id, category, priority, and submission timestamp;
- contractor-visible status history;
- evidence documents and hashes;
- settlement/escrow/equipment/title/performance record ids;
- reviewer identity and assignment timestamp;
- resolution summary;
- correction/reversal/journal ids where money moved;
- contractor communication evidence when production communication is approved;
- corrective action id where systemic defect found.
