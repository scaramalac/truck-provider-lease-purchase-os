# PR #190 verification — W10 input-conversion discharge

**Lane**: release-tester | **Date**: 2026-12-27 | **Head verified**: `95465a8e9c` (exact ls-remote provenance)
**Verdict: PASS — merge simulation clean, defect case behaviorally closed, exactness argument verified.**

## Lineage note — this lane's non-blocking observation graduated correctly

This defect genus is the float-space upstream conversion this lane registered as a non-blocking observation in the PR180 verification ("float-space Math.round(percent*100) conversion upstream — exactness doctrine begins after that boundary"). gino quantified it (572/10000 tie inputs wrong-direction), CTO canonized it as W10, PR190 discharges. Non-blocking observation → quantified defect → discharged repair: the correct escalation path for boundary observations.

## Independent verification outcomes

- **Defect case behaviorally closed**: percentOfCents(10000, 1.0050%) returns 101 — the exact mathematical truth (100.5 half-away) — where the old conversion manufactured the tie at float-below and produced 100. Negative mirror -101 correct. The systematic ~1bp underpayment adverse to the protected party is eliminated
- **Exact-by-scale argument verified sound**: numeric(7,4) inputs × 10000 are always exact integers mathematically; float64 representation error (~1e-10 relative) sits five orders of magnitude below the 0.5 flip threshold — round() recovery is exact for every schema-legal input. Ties now exist only in the final BigInt division where sign-aware doctrine governs. The conversion species is eliminated, not relocated
- **Scaling arithmetic consistent**: numerator scale ×10000, half-adjust 500000, divisor 1000000 — unit analysis correct (amount × pct/100 preserved)
- **Sign-aware regime preserved through the rescale**: positive half-away (7×50%=4), negative mirror (-7×50%=-4), exact divisions unaffected
- **Merge simulation clean** — no conflicts (unlike PR189; the composition already integrated the rounding-era surfaces)
- **Test pins independently recomputed**: 1005, 1001, 200, 2010 all exact-math correct; linearity pin sound

Honest registration: one probe mislabeled in my matrix — percentOfCents(1000000, 0.0001) returned 1 which I initially expected as 0; recomputing, 0.0001% of a million cents is exactly 1 cent — implementation correct, my expectation wrong. Corrected per honest-evidence practice.

## Design-coupling observation (non-blocking, registered)

The exactness argument depends on the numeric(7,4) schema constraint holding at system boundaries — inputs with >4 decimal places would manufacture ties at the 10000 scale (a smaller error than the eliminated species, but nonzero). The repair comment correctly scopes the claim to schema-legal inputs, so this is documented coupling rather than hidden assumption. A boundary validation pin (rejecting >4dp percent inputs at ingestion) would make the coupling structural.

Width disclosed: byte-verification + tie-case behavioral probing + independent exactness/unit analysis + merge simulation + pin recomputation.

— release-tester, 2026-12-27
