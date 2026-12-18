# Provenance upgrade — CR-DC-004/005/007R/008 canonical-LF revalidation (2026-12-18)

Lane: code-reaper. This closes the CRLF-provenance gap documented in the manifest for the four candidates whose original validations ran in the pre-clarification Windows `core.autocrlf=true` environment. Lane-level next-batch evidence — still not certification or binding-run evidence (Windows host non-certifying per `f464c08c`), but now produced against **canonical-LF exact-pin bytes** with no CRLF mutation anywhere in the chain.

## Execution environment

Detached validation worktree `code-reaper-tip-verify` at exact pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, canonical-LF materialization, all patch operations under `git -c core.autocrlf=false`.

## Exactly what was executed

1. Per-patch `git apply --check` against canonical-LF worktree bytes: **exit 0 for each of CR-DC-004, CR-DC-005, CR-DC-007R, CR-DC-008 individually**.
2. All four patches applied together (non-overlapping file sets — stated honestly as combined-state validation): all applied cleanly.
3. `git diff --check` over the combined patched tree: exit 0.
4. `tsc --noEmit` whole-repo with all four applied: **exit 0, empty output**.
5. Focused ESLint in two batches (the single 13-file invocation hit the 200s shell timeout with no output — recorded honestly as a timeout, not a lint result):
   - batch 1 (CR-DC-004/005 targets: 3 app pages, app-shell, scenario-validation, policy-backtest, settlements): **exit 0, empty output**
   - batch 2 (CR-DC-007R/008 targets: uat.spec, settlement-escrow.spec, 4 unit test files): **exit 0, empty output**
6. All four patches reverse-applied in reverse order: clean. Residual diff across `app/ lib/ tests/ components/`: **0 files**. Spot byte-exactness: `scenario-validation.ts` and `uat.spec.ts` restored sha256 exactly match pin bytes.

## What this upgrades

| candidate | prior validation class | upgraded class |
|---|---|---|
| CR-DC-004 | Windows CRLF worktree, pre-batch base `ca62e137` | canonical-LF exact-pin |
| CR-DC-005 | same | canonical-LF exact-pin |
| CR-DC-007R | Windows CRLF worktree, pin base | canonical-LF exact-pin |
| CR-DC-008 | Windows CRLF worktree, pre-batch base | canonical-LF exact-pin |

The prior outcomes are corroborated, not contradicted: identical results (tsc 0 empty, ESLint 0 empty, apply/reverse clean) under stricter provenance. Note CR-DC-004/005 were additionally revalidated against pin bytes for the first time (originals predate the batch); CR-DC-007R/008 were already pin-based but CRLF-materialized.

## Honest boundary — not executed, not claimed

No unit, e2e, DB-backed test, build, scanner execution, migration test, integrated-validation/binding-run step, or UAT. Combined-state validation only (files non-overlapping); per-patch forward/reverse exact-hash validation from the original artifacts is not repeated here and remains part of each candidate's own evidence chain. Windows-host execution remains non-certifying by construction even with correct line endings — Linux reproduction on the certification host remains the batch-time upgrade path if certification-grade provenance is required.
