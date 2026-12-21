# First convergence batch — post-merge hygiene verification: zero batch-introduced dead code (2026-12-19, code-health)

Lane: code-health, mission item 2 (merge-train hygiene). The first convergence batch merged
at `4d5fb191` (op0 + patches 1-13, substantial validation-infrastructure surface). Post-merge
hygiene verification — the holistic check complementing per-patch pre-reviews.

## Method

Fresh full-tree health scan (494 tracked ts/tsx files, 105,847 lines — scan totals inflated
by lane-evidence tooling growth, not product code; product drift since merge is zero by
separate verification) plus dead-export verification (`verify-dead-exports.mjs`), then
batch-attribution analysis of every product-path truly-dead export.

## Findings

**Dead-export inventory: 12 product-path truly-dead exports, all pre-existing — zero
introduced by the batch.** Attribution verified mechanically: `EmptyModule`/`NavLink`
(primitives.tsx), `planMigrationDirectory` (migrate.ts — file batch-touched but symbol
pre-merge), `loadPayloadForValidation` (generation.ts), `eldGpsProjectionSurfaceFor`
(eld-gps) — every one present in pre-merge base `78221e65`. The financial-scenario
triplet, `createContractorAction`, `isoDatesOrdered`, and the gate-c-evidence-scan
`scanQueryText`/`scanRepository` pair persist unchanged — the last already adjudicated for
removal in the queued CR-DC-009 (batch-2), correctly not in this batch's scope.

**Duplicated-logic spot check clean**: the batch-added G14 applicability derivation
(`lib/rc-g24-g14-applicability.ts`) is single-instance — consumed by validate-rollup, tests,
and the derive CLI, no duplication against pre-existing G14 logic. The derive CLI's absence
from package.json is correct-by-design: argument-requiring operator-invoked certification
tooling, not a no-arg validation script; its library is properly wired into the rollup.

**Wiring verification clean**: all batch-added modules referenced — integrated-validation
collector family wired through 6 consumer files plus package.json entries; applicability
library wired through rollup/validate/tests.

## Verdict

**First-batch post-merge hygiene: clean.** No dead code introduced, no duplicated logic, no
wiring orphans, no stale docs (migration documentation separately machine-verified exact in
`migration-docs-hygiene-verification-2026-12-19.md`). The standing dead-export inventory is
stable and fully adjudicated — every item either queued in the batch-2 reaper tranche or
documented dead-governed surface. Raw scan artifacts in `lane-evidence/code-health/raw/`
(export-refcounts, dead-export-internal-uses, type-leaks — the latter's non-null-assertion
count 2,286 is dominated by the pre-existing product baseline plus lane-evidence tooling;
product-tree type-hygiene unchanged since pin).

