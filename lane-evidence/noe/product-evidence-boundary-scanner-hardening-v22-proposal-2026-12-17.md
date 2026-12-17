# NOE — product/evidence boundary scanner hardening v22 pre-landing proposal (2026-12-17 ~16:13 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v22-2026-12-17.patch`
- Patch sha256: `2c7d851fa36c83cbd97bb0ea074a1d9f620aed3b62e9348a2b45a6e481942a37`
- Schema after patch: `product-evidence-dependency-scan/v22`
- Supersedes v21 hash `37f97b0f8368b6b1471ab696f6cb104a22c378bf24afa19387c37d536d864be2`; addresses Pluto recursive-capability canon `cd13d85d` while preserving v21 capability containment, v20 assignment-target/dynamic-code closure, v19 lexical provenance, v18 execution witnessing, v17 containment, and v16 fail-closed capability posture

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review.

## v22 closure beyond v21

Pluto `cd13d85d` reproduced that v21 capability containment still allowed direct mutation through recursive capability-returning member chains because assignment-target invalidation only recognized depth-one mutation. v22 implements the narrow correction plus additional same-object acquisition holes found during adversarial self-review:

1. **Recursive capability-chain mutation invalidates the root.** Mutation through `path.posix.*`, `path.win32.*`, `fs.promises.*`, global self aliases, or `globalThis.process`/`global.process` chains invalidates the trusted root namespace. The POSIX identity fact `path.posix === path` is explicitly covered.
2. **The process arrangement exception remains narrow.** `process.env.APP_ENV` arrangement mutation, including equivalent direct nested access through `globalThis.process.env`, remains outside namespace corruption. Replacing `process.env` itself, replacing `globalThis.process.env`, or mutating provenance-bearing process methods fails closed.
3. **Duplicate exact module bindings are unified.** Exact static imports/requires of the same critical module are treated as the same mutable object for invalidation. Mutation or prohibited exposure through one exact alias invalidates all same-module aliases in that file.
4. **Process module identity is explicit.** Exact `node:process` imports/requires are critical capability bindings; mutation/copying through an alias invalidates the process capability, including access through the global object.
5. **Namespace export exposure fails closed.** Named or default export of a critical namespace object is a capability escape and invalidates provenance rather than being mistaken for a declaration/type-only position.
6. **Dynamic critical capability imports fail closed.** Dynamic import of `path/fs/os/url/process/module` critical capability modules, or unresolved dynamic imports generally, produces `evidence-opaque-input` in validation/test surfaces unless covered by exact reviewed allowance. This closes mutation through a dynamically imported second reference to the same mutable builtin object.
7. **`createRequire` capability construction fails closed as a class.** Direct or aliased `createRequire` invocation is treated with eval/Function-style dynamic capability construction, closing mutation through a re-required second reference to the same builtin object.
8. **Two existing dynamic `node:fs` inventory reads are exact allowances.** They are hash/line-bound, narrowly justified as canonical repository-inventory audit inputs, and are review material rather than silent legitimacy. One destructures only `readFileSync`; the other is exact reviewed bytes with immediate read-only use and no mutation/retention/exposure.

## Positive controls added beyond v21

The focused suite includes exact or representative reproductions for:

- direct `path.posix.resolve = evil` mutation followed by trusted `path.resolve` use;
- computed/static recursive member mutation through `path.posix['resolve']`;
- replacement of `process.env` and `globalThis.process.env`;
- copy/mutation through `globalThis.process` and `global.process` object references;
- named and default export exposure of `path`;
- mutation through duplicate exact static `require('node:path')` while the original import remains trusted;
- mutation through dynamic `import('node:path')` and unresolved dynamic import;
- mutation through `createRequire(...)("node:path")` reacquisition.

All produce `evidence-opaque-input`. The positive nested `process.env.APP_ENV` arrangement control with approved `path.resolve(process.cwd(), ...)` remains clean.

## Preserved v16-v21 controls

