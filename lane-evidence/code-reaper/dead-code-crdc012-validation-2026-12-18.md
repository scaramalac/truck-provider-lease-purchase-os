# CODE REAPER — CR-DC-012 dead validation-date ordering helper (2026-12-18)

Lane: code-reaper. Next-batch staged candidate only. This is not landing authorization, not certification evidence, and not validation-owner approval.

## Candidate

- patch: `cr-dc-012-remove-dead-isoDatesOrdered-validation-helper.patch`
- patch sha256: `a978ff969ab62602d787508bf8dbb424d065e7eed578283928915e942605d005`
- exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- target: `lib/validation-guards.ts`
- target blob at pin: `8d5357cfcb6ac744361e9c4485e5c9437de2250e`
- target blob at current origin when prepared: identical to pin

Removes exactly one zero-reference exported helper:

```ts
export function isoDatesOrdered(start: string, end: string, options?: { strict?: boolean }) {
  return options?.strict ? end > start : end >= start;
}
```

All live validation guards remain unchanged, including `isIsoDateString`, `isIsoTimestampString`, `isUuidString`, `isFiniteNumericString`, and `documentObjectExists`. No importer, action, schema, database behavior, or validation rule is changed.

## Deadness evidence

Code Health post-pin verification `85006565` classified `isoDatesOrdered` as one of the 12 truly-dead exports. Code Reaper reproduced the current-origin word-boundary grep mechanically:

```text
isoDatesOrdered -> only lib/validation-guards.ts:28 declaration
```

No other `.ts`, `.tsx`, `.js`, or `.mjs` occurrence exists. This is repository-internal deadness evidence, not proof against hypothetical out-of-repo consumers; the repository is an application rather than a published utility package.

## Exact input provenance

Validation used the detached exact-pin worktree materialized canonical-LF with `git -c core.autocrlf=false archive`. Original target file sha256:

```text
08e48174f93a4a76b4de12ebcaa113836d40cdd6417bb97a2f491c1f85d7440d
```

Patched exact target sha256:

```text
b207e9c878190cecc01e76747ee7c6eeb7165bf2505b154bbde2d7a2cb9663f1
```

## Validation executed

| check | exact result |
|---|---|
| forward `git apply --check` with `core.autocrlf=input` | OK |
| forward `git apply` | OK |
| patched bytes | exactly matched generated post-patch sha256 `b207e9c8…63f1` |
| post-patch `isoDatesOrdered` occurrences in target | 0 |
| `git diff --check` | exit 0 |
| `node node_modules/typescript/bin/tsc --noEmit --pretty false` | exit 0, empty output |
| `node node_modules/eslint/bin/eslint.js lib/validation-guards.ts` | exit 0, empty output |
| tsx module-import smoke | exit 0; live exports present; six pure smoke checks matched expected booleans |
| reverse `git apply -R --check` | OK |
| reverse `git apply -R` | OK |
| reverse-restored target sha256 | exactly original `08e48174…440d` |

The smoke check exercised module resolution and live pure guards only. It did not execute the removed function, because the patch removes it; it did not connect to a database.

## Machine artifacts

| artifact | sha256 |
|---|---|
| `raw/cr-dc-012-validation.txt` | `e7435f9db02556873b09729e9aee439f79c124bb95f4d3ab16c516c4918dfcaa` |
| `raw/cr-dc-012-tsc-normal.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-012-eslint.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-012-module-import-smoke.txt` | `1619bf942056be87a10d9facf2950933f66a8612581bcdf101a38e8f0fe37534` |

## Honest boundary

This is lane-level candidate validation only. It is not binding-run or certification evidence. No DB-backed test, full unit suite, e2e test, build, migration validation, scanner run, integrated-validation step, or UAT was executed. Existing validation-guard test files are DB-backed action tests and were not run. The removal is a small production-library surface reduction; although the symbol has zero repository references, normal validation-owner/controlled-batch review is still required.

## Disposition

CR-DC-012 is validation-complete only within the stated boundary: exact apply/reverse, canonical-LF byte preservation, normal typecheck, focused ESLint, and module-import/pure-guard smoke. It remains a staged patch in `lane-evidence/code-reaper/` for the next controlled batch.
