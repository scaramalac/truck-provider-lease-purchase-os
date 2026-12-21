# CODE REAPER — post-pin refcount pipeline input regeneration (2026-12-18)

Lane: code-reaper. Read-only static-analysis support artifact for the ratified pin. This regenerates the refcount inputs Code Health said were prerequisites for deeper post-landing dead-export review. It does **not** certify deletion safety and does not execute validation.

## Exact input and provenance

- pin commit: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- pin tree: `44b340e59e16953c88a8c7ae01603b7ad1d71e33`
- extraction: `git -c core.autocrlf=false archive 4d5fb191...` into a temporary directory, then temporary index with `core.autocrlf=input`
- canonicality verification: 472 non-lane TypeScript/package/config files compared byte-exact against pin Git blobs; mismatch `0`, missing `0`
- representative `git ls-files --eol`: `i/lf w/lf` for `lib/validation-guards.ts`, `package.json`, and `tests/e2e/uat.spec.ts`
- an initial ambient-autocrlf extraction produced CRLF working bytes and was discarded before artifact use; the artifacts below come only from the canonical-LF rerun

Executed commands inside the exact extracted tree:

```sh
node /c/Users/scara/lane-work/code-reaper-tip-verify/node_modules/tsx/dist/cli.mjs lane-evidence/code-reaper/tools/scan-health.ts
node lane-evidence/code-reaper/tools/verify-dead-exports.mjs
```

Both exited `0`. `verify-dead-exports.mjs` printed: `runtime zero-external-ref exports: 110 | zero internal uses too: 12`.

## Machine artifacts

| artifact | sha256 |
|---|---|
| `raw/postpin-dead-export-internal-uses.tsv` | `9c95fef7fc6a7d8d4cb2f6a9d6414c093c795749310e8480fbd6cd103daf0780` |
| `raw/postpin-dependency-usage.tsv` | `d6c1f033524ac370e404aeb70e7514f9b175283020f92953bb2bea19999c889c` |
| `raw/postpin-duplicate-dep-versions.tsv` | `772b57715b14d6b7396deac74899a69df9f2aff7e84d5786ad9a1ddb7f2412b7` |
| `raw/postpin-export-refcounts.tsv` | `173e0f6bffb2d3a54c0ed7aede2fc180cc11afa55f432e622e28e8cd69ea15e9` |
| `raw/postpin-file-metrics.tsv` | `b0fd146da09d3f16f21ac5518f7115b777ad67da5be2f56368d515bf6834d449` |
| `raw/postpin-oversized-modules.tsv` | `49554bab9947266a94f4c5d9d90e06692d3935e906f1a38d866c15a7fc68b05b` |
| `raw/postpin-refcount-comparison.txt` | `df164ebf22b9827ac26307ce4285821b0126ccb1da326d6b64f949024e2e9c08` |
| `raw/postpin-scan-summary.json` | `c8f611280cc560fdb5d281ec832e1bca20e7cec4e2dbb686b44976d8eb6ad4b7` |
| `raw/postpin-todo-inventory.tsv` | `2ce2eeef1afdd67402cd6f7835ad76c6e53d0ed8b953150ad5b93f36fc54e8a3` |
| `raw/postpin-type-leaks.tsv` | `d64a5a7b07d563466f9f2d563bb47095153110fbfb6de9cfe5c0dc4612dc2a88` |

## Post-pin summary

`raw/postpin-scan-summary.json`:

```json
{
  "deps_total": 31,
  "deps_zero_refs": 3,
  "duplicate_dep_versions": 20,
  "exports_total": 1157,
  "exports_zero_refs": 354,
  "oversized_over_800": 20,
  "todos": 0,
  "total_lines": 104929,
  "tracked_ts_files": 491,
  "type_leaks_total": 2321
}
```

Important scope note: `tracked_ts_files` and file metrics include lane-evidence TypeScript because the upstream scanner counts all tracked TS files. The dependency/export scans exclude `lane-evidence/` through the scanner's `sourceFiles` filter. At the pin there are 468 non-lane TypeScript/TSX files: 428 Gate-C covered inputs, 4 excluded scanner implementation files, and 36 outside-root files.