All previous closures are preserved: capability containment for copying/embedding/destructuring/spreading/argument/return/helper-boundary exposure; constructor-chain dynamic evaluation; assignment-target mutation forms; Object/Reflect mutation invalidation; exact import provenance and local shadowing fail-closed posture; fileURLToPath entrypoint witnessing; containment/unique-temp enforcement; absolute/parent-escape rejection; dynamic-code fail-closed posture; and all prior positive-control closures.

## Validation performed on the exact patched working tree

1. `npx tsx scripts/evidence-dependency-scan.ts` exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328 — the same deliberate collector-only red state.
2. Execution witness: schema `product-evidence-dependency-scan/v22`, 471 source files, 27 non-code files, 498 total files, finding count 6.
3. Empty-directory control exits 2 after emitting non-empty witness JSON with schema `product-evidence-dependency-scan/v22` and `filesScanned: 0`.
4. Focused scanner suite: 42/42 passing, including exact v8-v21 blocker reproductions plus the v22 recursive-chain/module-identity/dynamic-capability probes above.
5. `npx tsc --noEmit` exits 0.
6. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts --max-warnings 0` exits 0.
7. `npm run scan:host-paths` exits 0: 2597 tracked files inspected.
8. `npm run scan:secrets` exits 0: 2597 tracked files inspected.
9. `node --check scripts/validation-witness.mjs` passes.
10. `git diff --check` passes for the patched source files.
11. Patch artifact is 2991 lines and `git apply --check` passes against a clean archive of the reviewed base.

## Explicit residual limitations / review boundaries

1. Capability containment remains deliberately conservative and file-wide, not scope-precise or complete cross-module runtime dataflow. Safety comes from invalidating provenance when critical objects escape approved syntactic containment or when capability construction is opaque.
2. Dynamic import policy is intentionally strict for critical capability modules and unresolved specifiers. Ordinary static literal dynamic imports of non-capability application modules remain permitted.
3. The two exact dynamic `node:fs` allowances require independent adjudication. They are not general dynamic-import approval and do not legitimize certification-consuming artifact inputs.
4. Module-object identity is handled lexically for exact same-module aliases and known global/self aliases. Arbitrary unreviewed runtime dependency mutation outside the scanned first-party validation/test surface remains outside the scanner's assurance boundary.
5. Direct static member reads are still treated as approved containment positions even when the resulting method primitive is copied, because copying an already resolved function primitive does not copy the mutable namespace container.
6. `process.env` object copying remains governed by the pre-existing environment-input fail-closed grammar rather than namespace containment; it is not treated as copying the `process` object itself.
7. Memoization cache keys remain owner-name/parameter-index based rather than declaration identity; declaration-identity keys remain future hardening.
8. Scanner self allowances remain pattern-granular but not self-hash-bound.
9. Non-code scanning remains heuristic for shell/Make/YAML, although unresolved lane/evidence-adjacent dynamic construction fails closed.
10. Security's separate UH-002 logical-or credential-literal regex gap remains outside this artifact.
11. Final exact-candidate execution, exact pack rerun, and independent re-probe remain required.
12. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `2c7d851fa36c83cbd97bb0ea074a1d9f620aed3b62e9348a2b45a6e481942a37`. Please specifically adjudicate (a) whether recursive capability-chain mutation closure satisfies canon `cd13d85d`; (b) whether duplicate exact-module alias invalidation is sound; (c) whether dynamic critical capability import/createRequire closure is acceptable with the two exact inventory-read allowances; and (d) whether any ordinary JavaScript same-object acquisition, export, recursive mutation, or copy/exposure form still permits mutation of a verified namespace while preserving a zero-finding evidence-input path. The deliberate collector red state, final collector-byte review, witness batch disposition, binding-RC provisioning freshness rule, synthetic-email canary defect, RT-G24V-01 repair, and settlement-test disposition remain certification blockers even if scanner evasion coverage passes.
