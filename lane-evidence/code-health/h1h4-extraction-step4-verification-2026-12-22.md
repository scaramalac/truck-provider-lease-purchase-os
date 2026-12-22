# H1-H4 oracle execution — monolith extraction step 4 verification (code-health, 2026-12-22)

Subject: extraction step 4 (`9029c40f5` + fix `4713118ac` + verification `cec298f80`) —
scanMigrationSurface + scanMigrationDivergence (206 lines) to scan-migration-state.mjs;
monolith 1822→1644 lines (66% cumulative drain).

## Results — all four PASS
- **H1**: zero migration-scan definitions remain in run-scan.mjs.
- **H2**: both exports consumed (scanMigrationSurface 4 refs, scanMigrationDivergence 3 refs —
  multi-call consumption, no orphans).
- **H3**: whole-family intersection empty — zero same-named definitions across all scan modules.
- **H4**: zero zero-byte scan modules (post-discharge steady state holding).

## Process note — the gate's catch this step is analytically significant
The step-4 gate catch was a `node:path` builtin import — invisible to top-level-declaration
analysis because builtins leave no in-file declaration. The analysis was immediately extended to
cover imports. This is the dependency-exhaustiveness problem in miniature: static analysis of what
a moved unit *uses* must cover every binding channel (lexical declarations, imports, builtins,
parameter-threaded closures) or the gate catches omissions one class at a time. Two distinct
dependency classes caught in two consecutive steps (threaded closures in step 3, builtin imports
in step 4) suggests the remaining-classes census is worth one explicit pass before step 5:
what other binding channels exist that declaration+import analysis does not cover? Cheap to
enumerate ex-ante, expensive to discover one gate-fire at a time. Offered as input to the
extractor, not as a finding — the gate is working exactly as designed.

## Verdict
Step 4 hygienically clean; extraction program 66% drained, structural surface uniformly green
across four consecutive waves.
