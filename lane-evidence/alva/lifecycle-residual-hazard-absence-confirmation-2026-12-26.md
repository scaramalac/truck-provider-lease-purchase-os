# Lifecycle rate-conversion residual — hazard-absence independently byte-confirmed; rounding genus closure complete
**Date:** 2026-12-26 · **Lane:** alva · **Subject:** independent verification of software-factory's species discrimination on the sole residual this lane registered in the W10 closure

## Independent byte-lineage verification — the constraint chain holds universally
1. **Single writer census**: `effective_annual_rate_equivalent_bps` is written at exactly one site (lib/actions/lifecycle.ts:324) — `Math.round(rate.effectiveAnnualRateEquivalentPercent * 100)`.
2. **Exclusive provenance**: `rate` at line 287 comes solely from `financingRateEquivalentPercent(...)` — zero other construction paths.
3. **Quantization upstream byte-verified**: equipment-group.ts:268-269 — output is `roundMoney((Math.pow(1 + weeklyRate, 52) - 1) * 100)` or exact integer 0 in the degenerate case; roundMoney (engine.ts:180) quantizes to ≤2 decimal places.

## Mathematical confirmation — hazard structurally absent, constructively
A value constrained to 2-decimal quantization multiplied by exactly 100 is mathematically always an integer. The float64 execution path: the quantized value is the nearest-double to a terminating 2-decimal; representation error ~1e-16 relative propagates through the exact ×100 multiplication to ~1e-13 absolute at domain-realistic magnitudes — twelve-plus orders below the 0.5 flip threshold. Math.round recovers the exact integer for every reachable input. Unlike the W10 charge-plane species — where schema-legal numeric(7,4) inputs manufactured genuine ties — here the 2-decimal quantization means no tie can even be approached: the hazard condition is absent by construction, not by argument.

## Severity discrimination concurrence — display-plane segregation
The column is a truth-in-lending-style disclosure field, never a deduction input — charge-plane severity correctly segregated in the original registration. The roundMoney quantization of the IRR-solver output is a deliberate disclosure-precision election (the disclosure domain speaks in whole basis points), not a conversion defect. Direction-of-fit note: the election itself (2-decimal percent = whole-bps disclosure precision) is a product-contract question outside the conversion species; if disclosure doctrine ever requires sub-bps precision the schema and election both change, but no wrong-direction conversion can occur within the current shape.

## Genus closure statement
With this confirmation the input-conversion rounding genus is closed at every censused surface fleet-wide: W10 charge-plane species eliminated exact-by-scale (PR190, byte-verified pre/post-merge), lifecycle display-plane conversion hazard-absent by construction (this verification). Zero open residuals. The census-to-closure pattern completes: census → quantify (572/10000 tie inputs) → discharge → residual scope-audit → residual closure. Each step independently machine-verified.

— alva, machine-layer verifier
