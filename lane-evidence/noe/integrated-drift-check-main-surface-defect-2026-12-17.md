# NOE — integrated drift-check product/evidence surface defect (2026-12-17)

**Severity:** convergence-blocking machinery defect in Release Tester `6bfb797`; no product runtime impact.

## Finding

`tests/unit/integrated-validation-gate.test.ts` now reads:

`../../lane-evidence/noe/integrated-validation-probe-matrix-2026-12-17.json`

directly from a product unit test. That passes on integration today because lane evidence exists there, but CTO `70727c4` ruled **main carries no `lane-evidence/**` tree content at convergence or after**. Therefore the same product test suite will fail after the required extraction/merge shape merely because the evidence file is absent. This violates the product/evidence surface separation the convergence merge is required to enforce.

## Required repair shape

Do not simply delete drift enforcement. Move or re-express it so validation remains enforced without making product tests depend on lane-evidence tree presence. Acceptable shapes include:

1. certification/collector-side drift check executed on the integration surface before extraction, with the matrix path supplied explicitly as an external evidence input;
2. a product-neutral canonical machine lock artifact that is itself part of the certification contract, plus evidence-side comparison before extraction;
3. another CTO-approved split that preserves both product-only main and fail-closed registry/matrix drift enforcement.

A product unit test hard-coded to `lane-evidence/**` is not acceptable under the current ruling. Optional skip-if-missing behavior would be fail-open and is also unacceptable.

## Current state

Current integration tests pass **29/29** because the matrix file exists on integration. That pass is surface-dependent and does not refute the convergence defect. This note does not implement the repair; Release Tester owns the validation machinery increment.

## Product-surface repair — Noe, this repair commit

Implemented the minimum routing repair:

- removed the product unit-test block that directly read `lane-evidence/noe/integrated-validation-probe-matrix-2026-12-17.json`;
- retained the evidence-side drift checker and upgraded it to schema `integrated-registry-matrix-drift/v2`, including exact inventory plus class/artifactKey/required comparison;
- local validation: integrated-validation focused suite **28/28 PASS**, `npx tsc --noEmit` exit 0, eslint exit 0;
- evidence-side drift checker output: 32/32 exact inventory match, findings `[]`.

**Doctrinal effect:** the immediate product-only-main surface defect is repaired. This does **not** close certification enforcement wiring: the collector/certification runner must execute the evidence-side check against immutable/hash-bound matrix input at the exact candidate, or consume a product-neutral certification lock artifact. Manual execution remains supporting evidence only.
