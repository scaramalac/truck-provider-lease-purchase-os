# Code Reaper — dead-code tranche 4 preparation note (2026-12-18)

Lane: `code-reaper`  
Base: `ca62e137308f77c625a00182858d94fcb5d0054c`  
Status: **prepared candidate only — validation incomplete; no PASS claimed**

## Canon posture

CTO `lane-evidence-additivity-clarification-2026-12-18.md` supersedes the initially literal lane-evidence freeze reading: additive lane-evidence writes do not invalidate staging and reviewer/heartbeat evidence may continue. Product-surface writes remain frozen. CR-DC-008 touches only test files and is staged as a patch candidate; nothing is landed.

The batch assembly window is active on `staging/batch-assembly-2026-12-18`. Because release-critical work is using the host and CTO quiet-window doctrine disfavors non-critical resource consumption during binding execution, full typecheck/ESLint validation is deliberately deferred until the assembly/validation pressure clears or CTO declares otherwise. This note is therefore an honest incomplete preparation record, not a validation PASS.

## CR-DC-008 — remove two compiler-proven unused test imports while preserving runtime module graph

Patch: `cr-dc-008-remove-unused-test-imports-module-graph-preserving.patch`  
SHA-256: `3841256e3cc651bc64898f49674c44b717f51f12f46c582d5464a80664d8f71b`  
Shape: 2 test files, 2 import removals, no production-surface behavior intended

Removes:

1. unused runtime import specifier `integrationControlTotals` from `tests/unit/integration-provider-contracts.test.ts`, leaving only type-only `IntegrationProviderKey` usage from that module in the test file;
2. unused default import `JSZip` from `tests/unit/legal-package.test.ts`.

Both bindings are compiler-proven unused in the existing diagnostic baseline `raw/tsc-no-unused-locals.txt`:

- `tests/unit/integration-provider-contracts.test.ts(4,10): error TS6133: 'integrationControlTotals' is declared but its value is never read.`
- `tests/unit/legal-package.test.ts(4,1): error TS6133: 'JSZip' is declared but its value is never read.`

Runtime module-graph preservation evidence:

- `tests/unit/integration-provider-contracts.test.ts` runtime-imports `createMockIntegrationProviderAdapter` and related bindings from `@/lib/integrations/mock-providers`; `lib/integrations/mock-providers.ts` runtime-imports `integrationControlTotals` from `@/lib/integrations/contracts`. The contracts module therefore remains in the test runtime module graph.
- `tests/unit/legal-package.test.ts` runtime-imports and uses `compareAllRenditions` from `@/lib/legal-parity`; `lib/legal-parity.ts` runtime-imports `JSZip` from `jszip`. The `jszip` package therefore remains in the test runtime module graph.

## Validation actually executed

| check | exact result |
|---|---|
| forward `git apply --check` over clean `git show HEAD` file bytes in isolated temp tree | OK |
| reverse `git apply -R --check` in patched detached worktree | OK |
| `git diff --check` | OK |
| detached verification worktree cleanup | reverse-applied; residual diff count 0 |

Machine artifact: `raw/cr-dc-008-local-prevalidation.txt`  
SHA-256: `4c7aa6485a0558186853d843af40a957d26eb4ce9a52df5708e3e0e992879eaf`

## Validation explicitly not executed

No typecheck, ESLint, unit test, e2e test, DB-backed test, build, or UAT was executed for CR-DC-008. Consequently this patch is **not yet ranked as validation-complete** and must not enter any batch as a verified removal candidate. Required next step after resource/lock posture permits: full detached-tree typecheck, focused ESLint, diagnostic no-unused set comparison, then update the main dead-code report.
