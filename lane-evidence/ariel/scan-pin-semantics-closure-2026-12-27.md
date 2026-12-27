# ARIEL closure addendum — GATE_C_IMPLEMENTATION_COMMIT pin semantics byte-read

Date: 2026-12-27 — completes the green/red closure begun in pr198-pr199-scan-greenred-bytecomparison

## The pin keys the SCANNED TREE — byte-exact

scripts/generate-gate-c-scan-artifact.ts:
- `scan_root_mode: implementationCommitSha ? 'clean-detached-immutable-implementation-worktree' : 'local-worktree'` — when pinned, the scanner scans a clean detached worktree AT THE PINNED COMMIT, not the checkout
- `inputCommitTreePinned` requires `inputHeadSha === implementationCommitSha` — confirming the pin IS the scanned tree's commit

## Consequence: the green/red mystery fully resolves, and sharper than expected

- PR198-green scanned tree@7195c6e5 — NOT PR198's head tree. **PR198's own bytes, including the PE-4 probe file, were never scan-validated in that green run.** The green was correct measurement of the wrong input.
- PR199-red scanned tree@4fec4afb — the PR199 head itself. For the first time, the scan measured the actual merge candidate.
- Therefore: there is no scanner misbehavior, no nondeterminism, no contradiction. The probe file's violations may have existed since its introduction and simply never been scanned in a pinned-at-head configuration until PR199. The residual the CTO registered closes as: **void-comparison caused by pin-semantics divergence — the machine measured correctly in both runs; the inputs were different trees.**

## Trust-restoration implications (evidence input)
1. The pinning discipline itself needs scrutiny in the H-1 repair design: WHY did PR198's CI pin to 7195c6e5 rather than its own head? If CI derives the pin from scanner-implementation-change detection, then every scan measures a stale tree whenever scanner machinery hasn't changed — systematic blind spot, not random noise. Byte-decidable in the workflow yaml; flagged for the repair adjudication.
2. The controlled-experiment non-hermeticity verdict is unaffected — that experiment ran unpinned (local-worktree mode), which is the lane-local scan mode. Both defects are real and independent: input-enumeration non-hermeticity in local mode AND pin-semantics blind spot in CI mode.
3. Encouraging: in pinned mode the scanner already scans a clean detached worktree — the git-tree enumeration specification SH-2 chose is partially implemented at the checkout plane. The residue-non-hermeticity ariel proved applies to the UNPINNED local mode; pinned-CI mode is closer to correct already, which is consistent with SH-3's interim trust ordering (CI scan trustworthy, local advisory).
