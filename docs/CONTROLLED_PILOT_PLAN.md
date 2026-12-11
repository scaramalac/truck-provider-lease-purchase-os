# Recommended controlled pilot plan

This is a recommendation only. It does not activate enrollment or override legal, accounting, security, or management gates.

## Pilot objective

Validate whether the synthetic-verified operating model works with a maximum of five real contractors without misleading contractors, misallocating contractor-owned funds, breaching separation of duties, or activating unapproved ancillary charges.

## Non-negotiable entry criteria

Before the first real contractor is onboarded:

1. Counsel approves exact transaction characterization and exact legal document versions.
2. Counsel/accountant approves contractor-classification analysis.
3. Equipment Group / Truck Provider separation, financing, insurance, title/lien, and arm's-length terms are documented.
4. Escrow/reserve accounting methodology, interest methodology, refund deadline, and bank controls are approved.
5. Production infrastructure passes security review, backup restore, monitoring, malware scanning, email delivery, access provisioning, and immutable audit-retention validation.
6. Datatruck/accounting/bank integrations are tested in non-production and reconciliation ownership is assigned.
7. Pilot disclosures, contractor communications, adverse-action/appeal handling, and complaint/dispute procedures are approved.
8. Launch-gate approvals contain evidence and named approvers.
9. Management explicitly authorizes pilot start in writing.

## Pilot population and phasing

| Phase | Population | Duration | Purpose | Exit requirement |
|---|---:|---:|---|---|
| Pilot readiness | 0 contractors | until gates pass | production-like UAT with synthetic data | management/security/legal/accounting signoff |
| Pilot wave 1 | 1 contractor | 4 weeks | validate onboarding, settlement, reserve, document, dispute, portal, reconciliation | four consecutive clean weekly reconciliations |
| Pilot wave 2 | up to 3 total | 4 weeks | validate moderate variation in equipment/program structures | no unreconciled financial variance; no critical defect |
| Pilot wave 3 | up to 5 total | 8 weeks | validate operations at initial controlled scale | stable controls, contractor feedback reviewed, counsel-informed go/no-go |

Do not exceed five contractors without a formal pilot retrospective and separate management approval.

## Weekly operating rhythm

1. Import/enter freight and validate control totals before settlement preparation.
2. Prepare weekly settlement using the exact contract/version/equipment election.
3. Review deductions, accessorial pass-throughs, ancillary elections, negative-settlement treatment, and contractor-owned reserve contributions.
4. Approve with a second person.
5. Post with a third person where required.
6. Reconcile settlement lines to freight control totals, ledger entries, reserve transactions, purchase payments, and bank clearing records.
7. Review disputes, maintenance requests, escrow interest accruals, ancillary charges, compliance deadlines, and workflow escalations.
8. Record exceptions and corrective actions before the next settlement cycle.

## Daily controls during first month

- review failed login/MFA and permission-denied events;
- review new users, role assignments, organization selections, and session revocations;
- review uploaded/quarantined documents;
- review integration duplicates/rejections/corrections;
- verify no production launch-gate bypass or manual database mutation;
- verify notification/workflow deadlines;
- review backup job success.

## Metrics to monitor

| Area | Metric | Pilot concern threshold |
|---|---|---|
| Settlement accuracy | unexplained variance | any nonzero unresolved variance |
| Journal integrity | unbalanced/partial/double posting | any occurrence |
| Escrow/reserves | missing contribution, incorrect balance, late refund | any occurrence |
| Contractor communication | disputes/complaints per contractor-week | adverse trend or repeated root cause |
| Ownership progress | payment-to-principal/title mismatch | any occurrence |
| Documents | missing version/evidence/hash mismatch | any occurrence |
| Integrations | rejected/duplicate/unmapped rows | repeated or unresolved exceptions |
| Security | cross-contractor/cross-organization access evidence | any occurrence; stop work |
| Compliance | overdue launch-critical workflow | any occurrence |
| Profitability | actual contribution vs model | material adverse variance requiring management review |

## Contractor-facing controls

- provide counsel-approved plain-language disclosures before any signature/election;
- separately explain compensation percentage, accessorial treatment, deductions, reserves, escrow interest, walk-away/termination, purchase completion, and dispute rights;
- require affirmative optional-service elections; no pre-checked or implied consent;
- provide portal access to statements and contractor-owned reserve balances;
- do not use financial distress, complaints, or dispute activity to automate punitive action;
- maintain a documented appeal/dispute path.

## Stop-work criteria

Immediately pause new enrollment and, where necessary, settlement/escrow activity if any of the following occurs:

1. cross-contractor or cross-organization data exposure;
2. missing or misapplied contractor-owned funds;
3. unauthorized or duplicate contractor charge;
4. settlement/ledger/reconciliation mismatch not explained and corrected;
5. evidence of launch-gate bypass or direct database manipulation;
6. executed document version/hash mismatch;
7. counsel issues a legal hold or stop instruction;
8. security incident affecting credentials, documents, financial data, or audit evidence;
9. insurance/permit/IFTA/relocation assumption proves incorrect;
10. actual contract performance materially contradicts approved disclosures.

## Pilot exit review

The exit review must include:

- contractor-level settlement, reserve, escrow, ownership, and document reconciliation;
- profitability/contribution analysis separating government and premium pass-throughs from commercial revenue;
- complaint/dispute and contractor-feedback review;
- security/access/audit-chain review;
- integration/control-total review;
- legal/compliance exceptions;
- defect/corrective-action closure evidence;
- explicit continue, modify, pause, or stop decision.

## Evidence retention

Retain pilot evidence under counsel-approved retention/legal-hold rules: signed disclosures/elections, settlement statements, journal entries, reserve/escrow transactions, reconciliation records, import batches/control totals, audit exports/hash verification, access reviews, incident records, complaints/disputes, title/lien documents, and management approvals.
