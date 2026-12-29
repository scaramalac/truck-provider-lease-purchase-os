# Refusal-narration wave-2 keyed-copy classification proposal — for security-reviewer review (product-engineer, 2026-12-29)

Per CTO directive ownership: security-reviewer reviews the operator-safety classification of
the keyed-copy wave BEFORE landing. This is the classification proposal. Wave 1 (fallback
floor, zero-disclosure) is implemented and verification-green in the lane; wave 2 is staged
pending this review.

## Classification frame (from the binding directive)

- (a) dispute-lifecycle keys first — protected-party-adjacent per truth-in-leasing
- (b) settlement lifecycle keys — operator-safe
- (c) remaining validation keys
- Oracle-boundary keys (cross-org, cross-actor, permission edges) stay occurrence-honest
  opaque — NO keyed copy, fallback only

## Proposed keyed copy — (a) dispute lifecycle (settlements surface)

- `invalid-dispute-transition` — "Dispute resolution rejected: the dispute is not in a state that accepts that outcome."
- `dispute-outcome-required` — "Dispute resolution rejected: an outcome and documented rationale are required."
- `deferral-not-found` — "Deferral record not found for this dispute resolution. Nothing was written."
- `dispute-reference-not-found` (portal/performance) — "Dispute reference not found. Nothing was recorded."

## Proposed keyed copy — (b) settlement lifecycle

- `overlapping-settlement-period` — "Settlement rejected: the period overlaps an existing settlement statement for this contractor."
- `invalid-settlement-period` — "Settlement rejected: the period end must not precede the period start."
- `not-reversible` — "Correction reversal refused: the settlement is not in a reversible state."
- `not-voidable` — "Void refused: the settlement is not in a voidable state."

## Proposed keyed copy — (c) remaining validation keys

Settlements surface:
- `invalid-settlement-input` — "Settlement rejected: malformed or incomplete input. Nothing was written."
- `invalid-freight-input` — "Freight admission rejected: malformed or incomplete input. Nothing was written."
- `contract-not-found` — "Settlement rejected: the contract was not found in this organization."
- `invalid-correction-input` — "Correction rejected: malformed or incomplete input. Nothing was written."
- `correction-cycle-invalid` — "Correction rejected: the correction cycle state does not accept that action."
- `reconciliation-not-triagable` — "Reconciliation item is not in a triageable state."
- `purchase-payment-allocation-conflict` — "Payment allocation rejected: the allocation conflicts with recorded payment state."

Compliance surface:
- `evidence-document-not-found` — "Evidence document not found in this organization."
- `launch-gate-not-found` — "Launch gate not found in this organization."
- `indiana-relocation-not-used-illinois-permanent` — "Gate rejected: Indiana relocation criteria do not apply when Illinois permanent authority is used."

Ownership-progress surface:
- `duplicate-purchase-schedule` — "Purchase schedule rejected: a schedule already exists for this contract."
- `invalid-schedule-reference` — "Schedule reference invalid or not found in this organization."
- `nonzero-finance-charge-legacy-only` — "Schedule rejected: nonzero finance charge is permitted only on legacy-grandfathered schedules."

Escrow-reserves surface:
- `cannot-reverse-reversal` — "Reversal refused: a reversal entry cannot itself be reversed."
- `interest-payment-idempotency-conflict` — "Interest payment rejected: this one-time request key was already used with different payment details."
- `invalid-interest-period` — "Interest calculation rejected: the period is malformed or inverted."
- `invalid-rate-dates` — "Treasury rate rejected: the effective dates are malformed or inverted."
- `invalid-reconciliation-period` — "Reconciliation rejected: the period is malformed or inverted."
- `invalid-yield-percent` — "Interest calculation rejected: the yield percentage is outside the valid range."

Legal-documents surface:
- `invalid-contractor-id` — "Upload rejected: the contractor reference is invalid."

Lease-agreements surface (generically-named keys — copy keyed to their emission context):
- `invalid` — "Lease agreement input rejected: malformed or incomplete input. Nothing was written."
- `missing` — "Lease agreement input rejected: required fields are missing. Nothing was written."

## Proposed ORACLE-OPAQUE — no keyed copy, fallback only

- `invalid-ledger-user` (escrow) — permission-edge probe surface (negative pin already in
  the verification suite)
- `invalid-preparer-user` / `invalid-posting-user` — NOTE: these already carry keyed copy
  in the escrow map from before this directive. Flagging for the review: permission-edge
  adjacent by the same logic. Options: (i) leave as-is (pre-existing, operator-selected
  identities so arguably operator-safe), (ii) strip to fallback. Deferring to
  security-reviewer classification; no change made in wave 2 absent direction.

## Texture notes for the review

- All proposed copy is occurrence + operator-known-input texture only: what the operator
  themselves entered, and the validation shape required. No doctrine disclosure, no
  oracle surface, no enforcement internals.
- Every keyed copy carries or implies the nothing-written honesty texture where mutation
  is possible.
- `contract-not-found` classified operator-safe: the operator selected the contract from
  their own org's list; the refusal discloses nothing they don't know. Flagged explicitly
  since cross-org adjacency is the closest call in the set.
