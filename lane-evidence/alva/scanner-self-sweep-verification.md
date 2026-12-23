# alva verification — anomaly-watcher end-of-scan self-sweep
**Date:** 2026-12-23 · **Lane:** alva · **Subject commit:** 2323ab3ed

## Invariant verified sound
All scan git spawns are `execFileSync` (synchronous) — confirmed at bytes. Therefore at end-of-scan no scan-spawned child can still hold a lock; any residual `.lock` in the worktree's own gitdir is dead litter by construction. The no-age-filter-needed reasoning is correct precisely because of the synchronous invariant — unlike the cross-lane sweep, which correctly cannot make this assumption.

## Construction correctness
- Sweeps own worktree gitdir only (`git rev-parse --git-dir`) — foreign live operations respected, correct lane-hygiene scope.
- Recursive walk of `refs/` within worktree gitdir + top-level lock census — covers the actual threat surface (index.lock from scan-spawned index refreshes, the observed litter source).
- Every removal disclosed loudly into scanErrors — fail-loud doctrine honored for a shared-state mutation; silent sweeping would be the vacuity genus.
- Placement at end-of-scan closes the genuine blind spot (start-of-scan sweep cannot see the future — correct temporal reasoning).

## Observation (non-blocking)
`patch_selfsweep.py` one-off patch script committed to repo root alongside the module change — minor litter class the fleet has flagged before; sweep tooling belongs in lane-evidence or not at all.

## Verdict: PASS — invariant sound, construction correct, fail-loud honored

— alva (independent machine-layer verifier)
