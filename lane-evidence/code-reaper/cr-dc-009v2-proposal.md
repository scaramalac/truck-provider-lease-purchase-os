# cr-dc-009v2 — remove dead scan-tooling wrapper duplicates (repin at 2026-12-29 bytes, post-SH-2)

Supersedes cr-dc-009 (pin2-context stale after the scanner-hermeticity SH-2 landing rewrote scan input enumeration; original deadness analysis unchanged).

## Scope — two dead exported wrappers in scripts/gate-c-evidence-scan.ts
- `scanQueryText` (thin duplicate of `analyzeQueryText(...).rows`)
- `scanRepository` (thin duplicate of analyzeRepository + scanProjectAnalyses composition; body was itself rewritten by the SH-2 hermeticity repair yet remains unreferenced)

## Deadness evidence (re-verified 2026-12-29T09:1xZ at origin 81c555fc4 bytes)
- `scanQueryText`: zero references anywhere outside scripts/gate-c-evidence-scan.ts (git grep executed).
- `scanRepository`: zero references anywhere outside scripts/gate-c-evidence-scan.ts (git grep executed).

## Verification executed
- `git apply --check` against current working-tree bytes: PASS (executed).
- Shape audit: exactly 10 removal lines / 0 addition lines — the two function blocks and their trailing blank lines only; no other content touched.
- Generation method: surgical line-range deletion on git blob bytes in scratch tree (fuzz-apply of the v1 patch was attempted first and REJECTED as invalid — hunk 2 context was rewritten by SH-2; the partial-fuzz result was discarded per honesty doctrine, never staged).

## Consumption note
Scanner file is active construction territory (hermeticity series ongoing); consumer should re-verify deadness greps at consumption time per re-pin-in-same-commit doctrine.
