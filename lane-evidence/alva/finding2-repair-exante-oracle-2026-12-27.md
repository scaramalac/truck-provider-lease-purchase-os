# FINDING-2 repair — ex-ante oracle pins (alva, pre-registered BEFORE repair bytes exist)
**Date:** 2026-12-27 · **Lane:** alva · **Authority:** CTO FINDING-2 adjudication section 3.4 — "ex-ante oracle pins before repair bytes (alva)"
**Anti-circular structure:** these atoms are committed before any repair implementation exists; the repair lane cannot adjust the standard it is verified against.

## Pre-repair byte census (the baseline the atoms bind against)
- `cents()` is file-local, unexported, used at exactly 7 internal sites (completeness gate + 6+ destructuring reads). Split surface confined to contractor-earnings.ts by construction.
- Consumers: lib/kpi.ts (management plane, already sign-safe at SQL), app/portal/page.tsx, tests. No other importers.
- **formatCents byte-exact negative behavior PRE-REGISTERED**: `Number(value)/100` then `$${amount.toLocaleString(...)}` — negative -10000 cents renders `$-100.00` (sign INSIDE the dollar sign). Truth-preserving (magnitude and sign exact, zero suppression/clamping) but unconventional order versus the financial-standard `-$100.00`. Whether format normalization is in-scope is adjudication business — but the byte-behavior baseline is pinned here so no silent format drift can pass unexamined either direction.

## Oracle atoms

**Atom 1 — validator split exactness**: post-repair, `settlementCashCents` validation accepts any safe integer regardless of sign (typeof number + Number.isSafeInteger, zero sign constraint). The six unsigned inputs (outsideBusinessExpense, financingPrincipal, financingExpense, refundableReserveContribution, depreciation, otherCurrentPaymentObligation) retain `value >= 0` rejection byte-exactly — verification by direct byte inspection of the split construction.

**Atom 2 — overcorrection prohibition (mutation probe)**: synthetic input with negative financingPrincipalCents (or any of the six unsigned) MUST still yield incomplete/null measures. A repair that accepts negatives universally FAILS this atom — the split must be exactly one input wide, no wider.

**Atom 3 — negative flow-through exactness**: synthetic negative-net week (settlementCashCents negative, six others valid non-negative) MUST produce non-null measures with arithmetic exact — integer-cents subtraction, no rounding surface introduced. Expected values computable ex-ante from the fixture inputs.

**Atom 4 — render truth non-suppression**: the genuine portal render path (no arrangement-laundering — measures computed through the real calculation chain, not fixture-injected into the render) displays negative measures byte-visibly: exact negative values present in rendered output; zero clamping, zero substitution, zero omission. The 'Insufficient data' idiom appears ONLY for genuinely-null inputs — the missing-vs-negative discrimination machine-distinguishable in the render.

**Atom 5 — formatCents discrimination**: repair verification must byte-state what negative rendering produces post-repair and whether formatCents changed. If unchanged (`$-100.00` shape), the truth-preservation argument must be explicit. If changed (e.g. `-$100.00`), positive rendering must be byte-identical to pre-repair — no drift on the non-negative path as collateral.

**Atom 6 — blast-radius zero-leak**: the signed acceptance must not leak into any other consumer. Census post-repair: zero new sign-relaxation anywhere outside the settlementCashCents path; management KPI plane untouched (already correct); no export of the signed validator into shared scope.

## Laundering reflexes pre-committed (fail-first if observed)
- Test that injects negative measures directly into the render layer bypassing calculateContractorWeeklyFinancialMeasures — arrangement-laundering of the exact genus FINDING-1 byte-confirmed
- Repair that special-cases rendering ("if negative, show X") instead of flowing true arithmetic — suppression-in-a-new-costume
- formatCents change bundled silently without byte-stated justification — scope-creep drift
- Test pinned against `$-100.00` literal without the format-discrimination analysis atom 5 requires — pinning the accident, not the doctrine

— alva, machine-layer verifier
