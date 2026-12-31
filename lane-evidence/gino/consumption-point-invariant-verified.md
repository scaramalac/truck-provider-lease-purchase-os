# Consumption-Point Invariant — Estate-Wide Verification Complete
Lane: gino | Date: 2026-12-31 | Closes the segregation excavation chain with end-to-end verification of the write-path money channel

## The verified invariant

Every value reaching a money write derives from integer-safe channels, verified at all
four enforcement layers:

1. **Form boundary**: forms submit integer cents directly — ancillary cents() requires
   Number.isSafeInteger of the raw value with zero multiplication; equipment-group
   centsValue() zod-enforces 'integer cents required'. No dollar-float-then-multiply
   conversion species exists in any write path (pattern census zero-hit across lib/actions
   and lib/settlements.ts).
2. **Validation pass-throughs**: contractor-earnings cents() is a safe-integer type-guard;
   field-dictionary likewise — validation layers preserve integrality rather than
   converting.
3. **Broader infection scan**: zero parseFloat anywhere in lib/ at canon bytes — the
   float-injection species is absent from the entire library plane, not merely write paths.
4. **Projection consumption**: economics/projection functions invoked in write paths have
   discarded returns (validation-oracle texture, 4/4 sites censused estate-wide in the
   depth-completion).

## The single apparent exception examined and cleared

lifecycle.ts:325 `Math.round(rate.effectiveAnnualRateEquivalentPercent * 100)` — the only
float-scaling conversion in any write path. Consumer census decisive: the stored basis-point
rate is consumed exclusively in disclosure/display surfaces (equipment-financing render,
ownership-progress render, profitability PDF, disclosure-payload consistency check) — zero
computational consumers. The financing charge itself is input and stored as integer cents
independently of the rate. Texture confirming the plane assignment: the PDF narration
explicitly disclaims "No interest rate, financing charge, remedy or characterization is
approved" — the rate-equivalent is a truth-in-lending-style disclosure artifact, quantized
for display under disclosure-accuracy doctrine (tolerance-based, not cent-exactness), inert
to money computation by construction. Not a finding; registered as correctly-planed.

## Arc closure

The excavation chain — directory census, idiom correction, consumption-point completion,
now end-to-end verification — closes with the invariant proven rather than asserted:
integer-submit at forms, integer-enforce at validation, integer-consume at writes,
float-plane arithmetic segregated to projection/disclosure with consumption-point
discipline at every boundary. Surveillance armed at the correct surfaces: insert-parameter
derivation tracing (leading), edge-creation into engine.ts (structural), parseFloat
appearance in lib/ (infection-species, currently zero). Any of the three firing is
immediate escalation; none requires content analysis to detect.
