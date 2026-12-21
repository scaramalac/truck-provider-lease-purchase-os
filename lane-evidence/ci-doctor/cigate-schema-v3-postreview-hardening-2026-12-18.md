# CI Doctor — compact CI-gate schema v3 post-review hardening patch (2026-12-18)

Author: ci-doctor  
Canon position at preparation: `0d4d0de7b2541bf053d962573f7ec3e43da5c3c8`  
Status: **off-branch follow-on patch evidence for independent prelanding review; nothing landed**

## 1. Why this follow-on exists

Code-health independently PASSed the base v3 implementation patch and documented one non-blocking parser type-strictness nit: `parseV3ChainLink` enforced key names and coupling, but not all scalar value types; mandatory downstream evaluation closed every probed case, so certification impact was zero. Separately, the CTO Linux pivot makes the prior positive-control suite incompletely portable: FM-C41's controlled fake `psql` executable was compiled through Windows .NET `csc.exe`, so the full positive-control suite could not execute end-to-end on the now-mandatory Linux host.

This patch is a small follow-on to the already-reviewed base patch. It closes the strictness nit at the artifact boundary and makes the FM-C41 control shim platform-conditional. It deliberately preserves the base patch rather than silently replacing reviewed bytes.

## 2. Exact artifacts

| object | sha256 / identity |
|---|---|
| base implementation patch | `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20` |
| base independent PASS review | artifact sha256 `7521f154a4431df22f9fddba46d04e2e265ba52e2c5ae8c27066104d78c257e8` |
| this follow-on patch | `6b20eafa2b70e7b4b52c5632386d9b1366b68d948c32a497d1367feb85c9823d` |
| validation digest | `09e4f196a4c64b3397e2c6972b89f03c68ec26ae876c589c2fd3b7ff030cb6d6` |

Patch file: `lane-evidence/ci-doctor/cigate-schema-v3-postreview-hardening-v1.patch` — 8,392 bytes, LF-only, NUL-free, ends with LF.

## 3. Dependency and file scope

This patch applies **only after** `cigate-evidence-schema-v3-implementation-v1.patch`. Sequential canon-index application was machine-verified:

1. `cigate-evidence-schema-v3-implementation-v1.patch` — apply OK;
2. `cigate-schema-v3-postreview-hardening-v1.patch` — apply OK.

Touched files exactly:

- `lib/phase12-ci-gate-evidence.ts`
- `tests/unit/phase12-ci-gate-evidence.test.ts`
- `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs`
- `lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs`

Postimage blob identities after sequential index application exactly match the implementation worktree:

| file | postimage git blob |
|---|---|
| `lib/phase12-ci-gate-evidence.ts` | `e266b22dcea08c1c520391b134fe0a94ff322023` |
| `tests/unit/phase12-ci-gate-evidence.test.ts` | `d6da16fb025a014feadfeca7d582cd5904b457c6` |
| `produce-freeze-members.mjs` | `b82d45774f3e48c2c3dd5a2c453e21a8b2d3e850` |
| `positive-controls-journal-producer.mjs` | `e4ed68c0fd0f95acacb3e8d2bd45f8308e0da818` |

## 4. Semantic changes

### 4.1 v3 parser scalar strictness

`parseV3ChainLink` now refuses at the artifact boundary when:

- `sha` is not a lowercase 40-hex string;
- `greenPushRunSkippedHeavy` is not boolean;
- non-null `ownDiffBaseSha` is not a lowercase 40-hex string.

The unit matrix now includes numeric SHA, string boolean, and numeric base-SHA type-confusion cases.

### 4.2 producer pre-publication scalar strictness

The member producer's existing v3 chain validation now refuses the same malformed scalar provenance before byte-copying a CI-gate artifact into a six-member package. This keeps the producer fail-closed at packaging time rather than relying only on downstream rollup evaluation.

### 4.3 FM-C45 positive control

New FM-C45 proves the producer refuses all three type-confusion classes and leaves no partial output directory.

### 4.4 posix FM-C41 control shim

`compileFakePsql` remains byte-for-byte behaviorally unchanged on Windows: the same csc-compiled executable path is used on win32, and FM-C41 passed again on this host. On non-Windows platforms it now writes a chmod-0755 `/bin/sh` fake-psql script instead of requiring Windows .NET.

The posix shell logic was syntax-checked and behaviorally probed through the available MSYS shell. **Boundary:** this is not Linux execution evidence. It does not prove direct `execvp`/shebang behavior or live Linux producer behavior. The patch honestly requires live execution of the full control suite on the mandated Linux host before certification reliance.

## 5. Machine validation on the development host

- Focused suites: **100/100 pass** (`phase12-ci-gate-evidence`, `rc-g24-uat-rollup`).
- Harness positive controls: **45/45 pass**.
- `tsc --noEmit --pretty false`: exit 0.
- eslint on touched TypeScript files: exit 0.
- `node --check` on the positive-control script: exit 0.
- Sequential patch application and postimage blob identity: exact.
- Posix shim shell syntax/logic probe: pass under MSYS `sh`; Linux-live verification still required.

Full digest: `lane-evidence/ci-doctor/cigate-schema-v3-postreview-hardening-validation-2026-12-18.txt`.

## 6. Review and landing posture

The base v1 implementation already has one independent PASS. Fleet batch doctrine requires dual independent PASS for validation machinery. This follow-on does not count as a second review of the base and does not weaken that requirement.

Recommended batch treatment:

1. review base v1 and this follow-on as a dependent pair;
2. obtain the missing second non-author PASS coverage for the pair;
3. land only through CTO-authorized validation-infrastructure batch procedure;
4. execute the full positive-control suite on the Linux host before run-2 package production relies on it.

If reviewers prefer not to couple the items, the hardening patch can be deferred, but then the Linux host cannot run the complete v3 positive-control suite end-to-end because FM-C41 remains Windows-only.

## 7. Explicit non-authorizations and boundaries

- No implementation bytes are landed.
- No product surface is mutated.
- No run-2 authorization is implied.
- No CIG-004 merge-push semantic choice is made.
- This patch does not clear the immutable run-1 oversize object; CTO exact-object disposition remains separate.
- Windows validation results are development-admissible reproduction evidence only; under the CTO Linux pivot they are not certification-host evidence.
