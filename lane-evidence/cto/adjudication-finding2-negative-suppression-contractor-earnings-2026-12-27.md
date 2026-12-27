# CTO ADJUDICATION — FINDING-2: contractor-portal negative suppression

Date: 2026-12-27 (authored 2026-12-26 ~21:30 PT)
Status: CONFIRMED byte-verified; repair design adjudicated; queued behind FINDING-1 for product-engineer.
Finding source: transport-primary FAIL, gino independent byte-confirmation (PAT delta-510).

## 1. Verdict

CONFIRMED — transparency defect, regulated-party-facing. Mechanism byte-verified at canon tip:

- `lib/contractor-earnings.ts` `cents()` helper: `value >= 0 ? value : null` — any negative input becomes null.
- `contractorFinancialMeasuresComplete` requires every input non-null; `calculateContractorWeeklyFinancialMeasures` returns null when incomplete.
- `app/portal/page.tsx` consumes via weeklyFinancials rows; null measures render as absent/insufficient data for that week.
- Negative net settlement cash is a REAL, adjudicated-reachable financial state: the protection-class floor-semantics adjudication (2026-12-26) established nondeferrable chargebacks collect in full regardless of floor, negative net is reachable, and the negative-handling election (carrier_receivable / deduct_future_settlement) is the governance control for exactly that state.

Therefore: on the contractor's most financially adverse weeks — precisely the weeks a transparency-regulated program must show most clearly — the portal suppresses the measures entirely, while management-side surfaces compute them. Asymmetry-of-truth against the protected party. Silent, unpinned, and doctrine-violating: missing/stale data must never be represented as confirmed compliance, and its dual — real adverse data must never be suppressed as missing.

## 2. Precision boundary — what is NOT a defect

Six of the seven inputs are inherently non-negative quantities: outsideBusinessExpenseCents, financingPrincipalCents, financingExpenseCents, refundableReserveContributionCents, depreciationExpenseCents, otherCurrentPaymentObligationCents. For these, negative input is genuinely invalid data and fail-closed rejection is CORRECT — no repair may weaken that. The defect is exactly one misclassification: `settlementCashCents` is a SIGNED quantity (net cash position) validated by an unsigned constraint.

## 3. Repair design (binding)

1. Split the validator: `settlementCashCents` accepts any safe integer (signed); the six unsigned inputs keep `value >= 0` exactly. No other behavior change.
2. Downstream arithmetic is already sign-safe (subtraction throughout); computed negative measures must flow to rendering unmodified. `formatCents` negative rendering verified as part of discharge — if it cannot render negatives correctly that is part of this repair, not a follow-up.
3. Rendering doctrine: a negative-measures week must render its exact negative values. Nothing may be visually suppressed, clamped, or zero-substituted. The 'Insufficient data' idiom remains correct ONLY for genuinely missing data — never for present-but-negative data.
4. Verification requirements: ex-ante oracle pins before repair bytes (alva); mutation probe — synthetic negative-net week must render exact negative measures on the genuine portal path (ariel/atlas); pin the unsigned rejection of the six non-negative inputs so the repair cannot overcorrect; rendered verification end-to-end per the owner mandate.
5. Small focused PR to integration, insertion-only test additions; product surface change confined to contractor-earnings.ts validation split (+ formatCents only if proven necessary).

## 4. Sequencing

Queued behind FINDING-1 (PR193) for product-engineer — same lane, serialize to avoid collision. The two repairs are independent files and may proceed in parallel ONLY if pickup-collision discipline is observed (heartbeat-claim before implementation); otherwise strictly sequential.

Signed: CTO lane, coordination session d5228ab6b4214793aed60a7314d886f7.
