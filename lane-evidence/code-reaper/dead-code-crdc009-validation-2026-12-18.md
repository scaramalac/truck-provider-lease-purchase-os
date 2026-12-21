# CODE REAPER — CR-DC-009 scan-tooling dead duplicate wrappers (2026-12-18)

Lane: code-reaper. Next-batch staged candidate only. This is not landing authorization, not certification evidence, and not a scanner behavioral certification claim.

## Candidate

- patch: `cr-dc-009-remove-dead-scan-tooling-wrapper-duplicates.patch`
- patch sha256: `5df72244b426cbea22d2b0a77a709996ee02375c949825751cd303a36f3158d0`
- exact base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- target: `scripts/gate-c-evidence-scan.ts`

Removes exactly two dead exported wrapper functions:

1. `scanQueryText(file, text)` — a thin wrapper returning `analyzeQueryText(file, text).rows`;
2. `scanRepository(options)` — a thin wrapper returning `scanProjectAnalyses(analyzeRepository(...))`.

No scanner parsing, row construction, wrapper-proof, registry-evaluation, fixture-callback, or closure logic is removed. The live scanner path uses `analyzeQueryText`, `analyzeRepository`, and `evaluateGateCRepositoryScan`; those functions remain unchanged.

## Deadness evidence

Code Health post-pin verification `85006565` independently confirmed both symbols have exactly one repository-wide word-boundary occurrence: the export declaration itself. Code Reaper reproduced that mechanically at exact pin `4d5fb191`:

```text
scanQueryText  -> only scripts/gate-c-evidence-scan.ts:974 declaration
scanRepository -> only scripts/gate-c-evidence-scan.ts:1602 declaration
```

Code Health specifically flagged these as dead near-duplicates of the live `analyzeQueryText`/`analyzeRepository` scanner API and recommended prioritization because dead scan-surface duplicates can drift silently in certification-critical tooling.

## Exact input provenance

Validation used a detached exact-pin worktree. The input tree was materialized canonical-LF with `git -c core.autocrlf=false archive`; representative source files were `i/lf w/lf`. The original target blob sha256 was:

```text
8b68e921ecf0c5496f9b392509425528c0a5fbe60df26dd4254343b11ed3ec99
```

The patched exact file sha256 was:

```text
358c0c3981df69e2e416ef3d1aaf1ab87eb3da1378083fac68922bbdb74b78b9
```

## Validation executed

| check | exact result |
|---|---|
| forward `git apply --check` in exact-byte temp repo with `core.autocrlf=input` | OK |
| forward `git apply` | OK |
| patched bytes | exactly matched generated post-patch sha256 `358c0c39…b78b9` |
| post-patch `scanQueryText` occurrences | 0 |
| post-patch `scanRepository` occurrences | 0 |
| `git diff --check` | exit 0 |
| `node node_modules/typescript/bin/tsc --noEmit --pretty false` | exit 0, empty output |
| `node node_modules/eslint/bin/eslint.js scripts/gate-c-evidence-scan.ts` | exit 0, empty output |
| temporary lane harness invoking `runGateCPositiveControls()` | exit 0; `passed: true`; 66/66 controls detected; failed list empty |
| reverse `git apply -R --check` | OK |
| reverse `git apply -R` | OK |
| reverse-restored target sha256 | exactly original `8b68e921…3ec99` |

Positive-control output:

```json
{
  "passed": true,
  "total": 66,
  "failed": []
}
```

## Machine artifacts

| artifact | sha256 |
|---|---|
| `raw/cr-dc-009-preparation-validation.txt` | `e8bc28f3d2bdea901fd2d1036393bf9633eca41c1d224da4843686906545db63` |
| `raw/cr-dc-009-validation.txt` | `46c2e6b72a55b45b6e94664be8dac8b119a02ff27a10df41215975f602541294` |
| `raw/cr-dc-009-tsc-normal.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-009-eslint.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-009-positive-controls.txt` | `71eef9d1e79dab4bc3cbc48ec8ef53e910e61dfebdf0a36c542c9a722d1bac4c` |

## Honest boundary

This is lane-level candidate validation at exact post-pin source bytes. It is **not** certification evidence for the binding run. Positive controls were executed as a focused in-memory scanner regression check; the full Gate-C repository scan artifact generation, scanner reproducibility pair, unit test suite, e2e tests, DB-backed tests, build, migration tests, binding-run steps, and UAT were not executed and are not claimed.

Because the target is certification-critical scanner implementation, CR-DC-009 requires scanner-owner/security review and the normal controlled batch channel despite its small mechanical shape. It must never be landed directly from this lane.

## Disposition

CR-DC-009 is validation-complete only within the stated boundary: exact apply/reverse, canonical-LF byte preservation, normal typecheck, focused ESLint, and 66/66 positive controls. It remains a staged patch in `lane-evidence/code-reaper/` for the next controlled batch.
