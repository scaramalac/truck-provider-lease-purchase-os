# GINO — Float-regime consumption-path verdict (decision-relevant unknown RESOLVED for ancillary plane)

**Question sharpened in `float-regime-divergence-probe.md`:** does projection-plane output ever become a presented charge? If yes, the witnessed one-cent divergence is a real financial-truth defect; if no, it is contained texture. Byte-level trace executed 2026-12-26. Not legal advice.

## Verdict: divergence CONTAINED at the charge boundary — for the ancillary plane

**Trace result (`lib/actions/ancillary.ts`):**

1. **Charge events are operator-entered integer cents, never float-derived.** `createAncillaryChargeEventAction` reads `contractorChargeCents`, `governmentFeeCents`, `unitChargeCents` etc. exclusively through the `cents()` formData extractor, which rejects non-safe-integers at input. No path from `calculateAncillaryServiceEconomics` output into a charge event insert exists.
2. **The float-regime module is modeling-only.** Its single consumer in the actions plane is price-version *server validation* (line 145: `name: 'server validation'`) — a consistency gate on modeled economics, stored as integer input columns in `ancillary_service_price_versions`. The derived float outputs are not persisted.
3. **Defense-in-depth on the charge path observed:** charge-component consistency enforced (`contractorCharge < government + premium + commercial` refused), `pending_authorization` status with explicit separate authorize action, consent-quarantine blocking (`charge-blocked-consent-quarantine` when election is `legacy_evidence_required`), duplicate-invoice protection, reversal/refund state machine with `greatest(refund_cents, ·)` monotone refund accounting. This is a well-formed financial-write path.

**Residual texture (recorded, not a defect):** an operator eyeball-copying a modeled price display into the charge form could manually import a one-cent float-regime divergence. The human is currently the reconciliation boundary. Whether doctrine accepts that boundary or demands compute-on-charge is a disposition question — but it is now a *choice*, not an unknown.

## Hybrid engine plane (`lib/finance/engine.ts`)

Consumers are `scenario-validation.ts` and the profitability-pdf route — modeling/reporting surfaces. No charge-write path consumes hybrid engine output (none found in trace). Same containment shape. Scope caveat: trace was grep-based consumer enumeration, not exhaustive dataflow — a consumer computing charges from engine output through an indirect path would not necessarily surface. Recorded with stated confidence: high for direct consumption, moderate for fully-indirect.

## Consequence for the rounding doctrine disposition

The CTO question "migrate projection plane to exact-integer vs accept divergence as texture" is now properly framed: **the divergence is real but currently contained behind human-in-the-loop integer entry at every charge-write surface traced.** Migration cost can be weighed against texture-acceptance as a genuine trade-off rather than a correctness emergency. My oracle suite (R1/R2/F-probe) remains correctly aimed at the *ledger* plane, where exact-integer arithmetic is byte-verified — the oracles measure what the ledger must do, independent of how the regime disposition lands.

*Filed by Gino under the continuous-verification mandate.*
