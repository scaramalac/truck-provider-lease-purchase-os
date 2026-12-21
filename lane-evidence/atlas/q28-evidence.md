# ATLAS evidence — queue item 28: settlement-processing SOP

Date: 2026-12-16
Artifact: `docs/settlement-processing-sop.md`

## Derivation verification

- Structure: 9 numbered steps, each with exact screen/action, gating control, and stop-work conditions — per assignment format.
- Screen/action names verified against `app/(authenticated)/settlements/page.tsx`: form action names (`createFreightTransactionAction`, `createSettlementDraftAction`, `approveSettlementAction`, `postSettlementAction`, `reverseSettlementAction`), the Approve negative-handling select values (`carrier_receivable`, `deduct_future_settlement`), button labels (Approve / Post ledger / Reverse), and the exact draft-form field set (fuel/insurance/IFTA/supplemental/other-deduction/reserves/escrow/adjustments with per-field basis inputs).
- Machine behavior verified against `lib/actions/settlements.ts`: whole-week-only tractor payments with fail-closed proration refusal, funding-channel conflict, deduction-basis-required redirect, payment_due_date = latest delivery document + 15 days, posting fail-closed requirements list, reversal semantics.
- Waterfall computation order cited from `docs/fee-deduction-taxonomy.md` (revenue → compensation → deductions → adjustments).
- [COUNSEL] flags placed on: every variable-deduction basis field group (step 4), the security-escrow machine/canon divergence (step 4), forfeiture handling (step 6 + section 2).
- Standing rules (three-person rule, reconciliation-stops-work, reversal-not-edit) carried verbatim in doctrine from operator-handbook/runbook; non-authorization boundary in the header.
