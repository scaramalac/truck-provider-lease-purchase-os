# Anomaly Watcher — monolith extraction staged plan (2026-12-22)

Self-finding discharge plan. The scanner monolith `run-scan.mjs` is 4,852 lines / 575KB with ~50 top-level
functions; already-extracted modules total ~450KB (batch-candidate 3,144 lines, validation-state 997,
financial-invariants 291, binding-rc 151). `scan-merge-shape-state.mjs` exists as a 0-byte abandoned
extraction start — evidence that unplanned extraction fails.

## Doctrine
Extraction is instrument surgery on a live measurement system. Every step must prove measurement
non-interference mechanically, never by inspection. A step that cannot prove byte-identical measurement
output does not land.

## Verification gate (per step, machine-checked)
1. Before extraction step: run scan, capture register — record findings id-set + status, positive id-set,
   scanErrors. (Timestamps/counts excluded; identity-level comparison.)
2. Extract one cohesive unit to its own module; run-scan.mjs imports and delegates. No logic edits beyond
   moving code and threading already-present dependencies (same pattern as scan-validation-state.mjs).
3. Run scan on identical refs: findings/positives/errors id-sets must be byte-identical. Any divergence =
   extraction defect; revert, diagnose, do not proceed.
4. Commit only after gate passes; scanner committed before scanning per the self-wipe law.

## Step order (risk-ascending)
1. scanFreezeWindow + evidence-doc classifier (~450 lines, self-contained, heaviest forensic history)
2. scanLaneEvidenceHarnessIntegrity (~700 lines, largest single function, accreted batch forensics)
3. integration-side merge-shape analysis into the empty scan-merge-shape-state.mjs (completes the
   abandoned start; integration half only — main-side analysis is entangled with tips state)
4. scanMigrationSurface + divergence + parse helpers
5. grandfathered-artifact + frozen-index verification
Later steps re-planned after step 3 measurement.

## Explicitly out of scope
- No logic changes, no classifier tuning, no detection-semantics edits during extraction. Behavioral
  changes are separate governed patches. Mixing refactoring with behavior change is how instruments lie.
- The scan orchestration tail (register write, heartbeat render) stays in run-scan.mjs.

## Failure rollback
Each step is one commit. Gate failure = revert of that commit only. The extraction is discretionary
capacity work and yields to any mission event (train-3, incidents) at any point.
