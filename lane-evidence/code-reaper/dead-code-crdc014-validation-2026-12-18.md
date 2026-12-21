# CODE REAPER — CR-DC-014 dead contract-generation payload loader (2026-12-18)

Lane: code-reaper. Next-batch staged candidate only. This is not landing authorization, not certification evidence, and not legal/contracts-owner approval.

## Candidate

- patch: `cr-dc-014-remove-dead-loadPayloadForValidation.patch`
- patch sha256: `e45dc24ae8377f46b54de536d9be6682df10b58fa7b2f6ce99276420c908a8fa`
- exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- target: `lib/contracts/generation.ts`
- target blob at pin: `1f5cabef73505607ea242911d64b876fc57ab559`
- target blob at current origin when prepared: identical to pin

Removes exactly one zero-reference exported database helper:

```ts
export async function loadPayloadForValidation(db: PoolClient, organizationId: string, contractInstanceId: string)
```

The helper only selected `id,payload,locked_at` and returned the row. Despite its name, it performed no validation. Live exports `canonicalJson`, `payloadHash`, `captureTemplateSnapshots`, `saveTransactionInput`, and `generatePopulatedContractPackage` remain unchanged. The generation path reads and validates the transaction payload inside `generatePopulatedContractPackage`; no importer uses the removed helper.

## Deadness evidence

Code Health post-pin verification `85006565` classified `loadPayloadForValidation` as one of the 12 truly-dead exports. Code Reaper reproduced the current-origin word-boundary grep mechanically:

```text
loadPayloadForValidation -> only lib/contracts/generation.ts:40 declaration
```

No other `.ts`, `.tsx`, `.js`, or `.mjs` occurrence exists. Direct module consumers import only `captureTemplateSnapshots`, `generatePopulatedContractPackage`, and `saveTransactionInput` or mock the module in tests.

## Exact input provenance

Validation used the detached exact-pin worktree materialized canonical-LF with `git -c core.autocrlf=false archive`. Original target file sha256:

```text
66b1d9a340e6f432c2f64c727b20f2810364d8a8254aa073ab00c7c0f7e74c0c
```

Patched exact target sha256:

```text
75cc04d185c7c815a1801c6d9ad616c13568006d2c04046b59cc8897989d135a
```

## Validation executed

| check | exact result |
|---|---|
| forward `git apply --check` with `core.autocrlf=input` | OK |
| forward `git apply` | OK |
| patched bytes | exactly matched generated post-patch sha256 `75cc04d1…135a` |
| post-patch `loadPayloadForValidation` occurrences in target | 0 |
| `git diff --check` | exit 0 |
| `node node_modules/typescript/bin/tsc --noEmit --pretty false` | exit 0, empty output |
| `node node_modules/eslint/bin/eslint.js lib/contracts/generation.ts` | exit 0, empty output |
| tsx module-import smoke | exit 0; expected live exports present and removed export absent |
| reverse `git apply -R --check` | OK |
| reverse `git apply -R` | OK |
| reverse-restored target sha256 | exactly original `66b1d9a3…c0c` |

The module-import smoke was a resolution/export-shape check only. It did not connect to a database or execute contract generation.

## Machine artifacts

| artifact | sha256 |
|---|---|
| `raw/cr-dc-014-validation.txt` | `57b30316f374fadb807809b352c89d0b29c8b122bba6d07fd89af63d524f529b` |
| `raw/cr-dc-014-tsc-normal.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-014-eslint.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-014-module-import-smoke.txt` | `e086d8f568b0ae52d49eb8c78d830fe069f97a777578c354aeaca4bd3488b9ff` |

## Honest boundary

This is lane-level candidate validation only. It is not binding-run or certification evidence. No DB-backed contract-generation test, full unit suite, e2e test, build, legal-package validation, scanner run, integrated-validation step, or UAT was executed. Because `lib/contracts/generation.ts` is legal/contract-generation surface, CR-DC-014 is high-review-sensitivity despite its small mechanical shape and requires explicit legal/contracts-owner review through the controlled batch channel.

## Disposition

CR-DC-014 is validation-complete only within the stated boundary: exact apply/reverse, canonical-LF byte preservation, normal typecheck, focused ESLint, and module-import smoke. It remains a staged patch in `lane-evidence/code-reaper/` for the next controlled batch.
