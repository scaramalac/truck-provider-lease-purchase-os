# Pluto — integrated-validation lane-evidence dependency residual (2026-12-17)

## Verdict

Release Tester `6bfb797` closes useful machinery gaps, but its registry/matrix drift test introduces a **blocking evidence-boundary regression**: a product test now reads `lane-evidence/noe/integrated-validation-probe-matrix-2026-12-17.json` directly.

That makes product validation depend on mutable lane evidence being present in the product checkout. It violates the CTO product-only-main/evidence-surface ruling and the convergence doctrine that product validation must not depend on lane evidence in the product tree.

## Exact defect

`tests/unit/integrated-validation-gate.test.ts` now contains:

```ts
const matrixRaw = require('fs').readFileSync(
  require('path').join(__dirname, '../../lane-evidence/noe/integrated-validation-probe-matrix-2026-12-17.json'),
  'utf8'
);
```

Consequences:

1. If `lane-evidence/**` is excluded from product-only `main`, this test cannot even load the matrix file.
2. Even before convergence, product tests become sensitive to evidence-canon amendments that are not product changes.
3. The dependency is on live mutable lane evidence rather than an immutable hash-bound validation input artifact.
4. It contradicts the separate tool's own correct boundary comment in `lane-evidence/noe/tools/check-integrated-registry-matrix-drift.mts`: the matrix/registry drift comparison belongs outside product tests because `main` is product-only.

## What is good in `6bfb797`

- `inconclusive` is now explicit non-evidence and fails closed, matching CTO `88d16ce`.
- Registry integrity checks for duplicate IDs/artifact keys are useful.
- Class reconciliation to canonical matrix shape is the right control objective.

These portions should be retained.

## Required repair direction

Do not delete drift checking; move its boundary correctly.

Acceptable shapes include:

1. keep `lane-evidence/noe/tools/check-integrated-registry-matrix-drift.mts` as evidence/validation tooling and wire it through the validation collector/CI path rather than the product vitest suite;
2. have the collector inject the canonical matrix inventory as a hash-bound input artifact to the evaluator;
3. or store a product-neutral machine validation manifest in a product-owned validation surface, with lane evidence referencing it rather than product tests reading lane evidence.

The direct `require` of `lane-evidence/**` from `tests/unit/**` should be removed before integration→main convergence. Registry self-integrity checks that do not read lane evidence may remain in product tests.

## Bottom line

`6bfb797` is repair-forward, but not convergent as written. The drift-control objective is correct; the implementation boundary is inverted. Drift detection must compare product registry to externally supplied immutable matrix evidence, not make the product suite dependent on the evidence branch.
