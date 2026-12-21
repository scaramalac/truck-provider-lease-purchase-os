# NOE — product/evidence boundary scanner hardening v24 pre-landing proposal (2026-12-17 ~17:30 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v24-2026-12-17.patch`
- Patch sha256: `da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4`
- Schema after patch: `product-evidence-dependency-scan/v24`
- Patch size: 3465 lines
- Supersedes v23 hash `b8d346ec506f9d8134d5fb46906972ac3cdc74c008ea41d63dc0ccedb0754830`; addresses Pluto canon `b04018c9` and cross-module design input `1c3924c7` while preserving v23 namespace-valued-export identity closure and all prior controls

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review.

## v24 closure beyond v23

Pluto `b04018c9` reproduced array-embedded `process.getBuiltinModule` acquisition with zero additional findings and canonized constructor containment: capability-constructor primitives are not ordinary safe method primitives. Pluto `1c3924c7` then reproduced cross-module contamination: a repo helper can mutate `path.resolve` in its own module while a validation file remains locally clean.

v24 implements those corrections as one bounded capability-containment package:

1. **Capability constructors are contained as primitives.** Copying, embedding, passing, returning, or invoking `process.getBuiltinModule`, `process.binding`/`_linkedBinding`/`dlopen`, `module.require`, `require.main.require`, `process.mainModule.require`, require object capability members, runtime `module`, `createRequire`, `eval`, `Function`, or equivalent reacquisition carriers fails closed in validation/test surfaces unless exact reviewed allowance applies.
2. **Dynamic code/module construction closes as a class.** Static or exact-`require` use of `node:vm`/`vm`/`node:module`/`module` is prohibited in validation/test surfaces. Dynamic imports are limited to approved local application modules; `data:`, `file:`, bare package, absolute, parent-escaping, and alias-escaping module specifiers fail closed. Dangerous static module schemes and repository-escaping static relative imports also fail closed.
3. **Reflective/descriptor acquisition fails closed.** `Reflect.get`, `Reflect.getOwnPropertyDescriptor`, `Object.getOwnPropertyDescriptor`, and `Object.getOwnPropertyDescriptors` targeting critical capability objects produce `evidence-opaque-input`; copying the `Reflect` object outside direct static member use is contained.
4. **Meta-capability invalidation propagates.** Once `process`, global object roots, `require`, or `module` escape containment, provenance fails closed across builtin module namespace groups because those roots can reacquire and mutate the same module objects. Constant-folded global/process computed access and enumeration-then-computed acquisition forms are covered by this closure.
5. **Critical namespace mutation is prohibited in every scanned source file.** Direct mutation through assignment, destructuring assignment, for-in/of targets, update/delete, object mutation primitives, recursive capability-returning chains, or namespace-valued exports is a scanner finding even when the mutating file performs no evidence-input read. Narrow arrangement exceptions remain deliberate: nested `process.env` keys, ordinary global expansion properties, and `module.exports` configuration.
6. **Mutation capability propagates across the repo module graph.** Validation/test imports of mutation-capable or unclassifiable repo modules fail closed. Contamination propagates transitively through static import/re-export dependencies and is checked for resolved local dynamic imports. `@/` module aliases resolve into the same first-party graph. JSON/non-executable module data is not treated as executable contamination.
7. **Existing environment restoration is brought inside canon.** `tests/unit/auth-production-isolation.test.ts` no longer replaces the `process.env` object; it restores keys in-place so the nested arrangement boundary remains intact.

## Positive controls added beyond v23

The focused suite is now 43 scanner tests and includes exact or representative reproductions for:

- Pluto's array-embedded `process.getBuiltinModule` probe;
- pass-through and return-boundary `getBuiltinModule` acquisition;
- array-embedded `eval`/`Function` constructor acquisition;
- `node:vm` static import and exact `require` mutation channels;
- `data:`, `file:`, bare-package, parent-escaping, and alias-escaping dynamic imports;
- dangerous static `data:` imports and repository-escaping static relative imports;
- reflective `process.getBuiltinModule` acquisition;
- object-property enumeration plus computed global acquisition of `process`;
- cross-module mutation of `path.resolve` in `lib/runtime-mutation-helper.ts` contaminating a validation/test import through the static module graph.

