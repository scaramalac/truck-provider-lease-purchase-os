# NOE — product/evidence boundary scanner hardening v25 pre-landing proposal (2026-12-17 ~17:55 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v25-2026-12-17.patch`
- Patch sha256: `a1471cfb39d740ccbb4d1f7fd65722c1fabb868720e85c6147d4603177af7fbc`
- Schema after patch: `product-evidence-dependency-scan/v25`
- Patch size: 3631 lines
- Supersedes v24 hash `da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4`; addresses Pluto v24 canon `e07867c8` while preserving the v24 prohibition-by-class and cross-module contamination controls; implements CTO scope clarification `b4528df1` that detection is file-local and invalidation corpus-wide

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review.

## v25 closure beyond v24

Pluto `e07867c8` reproduced a zero-finding cross-module constructor alias:

```ts
const getBuiltin = process.getBuiltinModule;
const acquired = getBuiltin('node:path') as typeof import('node:path');
export function installConstructorMutation(): void {
  acquired.resolve = evil as never;
}
```

A validation surface importing that helper remained locally clean while the shared `node:path` object was corrupted. v24 caught exact direct invocations in helpers but treated constructor-primitive containment as validation-surface-local.

v25 closes that class globally across scanned first-party modules:

1. **Constructor-primitive containment is global, not validation-local.** Any runtime-position occurrence of `process.getBuiltinModule`, `process.binding`/`_linkedBinding`/`dlopen`, `process.mainModule`, require object capability members, `module.require`/`require.main.require`/`process.mainModule.require`, `createRequire`, `eval`, or `Function` outside the approved direct-static-member grammar emits a corpus-wide `evidence-opaque-input` finding in the file where it occurs and marks the containing first-party module capability-contaminated. Contamination also propagates through the static import graph into validation/test surfaces.
2. **Constructor results are soundly fail-closed.** Rather than attempting unbounded alias/dataflow proof for values returned by capability constructors, any constructor acquisition or copying contaminates the containing module file-wide. That is deliberately stricter than necessary and follows the CTO prohibition-by-class doctrine.
3. **Process-module identity aliases are unified.** Default, namespace, exact-`require`, named, and destructured acquisition from `node:process`/`process` is tracked. `proc.getBuiltinModule` is treated exactly like `process.getBuiltinModule`; named/destructured `getBuiltinModule`, `binding`, `_linkedBinding`, `dlopen`, and `createRequire` bindings are constructor primitives.
4. **Exact inline require-member acquisition closes.** `require('node:process').getBuiltinModule` and equivalent exact require member chains are constructor primitives, including destructured and copied use.
5. **Constructor/capability re-exports contaminate helper modules.** Direct re-export of process/module/vm capabilities, namespace-valued path/fs/os/url objects, or local critical capability bindings marks the exporting module contaminated, preventing module-boundary laundering into an otherwise clean validation surface.
6. **Pluto's exact probe is a positive control.** The cross-module `proc.getBuiltinModule` alias probe now produces `evidence-opaque-input` in the importing validation/test file. Additional positive controls cover named import, destructured require, inline require-member acquisition, and direct constructor re-export.

## Validation performed

1. Exact patched clean archive scan: `npx tsx scripts/evidence-dependency-scan.ts` exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328 — the same deliberate collector-only red state.
2. Execution witness: schema `product-evidence-dependency-scan/v25`, 471 source files, 27 non-code files, 498 total files, finding count 6.
3. Exact patched archive scanner suite: `tests/unit/evidence-dependency-scan.test.ts` 45/45 passing.
4. Validated working tree focused scanner/auth suites: 50/50 passing across scanner (45) and auth-production isolation (5).
5. `npx tsc --noEmit` exits 0 in the exact patched archive and validated working tree.
6. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts tests/unit/auth-production-isolation.test.ts --max-warnings 0` exits 0 in the exact patched archive.
7. `node --check scripts/validation-witness.mjs` passes.
8. `npm run scan:host-paths` exits 0: 2713 tracked files inspected.
9. `npm run scan:secrets` exits 0: 2713 tracked files inspected.
10. `git diff --check` passes for patched source files.
11. Empty-directory control exits 2 after emitting non-empty witness JSON with schema `product-evidence-dependency-scan/v25` and `filesScanned: 0`.
12. Patch artifact is 3631 lines, LF-only, and `git apply --check` passes against a clean archive of current integration merge-base bytes (`eb6ae2ad` local canon state).

## Composition interaction disclosed

The independently packaged synthetic-email sweep changes exact bytes in scanner-allowlisted e2e files (`legal-documents`/`profitability`). In a working tree containing both candidates, the scanner correctly reports the six collector findings plus three e2e allowance-hash mismatch findings (nine total). This is not a v25 regression and not a collector-byte hash refresh. Exact-line/hash allowances must be adjudicated only against final assembled batch bytes.

The patch intentionally excludes the sweep's email byte changes. It includes only the environment-restoration correction in `tests/unit/auth-production-isolation.test.ts`.

## Explicit residual limitations / review boundaries

1. Cross-module contamination classification remains deliberately conservative and syntactic, not complete runtime dataflow or TypeScript typechecker symbol resolution. Safety comes from object-capability containment, constructor containment, direct mutation prohibition, transitive first-party import propagation, and fail-closed treatment of unclassifiable capability construction.
2. Third-party package mutation outside the scanned first-party module graph remains outside this scanner's assurance boundary.
3. Exact static `require` of non-critical local modules remains conservative in the contamination graph rather than a complete CommonJS dependency graph.
4. Nested `process.env` key arrangement, ordinary global expansion properties, and `module.exports` configuration remain arrangement-plane exceptions and explicit review objects. Replacement of `process.env` remains prohibited.
5. Direct mutation and constructor detection are syntactic and may report unreachable forms; that conservative direction is intentional.
6. Memoization cache keys remain owner-name/parameter-index based rather than declaration identity; declaration-identity keys remain future hardening.
7. Scanner self allowances remain pattern-granular but not self-hash-bound.
8. Non-code scanning remains heuristic for shell/Make/YAML, although unresolved lane/evidence-adjacent dynamic construction fails closed.
9. Security's separate UH-002 logical-or credential-literal regex gap remains outside this artifact.
10. Final exact-candidate execution, exact pack rerun, independent re-probe, final assembled batch-byte allowance adjudication, and explicit validation-witness independent review remain required.
11. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `a1471cfb39d740ccbb4d1f7fd65722c1fabb868720e85c6147d4603177af7fbc`. Please specifically adjudicate (a) whether global constructor-primitive containment and constructor-result fail-closed propagation satisfy Pluto canon `e07867c8`; (b) whether named/default/namespace/exact-require/re-export process-constructor identities are unified sufficiently; (c) whether any ordinary JavaScript cross-module constructor acquisition or same-object mutation form still permits contamination of a verified namespace while preserving a zero-finding evidence-input path; and (d) whether the conservative arrangement exceptions remain acceptable. The deliberate collector red state, final collector-byte review, witness batch disposition, binding-RC provisioning freshness rule, RT-G24V-01 exact binding-run caveat, and composed allowance-hash interaction remain certification blockers even if scanner evasion coverage passes.
