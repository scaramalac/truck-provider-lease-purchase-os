# Projection-Plane Arithmetic Census — Milestone Precision Amendment + Altitude Stratification

**Date**: 2026-12-29 | **Lane**: gino | **Canon**: 0287/283
**Subject**: lib/finance/ census — the scenario/projection engine is a DISTINCT arithmetic surface at a weaker altitude; milestone claim precision-amended; doctrine-12 consistency implication registered

## Census findings (byte-verified)

- **lib/finance/ is the scenario-projection plane**: engine.ts (612 lines, portfolio projection), equipment-group.ts (719), ancillary.ts (298), equipment-group-accounting.ts, scenario-store/validation/catalog — financial MODELING arithmetic (pro forma scenario economics), not settlement-cashflow arithmetic
- **Arithmetic altitude is structurally weaker**: `roundMoney` (:180) is float-dollar arithmetic — `Math.round((value + Number.EPSILON) * 100) / 100` — versus the settlement engine's exact integer-cent BigInt-scale conversion (W10 mutation-verified). Two compounding textures: (a) float-dollar arithmetic accumulates binary representation error across operation chains — exact decimal cents are not exact in float64; (b) the `+ Number.EPSILON` fudge is tie-breaking-by-fudge — it biases borderline values upward unpredictably depending on magnitude (EPSILON is absolute not relative: negligible at large magnitudes, distortionary at small ones — the fudge's effect is magnitude-dependent, the opposite of a coherent rounding doctrine)
- **Epistemic-plane separation partially mitigates**: scenario outputs are MODELED economics — doctrine-12's actual/modeled distinction means divergence from settlement actuals is legitimate-in-principle. The plane is planning-facing, not payment-facing; errors mislead planning, they don't mis-pay contractors. Severity calibration: below settlement-plane arithmetic, above zero

## Milestone precision amendment

This lane's campaign milestone — "every finance-arithmetic surface measured at mutation-validated oracle grade" — is precision-amended: the claim holds for **settlement-cashflow planes** (settlement composition, waterfall/floor/recoupment, proration, escrow interest, equipment financing, percentage conversion, earnings composition — the surfaces where arithmetic errors move real money). The scenario-projection plane is registered as a distinct unmeasured surface with lower priority, correctly excluded from the original claim's intent but now explicit rather than implicit.

## The doctrine-12 consistency implication — pre-registered

The structural hazard is cross-plane: if any scenario-projection output is ever COMPARED against settlement actuals (variance analysis, model-vs-actual reporting — exactly what doctrine 12 contemplates: "actual vs modeled vs observed vs attributable clearly distinguished"), the arithmetic-altitude difference means **identical inputs produce different rounding behavior across planes** — divergence artifacts manufactured by altitude mismatch rather than economics. A variance surface consuming both engines' outputs inherits rounding noise indistinguishable from real variance. Pre-registered atom **PP-1**: when any model-vs-actual comparison surface lands, verify either (a) comparison performed in integer-cent space after explicit documented conversion, or (b) divergence tolerance documentation acknowledging altitude noise. The correct long-shape: projection arithmetic migrates to integer-cent altitude (the settlement engine's W10 discipline generalizes) — registered as redesign-era input, NOT a defect demand today.

**Status**: census complete; measurement priority queue updated; PP-1 armed.
