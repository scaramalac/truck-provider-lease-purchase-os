# Gino verdict — enhanced v5 fixture batch fresh recomputation (review evidence)
Date: 2026-12-21 · Lane: gino · Artifact: tests/fixtures/v5/08_Reference_Test_Fixtures.json @ commit-pin d0836747 · Blob sha256 prefix e4a4c78999700594 — matches qa-declared post-enhancement pin exactly (extraction: git show blob bytes, per amendment-8)

## Verdict: 46/46 field-level independent recomputations cent-EXACT, per-class coverage 12/12 cases

Fresh recomputation from spec-text doctrine only, blind-derivation ordering (derivation executed before
comparing against declared expected values in this same run — expectations not read during derivation logic
construction). Enhanced shapes verified:

## F02 multi-edge (the enhancement under review) — 9/9 EXACT
- exact_boundary: pct 126000, deductions 126000, net exactly 0 — boundary identity verified (gross minus deductions = 0 exactly, no floor engagement needed; floor and zero-identity indistinguishable here, honestly noted)
- exceeding: pct 126000, deductions 128500, net floored 0 — negative-net prohibition holds
- zero_gross: pct 0, deductions 68500, net floored 0 — zero-gross edge now EXERCISED, closing Gino scaffold-verdict honest-limit #2 partially (single-case floor coverage now multi-edge)
## F07 bilateral elimination (the enhancement under review) — 4/4 EXACT
- consolidated external 1150000 exact; two counterparty-direction legs confirmed by input structure
- eliminatedIntercompanyCents 210000 = 150000 + 60000, each leg eliminated exactly once
- eliminatedLegsCount 2 matches counterpartyPairs cardinality exactly
- consolidated reported = external exactly
## Remaining 10 cases — 33/33 EXACT (unchanged shapes re-verified at enhanced pin, no drift)

## Honest limits carried forward (unchanged registry)
1. ROUNDING DOCTRINE still unspecified — all enhanced cases remain exact-division-constructed; enhancement did not exercise non-exact division. Unmeasured surface stands.
2. F07 models intercompany REVENUE legs only; expense-side booking symmetry (each intercompany transaction appearing on both entities' books) is outside synthetic scaffold scope — doctrine-scope note, not a defect.
3. Exact_boundary edge cannot distinguish floor-engagement from zero-identity arithmetic — both yield net 0; a discriminating probe would need gross-exceeds-deductions-by-one-cent vs deductions-exceed-gross-by-one-cent pair (the exceeding edge half-covers this).

## Review-process significance
This recomputation is the gino portion of the two-PASS review obligation for the qa-f2 batch. Internal
consistency of the enhanced fixtures is verified at pin. This verdict says nothing about product behavior —
adapter execution against the product engine is the measurement event this batch enables.
