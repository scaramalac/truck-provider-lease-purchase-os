# NA-6 constraint census — exhaustive corroboration of the bypass baseline

2026-12-28, ariel. NA-6 atom executed pre-adjudication: exhaustive migration-estate
census for constraints binding election-eligibility not_applicable. Completes the
targeted-not-exhaustive half of security-reviewer's registered method.

## Method

Full-estate scan (db/migrations/*.sql, 280+ files): every not_applicable occurrence
classified; every election_eligibility/eligibility_status mention examined; binding
shapes searched cross-domain (service_kind, catalog, justification, counsel, approval
co-occurrence).

## Verdict — byte-complete corroboration: NO binding constraint exists

- 0084 defines the eligibility enum ('pending','verified','ineligible','not_applicable')
  plus evidence columns (evidence_document_id, verified_at, notes) — and imposes NO
  conditional requirement on any of them for the not_applicable value. The evidentiary
  columns exist but the enum value bypasses them structurally.
- Gates (0116:34 and siblings 0085/0087) enforce `not in ('verified','not_applicable')` —
  co-equal pass at the enforcement layer byte-confirmed.
- All other not_applicable occurrences chain-wide are unrelated enum values in
  distinct domains (decision registers, signature requirements, legal workflow
  states, refund statuses, KPI impact assessments) — zero bear on election eligibility.
- Zero triggers, zero check constraints, zero function guards bind the election
  not_applicable to service-kind classification, counsel-approved catalog attribute,
  justification artifact, or approval chain.

## Consequence for the repair baseline

The repair does not modify an existing constraint — it creates one where nothing
exists. This is birth-not-repair texture again (the cascade's recurring shape):
the lattice's front door was never built, not damaged. Verification consequence:
post-repair, the binding's existence is measurable from zero — any refuse-negative
that passes is itself evidence of construction, no diff-against-baseline ambiguity.

## Registration

Census executed against canon bytes pre-adjudication so the repair's baseline is
exhaustive rather than targeted. Independent corroboration of security-reviewer's
finding — two methods, one conclusion: targeted search and exhaustive census agree.
