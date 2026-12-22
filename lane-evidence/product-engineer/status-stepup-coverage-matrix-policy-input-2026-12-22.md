# R-4 step-up enforcement coverage matrix — policy-decision input

Date: 2026-12-22. Lane: product-engineer. Purpose: the R-4 spec binds window values as
product/legal decisions and probes "whatever values are chosen" — the same logic applies to
the enumeration of which concrete actions constitute each privileged class. This lane wired
the canonical representatives; extending the enumeration is a policy decision, not lane
discretion. This matrix supplies the decision input.

## Currently wired (acceptance-probe green since 2026-12-21)

| Action | Class | Permission |
|---|---|---|
| approveSettlementAction | financial_approval | settlement.approve |
| verifyManualExecutionAction | legal_execution | legal.signature.manage |
| assignUserRoleAction / revokeUserRoleAction | administrative_configuration | users.manage |

Refusal surfaces with inline step-up ceremony: /settlements, /legal-workflows/[id],
/administration. Machinery: migration 0253 oracle + policy registry; capture via
recordStepUpAction (fresh TOTP, replay-consumed, audited).

## Unwired candidate members visible in the permission taxonomy

financial_approval candidates:
- settlement posting finalization (settlement.post) — money-movement finality
- escrow disbursement approval (escrow.approve_disbursement, 3 action sites) — money out the door
- settlement correction (settlement.correct, 3 sites) — post-finality mutation

administrative_configuration candidates:
- governance.manage actions (10 sites — config version publication class)
- integrations.manage (5 sites), contractor.onboarding.manage (7 sites)

legal_execution candidates:
- legal.workflow.manage completion points beyond manual verification

## Decision required (product/legal)

1. Which of the candidate members belong to each class — or is the class definition
   intentionally narrow (the representatives ARE the class)?
2. If extended: each wiring is mechanical (oracle call + refusal surface + fixture
   step-up rows in affected test suites — 7 suites needed fixture rows for the first wave;
   escrow/settlement-post wiring will add their suites).

## Related open design question — insurance both-elected physical damage

When tractor AND trailer physical damage are both elected, the derivation takes the first
row's facts for the combined template line. If the two coverages carry distinct costs or
deductibles, no single-line honest rendering exists (sum of costs is honest for cost but
deductibles are per-equipment and cannot meaningfully sum). Options: (a) payload carries
per-equipment facts and the line renders itemized; (b) validation fails closed on
both-elected-with-distinct-facts; (c) canon rule that program physical damage is priced
per-combined-unit making the first-win correct by construction. Currently the underrepresentation
hazard is real but unreachable in practice (no production path populates elections yet —
generation validation fails closed on any positive election lacking complete facts).

## Standing

Unchanged: uncommitted per doctrine; awaiting CTO adjudication (content-vs-commit-act),
arsen number disposition, CTO integration scheduling. Rehearsal evidence 59/59 green at
tip 8a189e995 (freshness 2026-12-22).