## Comparison with pre-batch inputs

Mechanical comparison in `raw/postpin-refcount-comparison.txt`:

| metric | pre-batch | post-pin |
|---|---:|---:|
| export rows in `export-refcounts` | 1124 | 1131 |
| runtime zero-external-ref rows | 108 | 110 |
| zero-external + zero-internal runtime exports | 12 | 12 |
| added zero-external/zero-internal runtime exports | — | 0 |
| removed zero-external/zero-internal runtime exports | — | 0 |
| textually zero-reference dependencies | 3 | 3 |

The 12 zero-external/zero-internal runtime export rows are unchanged as a set:

```text
components/ui/primitives.tsx  EmptyModule
components/ui/primitives.tsx  NavLink
lib/actions/master-data.ts  createContractorAction
lib/contracts/generation.ts  loadPayloadForValidation
lib/integrated-validation-manifest.ts  INTEGRATED_VALIDATION_PROBE_SCHEMA
lib/integrations/eld-gps-reference-mapping.ts  eldGpsProjectionSurfaceFor
lib/rc-g24-uat-rollup.ts  G14_CROSS_REFERENCE_EFFECTS
lib/validation-guards.ts  isoDatesOrdered
scripts/gate-c-evidence-scan.ts  scanQueryText
scripts/gate-c-evidence-scan.ts  scanRepository
scripts/migrate.ts  planMigrationDirectory
tests/unit/pass-through-correction-test-helper.ts  createClassificationConfirmationApprovalFixture
```

The seven added export rows are:

```text
lib/migration-manifest.ts  canonicalizeMigrationSql  refs=3
lib/migration-manifest.ts  sha256MigrationSql  refs=1
lib/rc-g24-g14-applicability.ts  DERIVATION_ALGORITHM  refs=0 external / 1 internal
lib/rc-g24-g14-applicability.ts  deriveG14Applicability  refs=3
lib/rc-g24-g14-applicability.ts  sha256HexBuffer  refs=0 external / 2 internal
scripts/derive-g14-applicability.ts  canonicalArtifactBytes  refs=0 external / 1 internal
tests/unit/helpers.ts  createIsolatedContractor  refs=2
```

Thus the batch did not introduce a newly truly-dead runtime export in this textual pipeline. It did introduce three zero-external but internally-used export rows (`DERIVATION_ALGORITHM`, `sha256HexBuffer`, `canonicalArtifactBytes`), which belong to the lower-severity redundant-export class rather than the truly-dead class.

Zero-reference dependencies remain textually unchanged:

```text
class-variance-authority
postcss
tailwind-merge
```

CR-DC-006 already stages only `class-variance-authority` and `tailwind-merge`. `postcss` remains unpatched because textual zero-reference scanning is not sufficient proof for build-toolchain removal.

## Disposition

No new removal patch is staged from this scan. Existing coverage/adjudication remains:

- CR-DC-001 covers `isoDatesOrdered`.
- CR-DC-002 covers `EmptyModule` and `NavLink`.
- CR-DC-003 covers `loadPayloadForValidation`.
- `createContractorAction` and `eldGpsProjectionSurfaceFor` remain explicitly deferred/governed-runway items per Code Health adjudication, not Code Reaper unilateral candidates.
- scanner implementation and validation machinery rows (`scanQueryText`, `scanRepository`, `planMigrationDirectory`, validation-manifest/rollup/test-helper rows) require owner-lane or CTO adjudication because they sit in active certification machinery or fixture runway.

## Explicit non-claims

The scanner is textual and cannot rule out dynamic, indirect, framework, string-dispatch, or external consumption. Zero-reference output is input for adjudication, not proof of safe deletion. No typecheck, ESLint, unit test, e2e test, DB-backed test, scanner certification run, build, migration test, binding-run step, or UAT was executed. No product bytes were mutated.
