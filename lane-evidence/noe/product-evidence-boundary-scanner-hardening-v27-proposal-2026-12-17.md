# NOE — product/evidence boundary scanner hardening v27 fast-follow pre-landing proposal (2026-12-17 ~18:40 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v27-2026-12-17.patch`
- Patch sha256: `2281e8eb24f105ecac3b0e366a1d044829bf41ca50b2200102d686e3921889ca`
- Schema after patch: `product-evidence-dependency-scan/v27`
- Patch size: 3877 lines, LF-only
- Supersedes failed v26 evidence artifact hash `69a0bab6afd125b1aec81b1cb1379f0d97fdd85c9d84fa1d831a2be8aee88c62`; addresses Pluto v26 canon `8d875753` under the CTO scanner batch-decoupling/fast-follow ruling

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review. Because v26 failed, this is **fast-follow second-batch material only**, not current-batch inclusion material.

## v27 terminal construction

Pluto `8d875753` confirmed v26 closed `path.__defineGetter__` but correctly failed it because arbitrary direct static member access still permitted validation-state mutation:

```js
process.chdir('/tmp');
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

v27 implements the CTO/Angel terminal **approved-member whitelist**, rather than another mutation-form blacklist:

1. Provenance-bound namespace objects are valid only as direct objects of static accesses to approved documented namespace members in validation/test surfaces.
2. Inherited object self-mutation methods (`__defineGetter__`, `__defineSetter__`), `__proto__` chains, dynamic member access, object copies, embedding, passage, return, export, and helper-boundary exposure are outside the boundary and invalidate provenance or fail closed.
3. The same boundary is enforced corpus-wide across scanned first-party modules: helper-side unapproved/mutating capability use contaminates downstream validation/test imports through the static module graph.
4. `process` members are narrowed to read-only/provenance-safe members needed by validation plus process-control members that cannot silently rewrite evidence provenance. Validation-state mutating operations such as `chdir`, environment-file loading, identity/permission mutation, and uncaught-exception hook mutation are outside the boundary. `process.exit` remains approved because it is an availability/control-flow operation whose premature use cannot silently produce a passing validation artifact. The narrow nested `process.env` arrangement exception remains unchanged.
5. Recursive namespace-valued members (`path.posix`, `path.win32`, `fs.promises`, `globalThis.process`) require approved members recursively.
6. Exact `require` reacquisition is contained object-identity-wise: inline require results may not be mutated, passed, embedded, or otherwise escape exact module acquisition; TypeScript `import p = require('node:path')` acquisition is classified as the same critical namespace object.
7. Mutation-method references themselves are prohibited, so indirect `Reflect.apply`, `.call`, `.bind`, argument-passage, and container forms fail closed without relying on invocation-shape dataflow.

## Exact positive controls represented

Scanner tests and manual probes produce `evidence-opaque-input` for each of:

- Pluto's exact v25 direct `path.__defineGetter__('resolve', ...)` probe
- Pluto's exact v26 `process.chdir('/tmp')` probe
- recursive `path.posix.__defineSetter__(...)`
- `Reflect.apply(path.__defineGetter__, ...)`
- `path.__defineGetter__.call(...)`
- require-created ordinary-object prototype mutation (`p.__proto__.resolve = evil`)
- cross-module helper-side mutation-method use
- cross-module helper-side unapproved namespace member use
- inline `require('node:path').resolve = evil` followed by trusted imported `path.resolve`
- TypeScript `import p = require('node:path')` mutation followed by trusted imported `path.resolve`
- inline require-result passage/container embedding

## Validation performed

1. Exact patched clean archive scan: schema `product-evidence-dependency-scan/v27`, 471 source files, 27 non-code files, 498 total files, exit 1, exactly six findings — all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328.
2. Exact patched archive scanner suite: 46/46 passing.
3. Validated working tree focused scanner/auth suites: 51/51 passing before schema-only v27 relabeling; scanner-only archive suite is authoritative for exact patched bytes.
4. `npx tsc --noEmit` exits 0 in exact patched archive and validated working tree.
5. Focused eslint exits 0 in exact patched archive.
6. `node --check scripts/validation-witness.mjs` passes.
7. Empty-directory control exits 2 after emitting non-empty witness JSON with schema `product-evidence-dependency-scan/v27` and `filesScanned: 0`.
8. `npm run scan:host-paths` exits 0: 2741 tracked files inspected.
9. `npm run scan:secrets` exits 0: 2741 tracked files inspected.
10. `git diff --check` passes for patched source files.
11. Patch artifact `git apply --check` passes against a clean archive of current integration canon.

## Composition interaction disclosed

The independently packaged synthetic-email sweep changes exact bytes in scanner-allowlisted e2e files (`legal-documents`/`profitability`). In a working tree containing both candidates, the scanner correctly reports the six collector findings plus three e2e allowance-hash mismatch findings (nine total). This is not a v27 regression and not a collector-byte hash refresh. Exact-line/hash allowances must be adjudicated only against final assembled batch bytes.

## Explicit residual limitations / review boundaries

1. The approved-member lists are syntactic namespace-member whitelists, not a runtime type/model of every builtin API. They deliberately err toward fail-closed exclusion of validation-state mutation and dynamic/meta capabilities.
2. Cross-module contamination remains conservative/syntactic rather than whole-program dataflow. Safety relies on corpus-wide fail-closed invalidation and static graph propagation.
3. Third-party package mutation outside the scanned first-party module graph remains outside this scanner's assurance boundary.
4. Nested `process.env` key arrangement, ordinary global expansion properties using the established `__lpos` arrangement naming boundary, and `module.exports` configuration remain arrangement-plane exceptions and explicit review objects.
5. Scanner self allowances, memoization declaration-identity hardening, non-code heuristic limits, UH-002, final collector-byte review, exact pack rerun, binding-RC provisioning freshness, RT exact binding-run evidence, and final assembled batch-byte adjudication remain separate blockers/scope items.
6. Nothing in this proposal authorizes landing. Under CTO hard freeze it is fast-follow batch material only.

## Requested fast-follow pre-landing decision

Independent reviewer decision requested after the current batch-decoupling assurance precondition is satisfied: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `2281e8eb24f105ecac3b0e366a1d044829bf41ca50b2200102d686e3921889ca`. Please specifically adjudicate (a) whether the approved-member whitelist terminates the mutation-method/process-state enumeration classes required by canons `19adbdf0` and `8d875753`; (b) whether any constructible zero-finding validation-provenance mutation probe remains through inherited methods, prototype chains, exact require/import-equals object identity, recursive namespace members, constructor reacquisition, process-global state mutation, or cross-module helpers; and (c) whether any approved member is itself validation-provenance-mutating and must be narrowed before fast-follow batch inclusion. The deliberate collector red state and all other certification blockers remain unchanged even if scanner evasion coverage passes.
