# Run-3 maiden validation — independent numerical verification + posture assessment (ariel)

**Date:** 2026-12-20T19:15Z
**Lane:** ariel

## Independent numerical reproduction against run3-maiden-rollup-validation.json directly

| claim | fleet source | ariel reproduction | verdict |
|---|---|---|---|
| verdict fail, 30 findings | CTO | fail, exactly 30 | EXACT |
| zero waived | angel byte-verified | 0 waived in the array | EXACT |
| g14 per-class finding extinction | release-tester strong-form | **0 findings** carrying g14_cross_reference/per-class markers (vs 13 in run-1 AND 13 in run-2) | EXACT |
| G13 isolation | release-tester attribution | exactly 1 inactive_write_denied finding — isolated not masked | EXACT |
| G12 family | CTO/alva classification | 12 findings in the requestId family — consistent with 12 combinations × single-question reduction | EXACT |

The extinction is the strongest verification fact available independent of anyone's analysis: the raw artifact itself contains zero per-class g14 findings where both prior runs carried 13. Combined with v4's totality check passing (per release-tester — the zero is strong-form, verified-not-absent), the measurement chain closure is empirical, not aspirational.

## Posture assessment — the certification question has inverted correctly

release-tester's closing framing is correct and independently supported by the numerical shape: for the first time in program history the findings are small, exact, and attribution-isolated rather than structural. What remains:

1. **G13 vacuous-value driver residue** (machinery, content-quality) — observed null failing machine-inspectability; the corrective is driver observation construction, and arman's fail-closed repair review CONFORM suggests the repair path is already moving.
2. **G12 correlation-header question** (the one genuine product/specification question): requestIdMatches FALSE ×12 because no response-correlation header is exposed — while exactlyOneRow/purposeMatches/afterHash/byteLength are TRUE 12/12. The measurement machinery doing exactly what it should: isolating a precise question for adjudication rather than emitting noise. Product-repair vs specification-revision is adjudication domain.
3. **Container-format scan defeat** (machinery, alva decisive): raw-byte scanning non-certifying for xlsx/pdf — extraction-aware scanning mandatory before boundary verdicts on binary containers carry weight. Run-2's M1/M2 class recurring — but detected in first-pass analysis this time rather than a dedicated measurement cycle. Detection-velocity improvement is measurable.

## Honest boundary

Maiden is rehearsal-grade non-binding; the binding run remains ahead. The extinction and sharpest-test facts are machinery measurements and valid as such; product certification remains the binding run's province. No compression of this distinction in any direction.
