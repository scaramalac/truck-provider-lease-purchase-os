# Round-11: ancillary long tail — financial events + maintenance byte-pass, graceful conversion on validation axes, and the estate's only unwired write path

## FINDING — unwired write path (rendered-census specialty)
`upsertRentalEquipmentItemAction` exists in lib/actions/ancillary.ts, is imported into the
ancillary-revenue page — and is never bound to any form anywhere in the estate (systematic
scan of every action import across app/: exactly one unwired instance in the fleet).
Consequence byte-verified: rental equipment items cannot be created through the rendered
interface at all; the inventory/assign/return machinery (itself fully wired per-row) is
dead-fixture-gated behind seed data. Build-pass and unit-test-pass cannot see this genus —
the action compiles, is presumably tested, and is unreachable in production UI.
Classification: wiring gap, moderate severity — rental-equipment revenue operations are
impossible end-to-end; anti-forced-equipment doctrine copy renders on the card ("Required
safety equipment cannot be used to evade carrier safety/leasing obligations; equipment
already included in the applicable agreement cannot be charged separately") but the
operator cannot act on the machinery it governs.

## Positive verdicts byte-confirmed
1. **recordAncillaryFinancialEvent (payment_record)** — two events recorded on authorized
   charge 1d785f1f, ids in redirect, rows byte-confirmed. Nine-type event vocabulary
   (provider_expense/payment_record/commission_receivable/refund/credit/dispute/reversal/
   hold/hold_resolution) with reversal/refund status side-effects byte-read at source.
2. **upsertMaintenanceServiceOrder** — order created byte-confirmed through rendered form.
   Enforcement byte-read: `included-maintenance-cannot-be-charged` — agreement-covered
   maintenance cannot carry a selling price (anti-double-dipping at input contract depth).

## Negative-axis conversion measurements — all PROPER (zero escapes)
- `invalid-miles` — tax filing quantity validation converts gracefully
- `invalid-licensing-evidence-document` — coverage licensing evidence reference validated
  against the document estate; garbage input refused with operator-facing param

## Telemetry discovery (server log byte-read)
Every privileged action emits structured security-severity JSON telemetry:
`{"eventType":"privileged-action","severity":"security","action":"settlement.posted"|
"settlement.voided"|"settlement.reversed_corrected","outcome":"success",organizationId,
entityId,...}` — machine-consumable audit stream at action depth, settlement lifecycle
fully represented. SIEM-ready by construction.

## Residue
Tax-filing positive and coverage positive blocked only by probe-harness fill quality, not
product refusals — retryable. Rental assign/return positive requires byte-seeded item
(disclosed fixture) because creation is impossible — measuring it would verify machinery
that operators can never reach end-to-end; deferred pending PE adjudication of the
unwired path.
