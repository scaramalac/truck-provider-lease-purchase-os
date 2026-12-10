# Contractor, equipment, ownership, and portal lifecycle modules

Phase 4 implements working synthetic-data lifecycle workflows. These workflows do **not** authorize real contractor enrollment, binding contract execution, actual payment posting, escrow movement, bank payments, or production title transfer.

## Contractor lifecycle

Implemented management workflows:

- Application submission with synthetic business-entity, DOT/MC, experience, program-interest, and disclosure fields.
- Application qualification, approval, onboarding start, and rejection.
- Standard onboarding tasks for insurance, registration/authority, financial disclosure, agreement selection, equipment assignment, and contract preparation.
- Duplicate onboarding-task prevention per contractor/application/task type.
- Compliance record capture and manual verification for insurance, registration, operating authority, financial disclosures, tax forms, and safety qualification.
- Synthetic operational activation only after onboarding tasks are complete or not applicable.
- Contractor complaint/dispute submission and confidential management dispute tracking.
- Manual lifecycle transitions for voluntary termination, default review/suspension, default cure/reactivation, successful completion, and post-title retention.
- Voluntary termination ends active equipment assignments.
- Post-title retention requires an existing completed synthetic title-transfer record.
- Append-only lifecycle events and audit evidence.

Production contractor activation remains blocked by the database launch gate for non-synthetic records.

## Equipment lifecycle

Implemented equipment workflows:

- Tractor/trailer identity, VIN, year/make/model, status, owner legal entity, acquisition date/cost, financing-source metadata, mileage, condition, warranty expiration, and title status.
- Overlap-protected equipment assignments using database constraints.
- Historical assignments are preserved; ending an assignment does not overwrite it.
- Append-only equipment history events for valuation, mileage, condition, inspection, maintenance, tires, warranty, downtime, utilization, lease/payment, repossession, return, reconditioning, remarketing, disposition, and title events.
- Newer-model trailer rule encoded in `lib/lifecycle.ts`: the trailer model year must be within three model years inclusive of the contract effective year (effective year minus two or newer), the unit must be serviceable, and it must have a passing inspection. Eligibility is locked to the contract effective date and is not retroactively downgraded merely because the calendar changes.

## Ownership and purchase progress

Implemented ownership-progress workflows:

- Purchase schedule capture for agreed equipment value, initial payment, weekly payment, term, deferred payment weeks, financing charge, purchase-option amount, residual obligation, maturity date, and projected ownership date.
- Exact integer-cent level-payment installment generation with no cumulative rounding drift.
- Validation that `weekly payment × term` equals financed principal plus financing charges.
- Append-only actual payment events with enforced allocation: `principal + financing/interest + fees = amount`.
- Remaining principal, remaining contractual obligation, contractual payment progress, principal progress, projected ownership date, and fully-paid calculation.
- Separate legal-characterization statuses for true leases, purchase-option leases, secured financing, and unresolved structures.
- Database blocker preventing schedule activation until transaction characterization is counsel-approved.
- Zero prepayment penalty is preserved by the existing database constraint.
- Synthetic title-transfer milestones for legal review, final-payment confirmation, documentation, lien release, title submission, completion, and title issues.
- Non-synthetic title-transfer events are blocked unless the title-transfer launch gate is approved with evidence.

Payment progress is contractual progress only. The application does not characterize payments as vested ownership equity unless a counsel-approved transaction structure expressly supports that treatment.

## Contractor portal

The contractor portal is mobile-responsive and scoped through both server-side authorization and forced PostgreSQL row-level security. Contractors can access only their own:

- Contractor profile/status.
- Current and historical assigned equipment records.
- Agreement/program compensation structure.
- Registration, insurance, authority, tax, safety, and financial-disclosure records.
- Settlement history and deductions, when genuine rows exist.
- Escrow/maintenance-reserve principal, interest payable, and interest paid when genuine rows exist.
- Purchase payment history, remaining purchase obligations, projected payoff, ownership progress, and title-transfer status.
- Contractor-owned document downloads through short-lived single-use authorized links.
- Synthetic account-statement CSV export containing only the authenticated contractor's settlement, escrow, and purchase-payment rows.
- Notices/lifecycle events.
- Complaint/dispute submission and status tracking.

The portal does not expose management profitability, other contractors' data, internal legal analysis, integration internals, audit history, launch-gate evidence, or privileged financial corrections. Missing settlement, escrow, purchase, or document data is shown as unavailable rather than fabricated as zero.

## Known limits

- Payment-schedule history is currently displayed as a bounded recent management view; complete reporting/export pagination remains a later hardening item.
- Repossession, reconditioning, remarketing, disposition, maintenance, tire, downtime, utilization, and title events are represented as controlled append-only lifecycle records, not automated operational integrations.
- Default and termination workflows require manual review notes; they do not automate punitive contractor decisions.
- Counsel approval, accounting approval, production activation, real payment rails, and real title transfer remain disabled.
