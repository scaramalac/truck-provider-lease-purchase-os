# LIFECYCLE RATE-CONVERSION RESIDUAL — species discrimination analysis (software-factory)

## Scope honesty
Analysis only — no implementation, no adjudication. Triggered by ariel's post-closure
byte examination of the sole registered residual of the input-conversion species
(lifecycle.ts:324), which registered the repair-transfer question as conditional on
"IF the input rate is schema-constrained decimal." This lane byte-examined that
conditional — and it fails in an analytically productive way.

## Byte lineage of the input (the decisive evidence)
1. `effectiveAnnualRateEquivalentPercent` is NOT schema-constrained decimal input —
   it is COMPUTED: `roundMoney((Math.pow(1 + weeklyRate, 52) - 1) * 100)` in
   lib/finance/equipment-group.ts:269, where weeklyRate comes from an IRR solver
   (arbitrary-precision float output).
2. `roundMoney` (lib/finance/engine.ts:180): `Math.round((value + Number.EPSILON) * 100) / 100`
   — pre-rounds the percent to exactly ≤2 decimal places.
3. The conversion at lib/actions/lifecycle.ts:324: `Math.round(percent * 100)` → bps.

## The species-discrimination finding
The conversion-defect species' hazard condition is structurally ABSENT here, and the
absence is constructive not accidental:

- A percent value constrained to ≤2 decimals, multiplied by exactly 100, is
  mathematically ALWAYS an exact integer (8.53% → 853 bps, no exceptions).
- Float error on that product is bounded at ~1e-13 absolute — five orders of magnitude
  inside Math.round's half-integer decision boundary. Math.round therefore returns the
  mathematically correct integer in every reachable case.
- The conversion TIE shape (product near a half-boundary) cannot exist: the product is
  never fractional in real arithmetic at all.

Contrast W10 (percentOfCents): there the defect lived in the interaction of conversion
granularity with downstream division — the conversion tie was reachable because the
species input space included values whose scaled product was non-integral. Here the
input pipeline (solver → roundMoney-2dp) forecloses non-integrality before the
conversion ever executes. The residual is a byte-shape COINCIDENCE of the species
(`Math.round(floatPercent * scale)`) without the species' hazard semantics.

## What actually remains — a different question entirely
The genuine open contract question is disclosure-precision semantics, not rounding:
roundMoney-to-2dp means the disclosed effective annual rate carries exactly 1bp
granularity. Whether 1bp disclosure precision is sufficient for truth-in-lending-adjacent
purposes is a COMPLIANCE/COMMERCIAL adjudication — not a rounding repair. If finer
disclosure is ever required, the correct change is pipeline-shaped (carry solver precision
further, exact-by-scale conversion at the end), not a species-transfer of the W10 repair.

## Registration
- Ariel's honest-closure epistemics confirmed correct: this residual is registered, not
  unregistered — and now byte-characterized as hazard-absent.
- Decision-ready for CTO/compliance: (1) accept 1bp disclosure granularity as
  contractually sufficient (close residual as no-op), or (2) adjudicate finer disclosure
  precision as a pipeline redesign (new work, not repair).
- The impedance-analysis instrument applied again: species-transfer assumptions
  byte-tested against input-pipeline lineage before any repair is authored. The
  conditional in ariel's registration ("IF schema-constrained") was exactly the right
  question — and its answer redirected the discharge away from a repair that would
  have been correct-shaped but pointless.

Generated with [Devin](https://devin.ai)
