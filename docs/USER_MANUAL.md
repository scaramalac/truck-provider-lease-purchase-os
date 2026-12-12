# User manual — synthetic application release

This manual describes the implemented application using synthetic data only. It is not authorization for real enrollment, contract execution, financial movement, filing, insurance, or production integration.

## 1. Sign-in and security

1. Open the application URL provided by the administrator.
2. Sign in with the invited email address and password.
3. Privileged management, accounting, compliance, legal, audit, executive, owner, and administrator users must enroll TOTP MFA.
4. During first MFA setup, copy the displayed otpauth URI into an authenticator app and enter the current six-digit code.
5. If the account belongs to more than one organization, explicitly select the correct organization before continuing.
6. Sign out when finished. Administrators can revoke compromised sessions.

If access is denied, the `/forbidden` page means the authenticated account lacks the required permission; it is not a system failure.

## 2. Management navigation

Navigation is permission-filtered. A user sees only modules authorized by assigned roles.

Phase 9 redesigned the shell as a premium responsive SaaS workspace:

- use the collapsible categorized sidebar for Executive Intelligence, Contractors and Operations, Financial Management, Legal and Compliance, and Platform Administration;
- use breadcrumbs and the workspace search/button or `Ctrl+K`/`Cmd+K` command palette for navigation;
- use the theme control for light, dark or system mode; the selection persists locally;
- large operational tables provide search, column filters, sorting, pagination, column visibility, sticky headers and local layout preferences without changing the underlying permission-gated records;
- consequential reversal, cancellation or termination actions display confirmation dialogs before submission;
- nonbinding contractor dispute descriptions are autosaved only in the current browser tab and are removed after valid submission;
- mobile layouts preserve access to important financial and contractual information, sometimes through horizontally scrollable table regions rather than hiding it.

| Module | Implemented use |
|---|---|
| Executive Dashboard | synthetic record counts, configuration/version status, integration status, launch gates, module implementation status, unread notifications |
| Contractors | synthetic contractor master records, onboarding/compliance status, lifecycle events, document/dispute associations |
| Equipment | tractors/trailers, ownership legal entity, model-year eligibility, assignments, substitutions, active-assignment conflict prevention |
| Lease Agreements | synthetic contract instances, applicable immutable configuration version, disclosure/package records, non-executable approval status |
| Ownership Progress | purchase schedules, installments, payments, payoff/completion/termination, lien release/title-transfer status |
| Profitability | exact synthetic financial scenarios, contribution/margin analysis, comparisons, exportable reports |
| Ancillary Revenue | service catalog, versioned pricing, contractor elections, profitability calculators, tax/permit and insurance controls |
| Settlements | synthetic weekly settlement calculation, review/approval/posting separation, negative-settlement handling, disputes, correction/reversal workflow |
| Escrow and Reserves | contractor-owned escrow/reserve balances, contributions, disbursements, refunds, exact interest accrual/payment tracking |
| Operating KPIs | KPI definitions/snapshots, data-quality status, cohort trends, alerts; insufficient data is shown honestly |
| Compliance | launch gates, IFTA/insurance/relocation controls, governance controls, risks, corrective actions, workflows, notification center |
| Disputes | synthetic dispute intake, status/evidence tracking, resolution records |
| Legal Documents | 41-document blank legal package, immutable versions, HTML/DOCX/PDF parity, redlines, dependencies, approval status |
| Reports | authorized audit search/export, supplemental control totals, ancillary control export |
| Integrations | Datatruck CSV upload/preview/validation/approval/import history; no production write-back |
| Administration | users, roles, invitations, organization selection, management decision register, security/session administration |

## 3. Contractor portal

A contractor user sees only records linked to that contractor account. Depending on synthetic data availability, the portal includes:

- settlement statements and drill-down detail;
- payment/deduction/reserve visibility;
- ownership progress and title-status information;
- documents authorized to that contractor;
- dispute/workflow status;
- optional-service elections where implemented;
- CSV statement export where implemented.

Contractors cannot access internal profitability, audit history, launch-gate evidence, RBAC, integration exceptions, other contractors, or other organizations.

## 4. Settlement workflow

1. Create or import synthetic freight records.
2. Prepare a weekly settlement from the applicable contract/program configuration.
3. Review linehaul, accessorial pass-through, contractor percentage, deductions, reserve contributions, ancillary charges, and negative-settlement treatment.
4. A second user reviews/approves the settlement where separation of duties applies.
5. A third authorized user posts it. Posting writes balanced double-entry journal lines and linked reserve/escrow transactions in one database transaction.
6. The contractor can view only the posted/authorized statement information intended for portal disclosure.
7. Corrections use reversal/replacement records; posted financial history is not edited or deleted.

