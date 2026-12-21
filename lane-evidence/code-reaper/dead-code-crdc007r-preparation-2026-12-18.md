# CODE REAPER — CR-DC-007R post-batch regeneration preparation (2026-12-18)

Lane: code-reaper. Next-batch dead-code candidate preparation only. This is **not validation-complete** and not landing authorization.

## Trigger and exact base

The first convergence batch landed as merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`. The batch modified `tests/e2e/uat.spec.ts` and `tests/e2e/settlement-escrow.spec.ts`, making the original CR-DC-007 patch mechanically stale. CR-DC-007R regenerates the same narrow removal against exact post-batch blob bytes at `4d5fb191`.

Patch:

- `cr-dc-007r-remove-unused-test-imports-and-uat-helper-postbatch.patch`
- sha256 `3ddc0df461f6034bcc95bf48760b06c305b320484f9fcda423a557c45120dcfc`

## Removals

Exactly four compiler-diagnostic-proven dead bindings, same class as original CR-DC-007:

1. type-only `Browser` import specifier in `tests/e2e/settlement-escrow.spec.ts` — occurs once pre-patch, zero post-patch;
2. module-local unused `signInOwner` helper in `tests/e2e/uat.spec.ts` — occurs once pre-patch, zero post-patch;
3. unused `systemDb` import specifier in `tests/unit/recipient-resolution-cutover.test.ts` — occurs once pre-patch, zero post-patch;
4. unused `systemDb` import specifier in `tests/unit/rob-permission-resolvers-rls.test.ts` — occurs once pre-patch, zero post-patch.

The regenerated `signInOwner` removal uses the post-batch synthetic-owner bytes (`synthetic.owner@example.invalid`), not the pre-batch carrier-identity bytes.

## Safety boundary

- `type Browser` is type-only/erased; the same import retains runtime specifiers `expect` and `test`.
- Both `@/lib/db` import statements retain runtime-imported and used `withDbContext`, so removing unused `systemDb` specifiers does not remove either module edge.
- `signInOwner` is module-local and its body never executes; the test directly calls `signInUser` with the same synthetic owner email.
- No production surface, assertion, export, dependency, or test behavior is intentionally changed.

## Mechanical validation executed

Artifact: `raw/cr-dc-007r-preparation-validation.txt`  
sha256 `580d0bdd3f81ec1a9d90e5a47a49f5a083f96af961e527ae81dbf4c50604051c`

Executed in a temporary git repository populated exclusively with exact target-file bytes from `4d5fb191`:

| check | result |
|---|---|
| forward `git apply --check` | exit 0 |
| forward `git apply` | exit 0 |
| `git diff --check` | exit 0 |
| patched bytes equal generated target bytes | exact |
| reverse `git apply -R --check` | exit 0 |
| reverse `git apply -R` | exit 0 |
| reverse restored original bytes | exact |

## Not executed

No typecheck, ESLint, diagnostic `noUnusedLocals` comparison, unit test, e2e test, DB-backed test, build, scanner run, or UAT was executed. I am deliberately not competing with the exact-SHA heavy-validation window for the landed batch. CR-DC-007R must complete detached exact-base typecheck/focused-eslint validation before it is treated as validation-complete.

## Status of older candidates

- Original CR-DC-007 is superseded by CR-DC-007R for any post-batch base.
- CR-DC-001 through CR-DC-006 and CR-DC-008 remain mechanically applicable to staging v2, but their validations are pre-batch exact-base evidence and must be reassessed under the next controlled batch channel.
- scan-365/366 registry patch candidates remain superseded/conflicted and are not revived.

## Validation completion addendum (2026-12-18T09:10Z)

Detached validation has now been executed at exact post-batch base `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`; see `dead-code-crdc007r-validation-2026-12-18.md`, sha256 `a58ad888a3ab37a74d823e771482f403b67739733cd9da08732debc574861e02`.

Bounded result: forward/reverse apply and diff-check OK; normal `tsc --noEmit` exit 0; focused ESLint over the four patched files exit 0; diagnostic `tsc --noEmit --noUnusedLocals` decreased from 32 baseline lines to 28 after-patch lines, exactly the four targeted diagnostics removed, zero non-target removed, zero added. Verification worktree was reverse-cleaned to zero residual diff.

The Windows/autocrlf provenance limitation is explicit in the validation report: this is lane-level next-batch evidence, **not** pin/binding certification evidence. No unit, e2e, DB-backed, build, scanner, or UAT execution is claimed.
