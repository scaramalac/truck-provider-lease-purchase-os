# Gino census — lib/finance modeling plane: arithmetic-regime registration + boundary watch

**Date**: 2026-12-27 · **Lane**: gino · **Subject**: `lib/finance/engine.ts` (612 lines) — the last unsurveyed finance-module family in canon

**Verdict: modeling/projection plane, consumed only by management profitability surfaces — doctrinally distinct from the charge-plane. Float-dollar arithmetic is regime-appropriate for projection inputs that are themselves estimates, PROVIDED the boundary holds: no output may ever feed settlement, billing, or contractor-visible obligation surfaces. Boundary watch armed.**

## Arithmetic-regime census — two coexisting regimes in canon finance

| regime | plane | modules | exactness posture |
|---|---|---|---|
| **integer-cent exact** | charge/settlement/recording | settlements.ts, escrow, ancillary unit derivation | exact BigInt/integer arithmetic, doctrine-specified rounding at materialization — measured at depth across this campaign |
| **float-dollar modeling** | projection/scenario | finance/engine.ts (`roundMoney = Math.round((value + EPSILON) × 100)/100`) | inherently approximate — 2dp display rounding with epsilon-nudge mitigation |

The regimes are appropriate to their planes IF the boundary holds. Modeling inputs (fleet counts, rate assumptions, cost estimates) are epistemically estimates — pretending cent-exactness there would be precision theater. The settlement plane is a recording of obligations — approximation there is a defect. Canon currently respects this division.

## Consumption census (byte-verified)

- `app/(authenticated)/profitability/page.tsx` — management profitability display
- `app/api/finance/profitability-pdf/route.ts` — PDF export of scenario analysis
- `lib/finance/scenario-validation.ts` — scenario input validation
- **Zero paths** into settlement, billing, invoicing, or contractor-visible surfaces — boundary holds today

## roundMoney texture note

The `(value + Number.EPSILON)` nudge is the classic float-tie mitigation — mostly-correct for display but not a correctness guarantee (epsilon-scaled relative error means large magnitudes can still misround; negative-value asymmetry unexamined). Severity: display-rounding on projections — consequence-zero today. Registered for completeness, not as a defect.

## Boundary watch (armed)

The hazard shape: a future feature wires modeled profitability outputs into charge-setting, settlement adjustments, or contractor-facing projections presented as obligations. At that moment float-dollar arithmetic becomes charge-plane non-exactness — the exact species family this campaign eliminated from the settlement engine. Any future diff connecting finance/engine outputs to settlement/billing/contractor surfaces is a finance-critical review trigger. Registered as a standing watch atom.