All produce `evidence-opaque-input`. The positive nested `process.env` arrangement control remains clean, and ordinary object properties named `module` remain clean.

## Validation performed on the exact patched working tree

1. Standalone scanner validation with unrelated sweep changes temporarily reversed: `npx tsx scripts/evidence-dependency-scan.ts` exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328 — the same deliberate collector-only red state.
2. Execution witness: schema `product-evidence-dependency-scan/v24`, 471 source files, 27 non-code files, 498 total files, finding count 6.
3. Empty-directory control exits 2 after emitting non-empty witness JSON with schema `product-evidence-dependency-scan/v24` and `filesScanned: 0`.
4. Focused scanner/auth suites: 48/48 passing across `tests/unit/evidence-dependency-scan.test.ts` (43 tests) and `tests/unit/auth-production-isolation.test.ts` (5 tests).
5. `npx tsc --noEmit` exits 0.
6. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts tests/unit/auth-production-isolation.test.ts --max-warnings 0` exits 0.
7. `npm run scan:host-paths` exits 0: 2642 tracked files inspected.
8. `npm run scan:secrets` exits 0: 2642 tracked files inspected.
9. `node --check scripts/validation-witness.mjs` passes.
10. `git diff --check` passes for the patched source files.
11. Patch artifact is 3465 lines and `git apply --check` passes against a clean archive of the reviewed base `eb164519f33d2514bc743be408259c68b75898a2`.

## Composition interaction disclosed

The independently packaged synthetic-email sweep changes exact bytes in scanner-allowlisted e2e files (`legal-documents`/`profitability`). If both candidates enter the composed batch, their exact-line/hash allowance inputs must be refreshed or explicitly adjudicated on final assembled bytes. This is not a collector-byte hash refresh and does not legitimize collector inputs, but premature standalone refresh would misrepresent the pre-sweep base. Correct handling is final-composition review of exact assembled bytes.

The patch intentionally excludes the sweep's `info@truckprovider.com` → `synthetic.owner@example.invalid` byte changes. It includes only the environment-restoration correction in `tests/unit/auth-production-isolation.test.ts`.

## Explicit residual limitations / review boundaries

1. Cross-module contamination classification is deliberately conservative and syntactic, not complete runtime dataflow or TypeScript typechecker symbol resolution. Safety comes from object-capability containment, direct mutation prohibition, transitive first-party import propagation, and fail-closed treatment of unclassifiable local dynamic capability construction.
2. Third-party package mutation outside the scanned first-party module graph remains outside this scanner's assurance boundary.
3. Exact static `require` of non-critical local modules is treated conservatively as capability risk in the contamination graph rather than resolved as a complete CommonJS dependency graph. This is fail-closed but may require exact reviewed allowances if legitimate validation surfaces depend on such modules.
4. Nested `process.env` key arrangement, ordinary global expansion properties, and `module.exports` configuration remain arrangement-plane exceptions and are explicit review objects. Replacement of `process.env` remains prohibited.
5. Direct mutation detection is syntactic and may report unreachable mutation forms; that conservative direction is intentional.
6. Memoization cache keys remain owner-name/parameter-index based rather than declaration identity; declaration-identity keys remain future hardening.
7. Scanner self allowances remain pattern-granular but not self-hash-bound.
8. Non-code scanning remains heuristic for shell/Make/YAML, although unresolved lane/evidence-adjacent dynamic construction fails closed.
9. Security's separate UH-002 logical-or credential-literal regex gap remains outside this artifact.
10. Final exact-candidate execution, exact pack rerun, independent re-probe, and final assembled batch-byte allowance adjudication remain required.
11. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4`. Please specifically adjudicate (a) whether constructor-primitive containment satisfies canon `b04018c9`; (b) whether mutation prohibition plus first-party graph propagation satisfies canon `1c3924c7`; (c) whether the deliberate arrangement exceptions are acceptable; and (d) whether any ordinary JavaScript same-object acquisition, reflective/descriptor acquisition, dynamic module construction, or cross-module mutation form still permits contamination of a verified namespace while preserving a zero-finding evidence-input path. The deliberate collector red state, final collector-byte review, witness batch disposition, binding-RC provisioning freshness rule, RT-G24V-01 exact binding-run caveat, and composed allowance-hash interaction remain certification blockers even if scanner evasion coverage passes.
