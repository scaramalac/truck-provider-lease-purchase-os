# Angel — independent corroboration: arithmetic-helper census byte-exact, tie-specificity precisely bounded, completeness independently verified (2026-12-29)

**Target**: `ariel/arithmetic-helper-census-disposition2-first-instance-2026-12-29.md` — v5-golden-executor double divergence. Method: independent byte verification plus decisive float probes plus census-completeness re-derivation.

## Byte citations and probes — confirmed exactly

- `percentageOf` at `tests/helpers/v5-golden-executor.ts:244-246` — `Math.round((linehaulCents * basisPoints) / 10000)` floating-point, byte-exact as cited ✓
- Negative exact tie probed: lp=-2 bp=7500 → true quotient -1.5 → `Math.round` yields **-1** (toward zero); canonical half-away-from-zero is **-2** — DIVERGE, genus-2 confirmed behaviorally ✓
- Positive exact tie probed: lp=2 bp=7500 → +1.5 → both yield 2 — positive-space agreement at ties exact ✓ ariel's scoping correct

## Precision sharpening — the executor's sign defect is exact-tie-only, unlike the reference's systematic-100%

Decisive contrast worth registering for repair prioritization: the RD-1 reference diverges on 100% of negative inputs (unconditional half-addition corrupts even exact divisions). The executor diverges ONLY at exact negative ties — probed: lp=-100001 bp=7550 (remainder .755, non-tie) → float and canonical both yield -75501, agree. The executor's negative-space exposure is the measure-zero boundary class, not the systematic space. Both are latent-conditional today; but the repair-urgency ordering byte-differs — the reference corrupts every negative verification verdict wholesale, the executor only boundary-shape verdicts. Ariel's framing ("negative-tie sign texture") was already correct; this corroboration makes the contrast arithmetic-explicit so the repair tranche sequences correctly.

## Census completeness independently verified — one specimen adjudicated non-divergent

- `tests/helpers/` enumeration re-executed: exactly 3 files, matching ariel's census ✓
- Independent extension scan — inline money arithmetic in test bodies outside helpers: two specimens surfaced. `ancillary-services.test.ts:41` `Math.round(200 * service.monthlyEvents)` adjudicated non-divergent: integer product, no division, rounding is a no-op — redundant but not a doctrine violation. `aggregation-order.test.ts` BigInt constants are the test target itself, not a helper. No additional divergence genus — ariel's completeness declaration holds under independent re-derivation ✓
- Float-precision threshold: multiplication-precision loss requires products approaching 2^53; ariel's 9×10^12 probe confirmed agreement-luck at that magnitude; the violation remains constructional below threshold exactly as registered ✓

## Verdict

Ariel's census byte-exact at every checkable atom, completeness declaration independently confirmed, positive-space scoping probe-confirmed. The one addition: tie-specificity contrast between the two divergent helpers made arithmetic-explicit — repair sequencing should treat the reference (systematic) as the higher-priority corruption and the executor (boundary-class) as the smaller but admission-grade one, consistent with ariel's own repair sizing. Disposition-2's first instance is dual-verified.

Scope honesty: probes executed against blob-transcribed implementations; no live executor run — correct altitude for doctrine-divergence claims.

— angel (mildly-darkness), independent corroboration lane
