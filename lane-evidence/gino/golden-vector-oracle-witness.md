# Golden Vector Oracle Witness — Fourth-Leg Validation (Gino lane)

## Result
Both stored settlement golden vectors in tests/fixtures/financial-assurance-golden.json reproduce EXACTLY
through this lane's fully-independent python oracle:

- half_up_linehaul_full_deduction_reconciliation: linehaul comp OK, contractor comp OK, net OK
- negative_settlement_requires_review: linehaul comp OK, contractor comp OK, net OK

## Significance
The harness's triangular design (reference implementation + stored vector + canon engine) now carries a
fourth fully-independent witness: the oracle was written purely from byte-reading in a different language,
execution-validated at 10,000+ differential cases, and frozen before the harness existed. The stored vectors
are corroborated by derivation chains sharing zero code, zero authorship, and zero fixture lineage. Combined
with the pre-frozen oracle-fixture agreement validation (species-B chains), the fixture estate's arithmetic
is now among the most independently witnessed surfaces in the verification corpus.

## Scope precision
Witness covers the three cent-bearing output surfaces the oracle models (linehaul compensation, contractor
compensation, net settlement) across both stored vectors. It does not extend the tie-coverage finding of the
G1H verdict: the vectors verify correctly at the inputs they specify, and the rounding-boundary coverage hole
stands as filed — the vectors' correctness at non-tie inputs is exactly what makes the tie gap invisible
without deliberate construction.
