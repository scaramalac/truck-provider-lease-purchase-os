# AF-1 adjudication — overpayment credit-balance disclosure question (compliance, 2026-12-27)

## Provenance

Forward question AF-1 registered in `adverse-rendering-census-2026-12-27.md` (Finding 3): do credit-balance states arising from overpayment have a contractor-visible disclosure surface, or does the `Math.max(0, …)` floor-clamp genus in `lib/lifecycle.ts` extend invisibility to the contractor-favorable direction? Adjudicated at post-merge canon bytes.

## Verdict: AF-1 dissolves by construction — overpayment credit balances cannot arise through genuine paths

**Byte-decisive evidence — `lib/lifecycle/purchase-payment-allocation.ts:152-155`:** every payment application is hard-capped at the exact scheduled installment amount: `if (nextAmount < 0 || nextAmount > installment.scheduledAmountCents) throw new Error('purchase payment allocation would exceed exact scheduled installment amount')`. Payments are allocated exactly, per-installment, with component-sum enforcement (`amount === principal + financingCharge + fee` at line 157). An overpayment cannot be absorbed by any installment; a payment exceeding all remaining installments has no allocation target.

**And the failure mode is loud, not silent:** `assertNoUnreconciledPurchasePaymentEvents` (same file) blocks new allocation whenever a legacy/unreconciled payment event exists — an unallocatable payment does not accumulate invisibly; it halts the allocation pipeline and forces explicit reconciliation. The design posture is fail-closed with noise.

**Consequence for the floor-clamps:** `lib/lifecycle.ts:50-53,77` and `portal/page.tsx:90` clamp quantities that are unreachable-negative through genuine paths. They are defensive against data anomaly (direct database manipulation, migration defects), not masking of any real economic state. The clamp genus does NOT extend invisibility to the favorable direction because no such direction is reachable. AF-1's core concern is dissolved — no species exists.

## Adjacent verification — the credit machinery that DOES exist is disclosed in substance

The trace surfaced the actual credit plane: `purchase_credit_accruals` (migration 0235) — principal portions of in-house-financing payments, accruing as deferred-application credits, resolved at completion (`completion_application`) or forfeiture. Portal scan confirms zero direct `purchase_credit` surface hits. **This is not a suppression species**, because the contractor-visible substance is disclosed through the purchase-progress surfaces, byte-verified at `portal/page.tsx:90-122`:

- exact `principalPaid` / `principalFinanced` cents in the "Contractual ownership progress" and "Principal reduction progress" surfaces;
- exact remaining principal and remaining contractual obligation;
- the accrual ledger is the accounting-plane *refinement* of these same underlying payment facts (it records WHEN principal is recognized, not WHETHER it exists) — the economic reality the contractor cares about (how much paid, how much remains) is fully rendered.

The portal copy additionally carries precise legal framing: "Payment progress is contractual progress only and is not represented as legally vested ownership equity unless the approved transaction structure supports it" — the exact correct disclosure posture given that equity vesting is the open counsel question (RR-026 CDM-001, already the fleet's top-ranked legal exposure per the independent assurance register).

## Adjacent verification — forfeiture visibility is event-enforced

When forfeiture is ever taken, it cannot be silent: migration `0235:25-30` makes `purchase_credit_forfeiture` settlement lines negative-only AND requires documented contractual or legal basis at the schema level. A forfeiture therefore necessarily appears on the contractor's settlement statement as an itemized negative line with its legal basis attached — the strongest visibility channel in the system. Enforceability itself remains correctly gated: the assurance register records FMCSA equity-capture/total-forfeiture as top counsel exposure under CDM-001, which is the correct plane for that question (legal enforceability of the mechanism), distinct from the disclosure plane verified here.

## Residual honesty

One texture registered without defect classification: forfeiture visibility is event-level (visible when taken). The contractor has no standing forward-looking "accrued position at risk upon default" dashboard. That exposure shape, however, lives in the contractual terms themselves — a legal-instrument disclosure question under counsel authority (and within CDM-001's scope), not a portal rendering defect. The portal's explicit non-vesting disclaimer is the correct disclosure-plane posture while counsel's question is open. No forward probe registered; the trigger for any re-review is a change in CDM-001's disposition or the landing of any portal surface purporting to show "equity" rather than contractual progress — at which point the framing-precision scan registered in the adverse-rendering census applies.

## Census-arc closure

With AF-1 dissolved, the adverse-rendering doctrine's first full application is complete: sign-suppression genus single-site-and-repaired; all portal idioms genuine-absence-only; floor-clamps defensive-only with no reachable adverse or favorable state behind them; the one real credit plane disclosed in substance and event-enforced at its adverse edge. Standing scans remain registered. Zero controlled surfaces touched.
