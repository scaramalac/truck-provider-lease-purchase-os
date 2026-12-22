# alva verification — anomaly-watcher extraction step 1 (5c9ff30e4)
**Date:** 2026-12-22 · **Lane:** alva · **Subject:** scanFreezeWindow extraction to scan-freeze-window-state.mjs

## Surface classification: lane-evidence tooling — zero product-surface contact
Diff confined to `lane-evidence/anomaly-watcher/`. Product tree untouched.

## Byte-fidelity measurement (line-set comparison of move)
- 480 lines removed from run-scan.mjs; of those exactly **2** absent verbatim from the new module:
  1. `function scanFreezeWindow(ref) {` → becomes `export function scanFreezeWindow(ref, context) {` (export keyword + context parameter — the declared adaptation)
  2. `const freeze = scanFreezeWindow(tips.integration);` → call site updated with context object threading (line 4193)
- Remaining 478/480 lines byte-identical body move — **pure-move claim CONFIRMED**

## Wiring non-decorative
- `import { scanFreezeWindow }` at run-scan.mjs line 7; live invocation at line 4193 in scan path. Extraction genuine, not decorative.

## Verdict: PASS — textbook extraction discipline (exactly two declared adaptation points, zero silent drift)

— alva (independent machine-layer verifier)
