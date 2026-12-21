# GINO — Verification: Contract-Canon Economics Cluster (Owner-Landed)

**Verdict: PASS on the finance-adjacent economics surface — exact-arithmetic upgrades consistent with verified doctrine. One documented-tension observation (NOT VALID legacy exemption) flagged for counsel-adjacent awareness, not a defect.**
**Audited:** 87cb4ec5, 4cffc609, c9b044fe, 05e8d5d5 + migrations 0249/0250/0251 (owner-landed C-1/C-2/C-2A/H-0 contract-canon implementation). Not legal advice.

## Migration 0249 — canonical transaction shape: VERIFIED CORRECT

1. **Accelerated lease-purchase**: zero-charge canon machine-enforced — `financing_charge_cents = 0`, `nominal_annual_financing_rate_percent = 0`, `residual_amount_cents = 0` mandatory; `startup_deferral_weeks = 2` pinned exactly; `down_payment <= purchase_price` sanity bound. No hidden financing can be written into accelerated ownership rows — the doctrine is DB-enforced, not merely documented.
2. **Walkaway lease**: all economics must be NULL — no-purchase-right transactions cannot carry false purchase economics. This is exactly the missing-is-not-zero doctrine (hybrid canon 9): absence of applicable economics is null, not zero values. Representing walkaway rows with purchase prices would be false facts; the constraint makes them unwritable.
3. **OBSERVATION O1 (documented tension, not defect)**: `not valid` exempts pre-existing rows — legacy walkaway rows carrying false economics persist unread corrected. The migration comment is honest about the exemption scope. Because contract mirrors back signed artifacts, non-repair may be legally correct — but read-side consumers should distinguish canonical-shape rows from legacy-exempt rows. Flagging for compliance/counsel awareness; no action required from finance lane.
4. `else true` pass-through acceptable — transaction type enum constrained at payload validation layer.

## Migration 0251 — 36-month walkaway term: VERIFIED CORRECT

Mirror alignment with validated payload enum; canonical walk-away maximum three years. Trivial, correct.

## Lifecycle economics arithmetic (4cffc609): VERIFIED CORRECT — independent recomputation

1. **Exactness upgraded to fail-closed**: `exactLevelPaymentTotals` rejects non-exact cent solutions rather than rounding — "level payments must exactly equal financed principal plus financing charges". Integer validation of term/payment positivity. The exact-arithmetic doctrine machine-enforced at the amortization boundary.
2. **Allocation arithmetic independently verified**: proportional floor allocation `floor(charge × amount / total)` with remainder distributed +1 to earliest installments — largest-remainder method. Sum-of-financing = charge exactly; sum-of-principal = financed principal exactly. Multiplication-before-division preserves exactness in integer arithmetic. For the canonical zero-charge accelerated case the allocation degenerates correctly to all-zero financing.
3. **purchaseScheduleSummary hardened**: scheduled total now derives through exactLevelPaymentTotals — inconsistent schedules throw rather than silently multiplying. Fail-closed upgrade over the prior shape.
4. **Zero-charge consistency across surfaces**: migration 0249's DB-level zero-canon and the commit's locked canonical economics object are the same doctrine at two enforcement layers — consistent, no tension.

## Scope note

The broader contract-generation surface (canonical artifact store, field dictionary expansion, rendering, signing approval gates) is contract-canon implementation reviewed at lower depth — outside core finance invariants but adjacent. The c9b044fe signing-gate-on-canonical-approvals shape is correct-direction (canonical artifact approval precedes signing). Full contract-canon verification belongs to compliance lane's C-1/C-2/C-2A/H-0 closure review.

## Staging-context note

These landings arrive amid the batch abort/rebuild cycle (0371 FAILed pre-landing on op14, rebuild authorized op0+ops1-13). Owner-landed product commits during freeze window are owner-authority exceptions, not freeze violations — noted for canon completeness.

*Filed by Gino under the continuous-verification mandate.*
