# CODE REAPER — CR-DC-010 dead migration-directory wrapper (2026-12-18)

Lane: code-reaper. Next-batch staged candidate only. This is not landing authorization, not certification evidence, and not migration-validator evidence.

## Candidate

- patch: `cr-dc-010-remove-dead-planMigrationDirectory-wrapper.patch`
- patch sha256: `13bf88dfc475ced185ea943d45343dd5c43bbe5a70c21cb2dddc5e08b580c40c`
- exact base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- target: `scripts/migrate.ts`

Removes exactly one dead exported wrapper:

```ts
export function planMigrationDirectory(migrationDir = defaultMigrationDir): PlannedMigration[] {
  return planMigrationFilenames(fs.readdirSync(migrationDir));
}
```

No migration filename governance, ordering, z-suffix handling, execution, immutable-hash validation, monotonicity validation, runtime-role alignment, CLI parsing, or database behavior is changed. The live path already calls `planMigrationFilenames(fs.readdirSync(migrationDir))` directly inside `runMigrations`.

## Deadness evidence

Code Health post-pin verification `85006565` classified `planMigrationDirectory` as one of the 12 truly-dead symbols. Code Reaper reproduced the exact-pin word-boundary grep mechanically:

```text
planMigrationDirectory -> only scripts/migrate.ts:125 declaration
```

No other `.ts`, `.tsx`, `.js`, or `.mjs` occurrence exists in the pin tree. The function is module-exported rather than compiler-reported dead code, so this is not proof against hypothetical out-of-repo consumers; it is sufficient only as an internal-repository removal candidate requiring normal review.

## Exact input provenance

Validation used the detached exact-pin worktree materialized canonical-LF with `git -c core.autocrlf=false archive`. Original target blob sha256:

```text
f555c7fe0d24076268bbfbe648fe564584fce42cd1b7efa8f1929546c526a329
```

Patched exact target sha256:

```text
92970da32e53f35187675a432c47263eb7df8fedf542231ef7a2e16e6d6f7f35
```

## Validation executed

| check | exact result |
|---|---|
| forward `git apply --check` in exact-byte temp repo with `core.autocrlf=input` | OK |
| forward `git apply` | OK |
| patched bytes | exactly matched generated post-patch sha256 `92970da3…f7f35` |
| post-patch `planMigrationDirectory` occurrences | 0 |
| `git diff --check` | exit 0 |
| `node node_modules/typescript/bin/tsc --noEmit --pretty false` | exit 0, empty output |
| `node node_modules/eslint/bin/eslint.js scripts/migrate.ts` | exit 0, empty output |
| focused Vitest `-t "migration filename planning"` | exit 0; 5 passed, 11 skipped |
| focused Vitest `-t "migration CLI directory selection"` | exit 0; 2 passed, 14 skipped |
| reverse `git apply -R --check` | OK |
| reverse `git apply -R` | OK |
| reverse-restored target sha256 | exactly original `f555c7fe…a329` |

The focused Vitest filters intentionally exercised only non-DB migration-planning and CLI-selection tests. The DB-backed migration execution tests in the same file were skipped by the filters and are not claimed.

## Machine artifacts

| artifact | sha256 |
|---|---|
| `raw/cr-dc-010-validation.txt` | `09ac7029dfce420b51c6a56cc12bd18226f47c8be7e9767dc2aaf2f24d90f634` |
| `raw/cr-dc-010-tsc-normal.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-010-eslint.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-010-vitest-planning.txt` | `5d853845f042bf5ae6c6ad0df7626c1a5ba4ad666ffa843d729ab95e31e030c1` |
| `raw/cr-dc-010-vitest-cli-selection.txt` | `01a1f113b93613b6e218a418aab42baaad2292546cbbbd59fd3e6d33154b5ef5` |

## Honest boundary

This is lane-level candidate validation only. It is not binding-run or certification evidence. No DB-backed migration execution test, full unit suite, e2e test, build, migration-list validation, scanner run, integrated-validation step, or UAT was executed. Because `scripts/migrate.ts` is certification-adjacent migration tooling, CR-DC-010 requires migration/tooling owner review and the normal controlled batch channel despite its tiny mechanical shape.

## Disposition

CR-DC-010 is validation-complete only within the stated boundary: exact apply/reverse, canonical-LF byte preservation, normal typecheck, focused ESLint, and two focused non-DB Vitest filters. It remains a staged patch in `lane-evidence/code-reaper/` for the next controlled batch.
