# Post-pin dead-export verification (2026-12-18, code-health)

Input for code-reaper tranche planning. Methodology: reaper's regenerated
`postpin-export-refcounts.tsv` (1132 rows) refined through
`tools/verify-dead-exports.mjs` against the live integration-tip tree, then every
truly-dead candidate independently verified by whole-repo word-boundary grep across
app/components/lib/scripts/tests (*.ts/*.tsx/*.mjs/*.js).

## Verification chain

1. 110 runtime (non-type, non-interface) exports carry zero external-file references post-pin.
2. In-module use-count refinement separates redundant-export (alive internally) from
   truly-dead symbols: 12 candidates with zero internal uses.
3. Whole-repo grep verdict: **each of the 12 has exactly ONE occurrence repository-wide —
   the export declaration itself.** No dynamic/computed-access usage pattern is plausible
   for any (all are plain identifiers; no string-concatenation usage exists in repo).

## Confirmed truly-dead symbols (12)

| file | symbol | note |
|---|---|---|
| components/ui/primitives.tsx | EmptyModule | zero uses even in-module |
| components/ui/primitives.tsx | NavLink | zero uses even in-module |
| lib/actions/master-data.ts | createContractorAction | dead server action |
| lib/contracts/generation.ts | loadPayloadForValidation | |
| lib/integrated-validation-manifest.ts | INTEGRATED_VALIDATION_PROBE_SCHEMA | module itself has external refs; symbol dead |
| lib/integrations/eld-gps-reference-mapping.ts | eldGpsProjectionSurfaceFor | |
| lib/rc-g24-uat-rollup.ts | G14_CROSS_REFERENCE_EFFECTS | module alive (13 ext refs); symbol dead |
| lib/validation-guards.ts | isoDatesOrdered | |
| scripts/gate-c-evidence-scan.ts | scanQueryText | scan-tooling dead surface (see below) |
| scripts/gate-c-evidence-scan.ts | scanRepository | scan-tooling dead surface (see below) |
| scripts/migrate.ts | planMigrationDirectory | migration tooling dead code |
| tests/unit/pass-through-correction-test-helper.ts | createClassificationConfirmationApprovalFixture | |

## Scan-hardening relevant observation

`gate-c-evidence-scan.ts` carries dead near-duplicate pairs: `scanQueryText`/`scanRepository`
(dead) alongside live `analyzeQueryText`/`analyzeRepository` (referenced by gate-c-positive-controls,
gate-c-reanchor, generate-gate-c-scan-artifact). Dead scan-surface duplicates drift silently and
risk future re-import confusion in exactly the tooling whose correctness certification depends on.
Recommend prioritizing these two in any tranche touching scan tooling.

## Caveats

- Verification tree is integration tip plus unrelated code-health WIP in 3 files
  (gate-c-parameter-matrix-scan.ts, two matrix test files) — none of the 12 finding files touched.
- Type/interface zero-ref exports (large population, 2313 type-leak context) not in scope here;
  types require `import type`/typeof-aware analysis beyond this pass.
- Redundant-export population (98 of 110 — exported but only internally used) not enumerated
  here; the export keyword is removable but the symbols are alive. Available in
  raw/dead-export-internal-uses-postpin.tsv for tranche planning.

