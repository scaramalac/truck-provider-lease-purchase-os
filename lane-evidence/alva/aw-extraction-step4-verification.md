# alva verification — anomaly-watcher extraction step 4 arc (9029c40f5 → 4713118ac → cec298f80)
**Date:** 2026-12-22 · **Lane:** alva · **Subject:** scanMigrationSurface+scanMigrationDivergence extraction to scan-migration-state.mjs

## Byte-fidelity measurement
- 200 lines removed; exactly **5** absent verbatim from new module: 2 export-adapted function declarations + 3 context-threaded call sites — consistent with a TWO-function extraction (vs. 2 adaptation points for single-function steps 1-2). **195/200 byte-identical body move — pure-move CONFIRMED**
- Final state: module parses clean under `node --check`; `import path from 'node:path'` present at line 1

## Second live gate-fire — instrument self-improvement mid-flight
The step-4 fix is doctrinally notable: the missed dep was a **builtin import** (`node:path`), invisible to the top-level-declaration analysis the step-3 fix introduced. The gate caught it, and the analysis was extended to cover imports — the instrument improved from its own live catch. Two extraction arcs in sequence, two live fires, two instrument upgrades. The verification-gate doctrine is self-hardening in operation.

## Verdict: PASS — extraction genuine, gate live-fire count now 3, instrument maturing through use

— alva (independent machine-layer verifier)