## 5. Escrow and reserve workflow

- Contributions are contractor-owned liabilities, not carrier revenue.
- Principal and interest payable are separately tracked.
- Interest uses daily closing principal, actual/actual leap-year-aware denominators, exact rational arithmetic, and one final half-up cent rounding.
- Maintenance/tire reserves are tracked separately from security escrow.
- Refund/final accounting workflows retain evidence and reconciliation records.
- Real money movement remains disabled.

## 6. Ownership/title workflow

1. Create a synthetic purchase schedule tied to the exact contract/configuration/equipment records.
2. Track installments and payment events.
3. Use early payoff only with zero prepayment penalty as currently configured, subject to counsel approval.
4. Completion triggers lien-release/title-transfer workflow states.
5. Early termination triggers final accounting/refund review.
6. Production title transfer remains blocked until legal and operational launch gates are approved.

## 7. Ancillary optional services

1. Management defines services in the catalog with responsible legal entity, cost, government pass-through, commercial revenue, direct cost, administration cost, frequency, and approval status.
2. Price versions are immutable once effective; no retroactive repricing occurs.
3. Contractors must affirmatively elect optional services before activation.
4. Charges must have contractual basis and cannot activate without required approvals.
5. Pass-through government/premium amounts are excluded from commercial profit. Gross contribution and net contribution are separately calculated.

## 8. Integrations

1. Upload a Datatruck CSV export containing synthetic data.
2. Review validation errors, duplicates, malformed rows, mapping exceptions, and exact control totals.
3. Approve an acceptable batch only after exceptions are resolved or consciously reviewed.
4. Corrections/reversals/voids create linked history rather than deleting prior rows.
5. No live Datatruck API or production write-back exists.

## 9. Reports and exports

- Reports → audit search supports action/entity filters and CSV evidence export.
- Supplemental and ancillary control reports use genuine database totals.
- Financial/profitability screens provide CSV/XLSX/PDF exports where implemented.
- Settlement statement detail is formatted for browser printing.
- Audit CSV values are formula-escaped for spreadsheet safety.

## 10. Notifications and workflows

- The compliance workspace contains the in-app notification center.
- Users can mark their own notifications read.
- Workflow instances have owner, subject, trigger, deadline, escalation, evidence, status, and immutable event history.
- Completion requiring evidence cannot be marked complete without an evidence document reference.
- External email/SMS/push delivery is not configured.

## 11. Data labels and limitations

Synthetic records are labeled synthetic. `insufficient_data` means the system does not have enough genuine records to calculate a reliable value; it is not a hidden zero or fabricated average. Blank legal documents are not approved contracts. Launch-gate evidence is not legal approval by itself.

## 12. Management UAT walkthrough

Open **Management UAT** in the navigation. The page provides a 20-step interactive walkthrough covering contractor creation, equipment registration, program selection, transaction configuration, populated agreement generation, optional services, profitability scenarios, synthetic freight import, settlement, escrow/reserve activity, maintenance, disputes, payoff/completion, title milestones, KPIs, exports, Equipment Group financing, performance intelligence, operational/restricted screening controls and performance profitability analytics/reports.

Use the included synthetic fixture at `/uat/synthetic-datatruck-freight-uat.csv` for the freight-import step. It creates only synthetic contractor, truck, assignment and freight records. The UAT page intentionally omits passwords and MFA secrets; use administrator-provisioned test credentials from the approved local secret store. The browser checklist is a convenience only and is not server-side approval evidence.

## 13. Common problems

| Problem | What to check |
|---|---|
| Cannot see a module | role permission; organization selection; MFA status |
| Contractor sees no records | contractor-user link; correct organization; synthetic data existence |
| CSV rejected | malformed quoting, missing headers, duplicate external record/revision, invalid amount/date, cross-batch duplicate |
| Settlement cannot post | preparer/approver/poster separation, closed period, unbalanced journal, missing approval, launch gate |
| Document cannot download | ownership/permission, expired or already-used token, protected/immutable state |
| Workflow cannot complete | required evidence document missing |
| Ancillary charge blocked | no affirmative election, inactive price/service, missing legal approval, duplicate charge, launch gate |
