# Product-engineer evidence — evidence-bound completion facts / C-2A field remediation

Date: 2026-12-17
Lane: product-engineer
Branch: `devin/phase11-ancillary-election-consent`

## Scope

This batch continues the CTO-authorized V5 canon-compliance remediation after the TP-LP-042 controlling-agreement evidence fix. It implements a canonical `transactionCompletionFacts` object and uses it only for pre-signing transaction facts that are evidence-bearing business inputs rather than counsel-only legal conclusions.

Implemented coverage:

- TP-LP-005 equipment condition, warranty, PM baseline, defects, mileage limitation, tax/title/inspection/IRP/HVUT allocations, deferred-payment arithmetic, early-exit scenario arithmetic, and security-interest cross-reference.
- TP-LP-030 Part 376 revenue-definition and operating-cost allocation elections.
- TP-LP-043 preventive-maintenance intervals/component coverage/use-and-inclusion statements.
- TP-LP-032 maintenance/warranty, exact insurance-cost, and reserve ownership/refund disclosure fields.
- TP-LP-021 fixed weekly cost and illustrative early-exit dollar-at-risk scenario fields.
- TP-LP-024 UCC filing responsibility/cost and title/lien notation.
- TP-LP-013 independent trailer owner identity evidence, rental term, payment routing, inspection-cost allocation, and substitution/breakdown procedure.
- TP-LP-028 related-party fact lines from the immutable TP-LP-048 matrix artifact plus payment routing.
- TP-LP-006 exact revenue-definition election and selected trailer-program checkbox state.
- TP-LP-007 equipment-payment routing.
- TP-LP-026 Illinois trailer-tax characterization with tax-adviser evidence reference/review date.
- TP-LP-003 related-party disclosure segment from the immutable TP-LP-048 matrix while preserving contractor initials as future execution events.
- TP-LP-001 dispute-forum/arbitration/fee terms and TP-LP-003 accelerated early-termination timing are now populated only from the required `terminationAndDisputeDecisions` evidence object. The object requires a written decision evidence reference/date, rejects pending/unresolved text, binds the separate jurisdiction input by exact consistency, requires the accelerated-only month count for accelerated tracks, forbids it for walk-away tracks, and caps it within the selected program term.

## Validation performed

- Combined focused run after the termination/dispute remediation: `tests/unit/completion-facts.test.ts`, `tests/unit/contract-rendering.test.ts`, and `tests/unit/signing-action-errors.test.ts` — 32/32 passed.
- `tests/unit/contract-generation.test.ts`: 7/8 passed in the full run; the sole failure was the intentionally outdated expectation that execution blockers remain greater than zero. After updating that oracle to the required zero-blocker acceptance state, the failed generation test was rerun individually and passed (1/1); together with the other seven full-run passes this covers all 8 tests in the file.
- Scoped TypeScript check `.tmp-tsconfig-canon.json`: exit 0.
- Unresolved-field scan of the applicable accelerated package:
  - `pre_signing_material`: 0
  - `counsel_or_business_decision_blocker`: 0
  - `future_event_or_signature_completion`: 101
  - `reference_only_nonoperative`: 3
  - total: 104

The scan uses the complete canonical fixture. Its dispute/termination values are synthetic test evidence inputs, not hard-coded production legal conclusions: real generation requires the same evidence-bound fields in the transaction input, rejects pending/unresolved decision text, and hard-blocks signing if any non-future/non-reference unresolved entry remains.

## Canon controls preserved

- The completion-facts object is canonical JSON with deterministic SHA-256. Hash mismatch, placeholders/`unknown`, contradictory null/fixed-term states, invalid controlled enums, missing evidence references, unauthorized pass-through routing without evidence, and impossible driver-cost scenarios fail validation.
- Contract input is validated before saving and locked by generation, so the canonical facts become part of the immutable transaction-input hash chain.
- The transaction-control section embedded in every generated document now pins the completion-facts version, SHA-256, condition evidence, allocation evidence, preventive-maintenance evidence, and termination/dispute decision evidence identity/date.
- No counsel-only dispute forum or early-termination decision was inferred or invented by rendering code; rendering consumes only the explicit evidence-bound transaction decision object and fails validation when that object is missing, pending, contradictory, or inapplicable to the selected track.
- Reserve canon remains `$0.12` maintenance and `$0.018` tire reserve per total mile; security escrow remains reference-only/not operative.

## Caveats / follow-up

- The current UI accepts the reviewed `transaction-completion-facts-v1` JSON as a controlled evidence-binder input. This is stronger than scattered checkboxes because it is schema-bound, evidence-reference-bearing, canonicalized, hash-pinned, and lock-persisted, but it is not yet a separate immutable evidence-binder artifact store with independent row lineage. A follow-up should promote completion facts to an immutable artifact workflow comparable to TP-LP-040/TP-LP-048 if the CTO requires that stronger evidence boundary.
- Existing pre-generation transaction payloads that lack `transactionCompletionFacts` will fail validation by design; they must be re-prepared with evidence rather than silently backfilled.
- The scan uses fixture facts and validates rendering mechanics, not the truth of any real-world evidence binder.
