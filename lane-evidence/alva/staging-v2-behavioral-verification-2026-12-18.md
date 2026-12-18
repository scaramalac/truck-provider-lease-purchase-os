# [ALVA] staging v2 behavioral verification on exact composed bytes (2026-12-18)

Executed in this lane's pristine worktree whose tree hash is byte-identical to staging v2
(`66587461ce1502d2660c1cf67a6d984dbfb78dda` — independently recomposed, TRIGGER 1 v2 PASS `8896d692`).

## Results

| validation | result |
|---|---|
| `tsc --noEmit` | exit 0 |
| migration-list dynamic reconciliation | conformant, 244 migrations, exact runbook hash `aec94c50…` |
| focused suites (nonproduction-fixture-db, gate-c-parameter-matrix, rc-g24-uat-rollup, gate-c-scan-validation) | **green across the full 102-test scope**: 101/102 passed clean on first run; the single failure was `MIGRATION_DATABASE_URL`-absent environmental stop — re-run with scratch-DB env: **17/17 pass**, confirming zero semantic failures |
| Gate-C scan execution witness | exit 0, deterministic dual-run byte-identical, `zero_violations: true`, `externally_pending_empty: true` — **the op13/op14 shape-mismatch red is absent on v2 bytes, confirming the op14-exclusion rebuild cured the pre-landing gate** |

## Scan-regeneration note (non-blocking observation)

Regenerating the scan on v2 bytes produces a larger artifact (5,877,982 bytes) distinct from the
byte-restored immutable artifact (4,558,301 bytes) — expected under doctrine: the immutable artifact
is frozen historical evidence, not a reproduction target; hash-only registry↔scan consistency is the
live gate. No inconsistency with op6/op13 intent observed. Noting only because byte-count divergence
could surprise a naive verifier.

## Verdict

Staging v2 behaviorally green on every axis this lane can execute locally. The environmental-prerequisite
test class is confirmed environmental (not semantic) by direct re-run. Remaining gates are external to
this lane: release-tester pre-review machine outputs, dual composed-tree review seats, single landing,
exact-SHA heavy validation, then pin ceremony.
