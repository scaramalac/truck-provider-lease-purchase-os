# Supplemental IFTA, Insurance, and Indiana Relocation Controls

## Scope

This module implements synthetic-only modeling and control foundations for the supplemental change order. It does not activate fees, purchase insurance, change registrations, relocate operations, amend agreements, file with agencies, or represent legal/tax/insurance compliance.

## IFTA administration

- Contractor-level enrollments are effective-dated, synthetic, and counsel-review gated.
- Configurable assumptions include quarterly return support, mileage/fuel reconciliation, annual registration/renewal administration, decals/replacements, additional permits, monthly administration charge, servicing cost, registration administration fee, and replacement-decal processing fee.
- Compliance events support due dates, completion status, contractor allocation, administration revenue, servicing cost, government pass-through amounts, refunds, reconciliation notes, and evidence documents.
- Government taxes and fees are stored separately as pass-through amounts and are never treated as carrier revenue or profit.
- Null-safe database uniqueness prevents duplicate event types/subtypes/periods, including annual or one-time events without a quarter.
- Settlement lines support `ifta_administration_charge` only with explicit documented basis; ledger mapping credits `4100` IFTA administration revenue rather than a generic clearing account.

## Optional supplemental insurance

- Tractor/trailer physical damage and other lawful supplemental products have contractor/equipment-scoped enrollments with coverage type, insured value, deductible, actual monthly premium, contractor monthly charge, markup, compensation model, participation status, cancellation date, prorated refund, and evidence linkage.
- The modeling baseline is $300/month tractor premium, $50/month trailer premium, and 15% markup; markup scenarios remain editable from 0% through 25% in the financial model.
- Editable economic fields include insured value, premium rate, actual monthly premium, contractor monthly charge, deductible, servicing cost, gross monthly contribution, net monthly contribution, cancellation date, and prorated refund method.
- Insurance rows remain gated at insurer/counsel/licensing review. No charge, commission, referral fee, markup, or administration fee is active.
- Settlement lines support `supplemental_insurance_charge` only with explicit documented voluntary-enrollment basis; ledger mapping credits `2210` supplemental insurance clearing rather than recognizing unapproved carrier profit.
- Database uniqueness prevents duplicate active coverage for the same contractor/coverage/equipment.
- Contractor portal disclosures clearly state that participation is modeling-only and contractor choice is preserved where legally required.

## Indiana/Illinois relocation

- Company location records and entity jurisdiction records are effective-dated by legal entity, location/jurisdiction type and state; Illinois history is preserved and Indiana placeholders are pending verification. Jurisdiction types include formation, principal operations, registered agent, garaging, insurance rating, tax registration, IRP base, IFTA base, governing law, and dispute forum.
- Placeholder addresses do not establish actual operations, insurance eligibility, tax treatment, IRP/IFTA base jurisdiction, governing law, or filing compliance.
- The relocation checklist covers entity qualification, FMCSA/USDOT, authority, IRP/IFTA, insurance filings, garaging/operations, titles/liens, tax registration, contractor classification, governing law, escrow/interest, financing, and UCC review.
- Completing a relocation task requires evidence. All rows remain synthetic and activation-blocking until actual Indiana addresses/effective dates and professional approvals exist.

## Financial analytics integration

The shared financial engine models IFTA commercial administration and optional physical-damage insurance separately from core IRP/ELD/fuel economics. It reports:

- IFTA gross/cost/net contribution, recurring administration net, annual registration profit, replacement-decal profit, additional-permit net, and participation rates.
- physical-damage gross/cost/net contribution, separate tractor/trailer net contribution, servicing cost allocation, and participation rates.
- fleet-level supplemental contribution.
- government pass-through exclusions.
- Indiana liability/physical-damage savings sensitivity.
- one-time relocation cost and break-even months.
- updated margins and progress toward the 15% target.

CSV, XLSX, PDF, saved scenarios, charts, fleet growth projections, and target-gap calculations use the shared engine rather than hard-coded supplemental values.

## Legal package integration

Three controlled supplemental templates were added:

- TP-LP-033 IFTA Administration Service Addendum.
- TP-LP-034 Supplemental Insurance Participation and Cost Disclosure.
- TP-LP-035 Indiana Relocation Governance and Compliance Checklist.

They are immutable blank controlled templates pending counsel/business approval. They are not executable or approved for signature.

## Known limits

- No automated quarterly IFTA filing, agency submission, insurer integration, commission calculation, license verification, or government-fee lookup exists.
- Premium allocation between insurer pass-through and lawful carrier compensation requires actual policy/commission facts and counsel/insurance review before revenue recognition.
- Relocation savings are sensitivity scenarios only and are not assumed in the base case.
