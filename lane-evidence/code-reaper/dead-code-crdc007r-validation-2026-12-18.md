# CODE REAPER — CR-DC-007R detached validation report (2026-12-18)

Lane: code-reaper. Next-batch dead-code candidate validation only. This is **not** landing authorization, not part of the landed first convergence batch, and not binding-run/certification evidence.

## Exact inputs

- candidate patch: `cr-dc-007r-remove-unused-test-imports-and-uat-helper-postbatch.patch`
- patch sha256: `3ddc0df461f6034bcc95bf48760b06c305b320484f9fcda423a557c45120dcfc`
- validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` — exact post-batch landed merge commit
- detached worktree final HEAD after reverse-cleaning: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- package/config exactness compared with the pre-batch dependency-installation base `ca62e137`: `package.json`, `package-lock.json`, `tsconfig.json`, and `eslint.config.mjs` blob IDs are unchanged at `4d5fb191`
- tool versions observed in the verification worktree: TypeScript `5.9.3`, ESLint `9.39.5`, Node `v24.15.0`

## Removals validated

Exactly four compiler-proven dead bindings:

1. type-only `Browser` import specifier in `tests/e2e/settlement-escrow.spec.ts`;
2. module-local unused `signInOwner` helper in `tests/e2e/uat.spec.ts`;
3. unused `systemDb` import specifier in `tests/unit/recipient-resolution-cutover.test.ts`;
4. unused `systemDb` import specifier in `tests/unit/rob-permission-resolvers-rls.test.ts`.

No production-surface file is touched. The `@playwright/test` import retains runtime specifiers, and both `@/lib/db` imports retain used runtime `withDbContext` specifiers, so no tested module edge is removed.

## Validation executed

Executed in detached worktree `C:/Users/scara/lane-work/code-reaper-tip-verify` at exact base `4d5fb191`:

| check | exact result |
|---|---|
| forward `git apply --check` | OK |
| forward `git apply` | OK |
| `git diff --check` | exit 0 |
| `node node_modules/typescript/bin/tsc --noEmit --pretty false` | exit 0; empty output |
| focused ESLint command over exactly the four patched files | exit 0; empty output |
| pre-patch diagnostic `node node_modules/typescript/bin/tsc --noEmit --noUnusedLocals --pretty false` | exit 2; 32 diagnostic lines |
| post-patch diagnostic same command | exit 2; 28 diagnostic lines |
| diagnostic-set comparison | exactly the four targeted diagnostics removed; 0 non-target removed; 0 added |
| final reverse `git apply -R --check` | OK |
| final reverse `git apply -R` | OK |
| residual verification-worktree diff after reverse | 0 files |

The focused ESLint command was:

```sh
node node_modules/eslint/bin/eslint.js \
  tests/e2e/settlement-escrow.spec.ts \
  tests/e2e/uat.spec.ts \
  tests/unit/recipient-resolution-cutover.test.ts \
  tests/unit/rob-permission-resolvers-rls.test.ts
```

The exact removed diagnostics were:

```text
tests/e2e/settlement-escrow.spec.ts(1,29): error TS6133: 'Browser' is declared but its value is never read.
tests/e2e/uat.spec.ts(30,16): error TS6133: 'signInOwner' is declared but its value is never read.
tests/unit/recipient-resolution-cutover.test.ts(7,10): error TS6133: 'systemDb' is declared but its value is never read.
tests/unit/rob-permission-resolvers-rls.test.ts(4,10): error TS6133: 'systemDb' is declared but its value is never read.
```

No diagnostic lines were added.

## Machine artifacts

| artifact | sha256 |
|---|---|
| `raw/cr-dc-007r-validation.txt` | `0d270129e6e27df1528ecbbf10b4189e5883e11e4d273a0d68b2dc2d77d2612b` |
| `raw/cr-dc-007r-no-unused-set-comparison.txt` | `29a0146197697cecf22f062b5364f992492e6d5b16070adeeb843e32b0ea448d` |
| `raw/cr-dc-007r-validation/tsc-normal-after.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-007r-validation/eslint-focused-after.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-007r-validation/tsc-no-unused-baseline-postbatch.txt` | `d6b241c37ed6a0af539fdaebf651c6510f8fccdf245ee88dae02c8cdbd47f665` |
| `raw/cr-dc-007r-validation/tsc-no-unused-after.txt` | `8cff7e84fb7f201031125db272c5950ffa7333adbe9e97f960a7d0c2b282ca0a` |

## Provenance limitation and honest scope

Execution host was Windows Git Bash (`MINGW64_NT-10.0-26300`) with `core.autocrlf=true`; `git ls-files --eol` showed index-LF/worktree-CRLF for the four target files. Therefore, under CTO CRLF ruling `c454b0b1`, this report is **not offered as pin/binding certification evidence**. It is lane-level next-batch candidate evidence showing compiler/typechecker/lint behavior for the exact post-batch source semantics. Canonical-LF or Linux reproduction remains desirable before controlled landing if the reviewer requires certification-grade provenance.

No unit, e2e, DB-backed, build, scanner, or UAT test was executed. No PASS is claimed for any such unexecuted surface. The validation-complete claim is bounded exactly to apply/reverse/diff-check, normal typecheck, focused ESLint, and the diagnostic-set comparison above.

## Disposition

CR-DC-007R supersedes original CR-DC-007 for any post-`4d5fb191` base. It remains a staged patch only in `lane-evidence/code-reaper/` and may enter product bytes only through the future controlled batch/review channel.
