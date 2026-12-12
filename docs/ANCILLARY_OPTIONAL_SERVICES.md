# Ancillary Revenue and Optional Services Module

This module is a synthetic-data management and disclosure system only. It does not activate real fees, insurance, filings, permits, contractor enrollment, payments or production use.

## Implemented controls

- Database-backed configurable service catalog with effective-dated immutable price versions.
- Management editing, activation blocking, legal approval status and required evidence controls.
- Contractor affirmative election workflow in the contractor portal, with typed consent evidence, durable retry keys, serialized evidence reuse, immutable exact disclosed terms content, database-validated disclosure hashes, and active/legal-service enforcement.
- Contractor-facing service disclosures that exclude internal margins, compensation arrangements and entity-level economics while preserving required service-specific cost disclosure.
- Invoice/charge decomposition separating contractor charge, government pass-through, premium reimbursement, commercial revenue, commission/referral compensation, direct cost, incremental administration cost, discounts, refunds and credits.
- Settlement deduction integration through authorized charge events and linked settlement lines.
- Responsible-legal-entity revenue recognition entries, carrier/external clearing separation, and linked reversal entries when a settlement is corrected.
- Rental inventory, condition, weekly charge, deposit, assignment, overlap prevention, return, damage and deposit-refund tracking.
- Tax/permit filing records, duplicate prevention, jurisdiction applicability flag, allocation legal review, evidence requirement for filed/accepted statuses, and deadline notifications.
- Insurance compensation scenario modeling at 0/5/10/15/20/25 percent with approval/licensing gates.
- Maintenance service orders with actual parts/labor/vendor cost, selling price, gross margin and no-separate-charge control for agreement-covered services.
- Management dashboard, charts, editable profitability calculator and participation/permit projections.
- PostgreSQL RLS separating management and contractor visibility; contractors cannot directly read internal cost/margin/compensation tables.
- Controlled legal templates TP-LP-036 and TP-LP-037 pending counsel approval.

## Financial definitions

- Contractor billable revenue: amount charged to contractor.
- Pass-through amounts: government taxes/fees and premium reimbursements; not carrier profit.
- Commercial revenue: contractor billable amount minus pass-through amounts, plus legally authorized compensation/referral amounts where applicable.
- Gross contribution: commercial plus authorized compensation/referral revenue minus direct cost.
- Net contribution: gross contribution minus incremental administration cost.
- Markup on cost: `(commercial revenue - direct cost) / direct cost`.
- Gross margin: `(commercial revenue - direct cost) / commercial revenue`.

The permit regression remains validated: $30 charge, $10 direct cost, $20 gross contribution, 200% markup on cost, and 66.67% gross margin before incremental administration expenses. Annual amounts are calculated before monthly display rounding so low-volume fractional-month scenarios reconcile exactly.

## Authoritative research used for workflow design

These public sources inform deadlines and applicability checks only; they are not legal advice and do not establish final compliance:

- IRS, “When Form 2290 taxes are due”: https://www.irs.gov/businesses/small-businesses-self-employed/when-form-2290-taxes-are-due
- IRS Instructions for Form 2290: https://www.irs.gov/instructions/i2290
- New York Form MT-903-I / HUT instructions: https://www.tax.ny.gov/forms/current-forms/motor/mt903i.htm
- New York HUT Web File/frequency guidance: https://www.tax.ny.gov/bus/hut/webfile.htm
- Kentucky KYU official guidance: https://drive.ky.gov/Motor-Carriers/Pages/KYU.aspx
- New Mexico Weight Distance Tax: https://www.tax.newmexico.gov/all-nm-taxes/2020/10/21/weight-distance-tax/
- Oregon ODOT tax reporting: https://www.oregon.gov/odot/mct/pages/file-tax-reports.aspx
- eCFR 49 CFR § 376.12 lease requirements: https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-376/subpart-B/section-376.12

## Requirements traceability summary

| Requirement | Implementation evidence | Status |
|---|---|---|
| Configurable service catalog | migrations 0053-0059; ancillary management UI; server actions | Implemented in synthetic mode |
| Contractor optional-service elections | contractor portal Optional Services card; affirmative election action | Implemented in synthetic mode |
| Prevent duplicate services/inclusions | partial unique indexes and database tests | Implemented |
| Prevent duplicate rental assignments | exclusion constraint and database test | Implemented |
| Settlement/accounting integration | settlement line type, carrier clearing account 2230, external provider payable 2300, recognition accounts 4200/4210/1150/1200, activation trigger and reversal linkage | Implemented in synthetic mode |
| Government/premium pass-through separation | charge decomposition constraint, accounting labels, portal disclosure | Implemented |
| Deadline alerts/evidence/reconciliation | filing evidence gates, deadline notification, reconciliation notes/status | Implemented in synthetic mode |
| Insurance compensation controls | scenarios 0/5/10/15/20/25 and approval/licensing fields | Modeling control implemented; no activation |
| Entity-level revenue distinction | responsible legal entity fields, grouped recognition entries and dashboard entity table | Implemented in synthetic mode |
| Contractor transparency | contractor-facing disclosure fields, invoice/rental/maintenance views; internal economics denied by RLS | Implemented |
| Updated legal disclosures | TP-LP-036 and TP-LP-037 controlled templates | Draft pending counsel approval |
| Authorization/duplicate tests | `tests/unit/ancillary-database-controls.test.ts` and `tests/unit/ancillary-services.test.ts` | Implemented |
| Management approval register | MD-0012 through MD-0014 seeded as management-selected, execution-blocking decisions | Implemented as unresolved register entries |

## Outstanding legal and management approvals

No ancillary charge, markup, commission, referral fee, insurance product, rental charge, filing-allocation charge, permit administration fee or maintenance upsell is active or approved for production. Outstanding approvals include:

1. Truth-in-Leasing and contractor-compensation counsel review.
2. State tax/permit allocation and service-fee legality review.
3. Insurer/producer licensing, compensation and program approval.
4. Whether the $10 permit cost includes government permit fees or government fees are separately payable.
5. Written provider contracts and actual direct-cost evidence.
6. Entity allocation, related-party, tax and accounting review.
7. Contractor notice, consent, cancellation and refund language approval.
8. Final management approval of active service catalog and price versions.
