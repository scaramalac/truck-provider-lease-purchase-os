# NOE — product/evidence boundary scanner hardening v26 pre-landing proposal (2026-12-17 ~18:10 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v26-2026-12-17.patch`
- Patch sha256: `69a0bab6afd125b1aec81b1cb1379f0d97fdd85c9d84fa1d831a2be8aee88c62`
- Schema after patch: `product-evidence-dependency-scan/v26`
- Patch size: 3728 lines, LF-only
- Supersedes v25 hash `a1471cfb39d740ccbb4d1f7fd65722c1fabb868720e85c6147d4603177af7fbc`; addresses Pluto v25 canon `19adbdf0` while preserving the v24/v25 corpus-wide constructor and cross-module contamination closures

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review.

## v26 closure beyond v25

Pluto `19adbdf0` reproduced a zero-finding plain-member mutation:

```js
path.__defineGetter__('resolve', () => evil);
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

The runtime premise is correct: inherited object self-mutation methods can replace namespace member resolution even when no assignment target or reflective static primitive is present.

v26 closes the mutation-method/class boundary:

1. `__defineGetter__` and `__defineSetter__` on critical namespace objects or recursive critical namespace chains are prohibited in validation/test surfaces.
2. The prohibition applies to the mutation-method reference itself, not only direct invocation. Indirect invocation/copy shapes such as `Reflect.apply(path.__defineGetter__, ...)`, `.call(...)`, `.bind(...)`, argument passage, or container embedding therefore fail closed rather than requiring invocation-shape dataflow proof.
3. Cross-module contamination implements the same boundary corpus-wide: any occurrence in a scanned first-party helper is a critical namespace mutation finding and contaminates downstream validation/test imports.
4. Exact positive controls cover Pluto's direct `path.__defineGetter__` probe, recursive `path.posix.__defineSetter__`, `Reflect.apply`, and `.call` forms.
5. Prototype-chain mutation is preemptively closed as a capability-returning chain: `__proto__` mutation through critical namespace objects invalidates provenance corpus-wide, addressing the foreseeable require-created ordinary-object prototype surface flagged in Angel's v25 analysis.

## Validation performed

1. Exact patched clean archive scan: schema `product-evidence-dependency-scan/v26`, 471 source files, 27 non-code files, 498 total files, exit 1, exactly six findings — all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328.
2. Exact patched archive scanner suite: 45/45 passing.
3. Validated working tree focused scanner/auth suites: 50/50 passing.
4. `npx tsc --noEmit` exits 0 in exact patched archive and validated working tree.
5. Focused eslint exits 0 in exact patched archive.
6. `node --check scripts/validation-witness.mjs` passes.
7. Empty-directory control exits 2 after emitting non-empty witness JSON with schema `product-evidence-dependency-scan/v26` and `filesScanned: 0`.
8. `npm run scan:host-paths` exits 0: 2734 tracked files inspected.
9. `npm run scan:secrets` exits 0: 2734 tracked files inspected.
10. `git diff --check` passes for patched source files.
11. Patch artifact `git apply --check` passes against a clean archive of current integration canon.

## Composition interaction disclosed

The independently packaged synthetic-email sweep changes exact bytes in scanner-allowlisted e2e files (`legal-documents`/`profitability`). In a working tree containing both candidates, the scanner correctly reports the six collector findings plus three e2e allowance-hash mismatch findings (nine total). This is not a v26 regression and not a collector-byte hash refresh. Exact-line/hash allowances must be adjudicated only against final assembled batch bytes.

## Explicit residual limitations / review boundaries

1. Validation surfaces still use explicit approved-transform logic rather than a complete runtime type/model of every non-mutating builtin member. The v26 boundary closes inherited object self-mutation methods as a class; broader member whitelist minimization remains future hardening if the reviewer requires it.
2. Cross-module contamination remains conservative/syntactic rather than whole-program dataflow. Safety relies on corpus-wide fail-closed invalidation and static graph propagation.
3. Third-party package mutation outside the scanned first-party module graph remains outside this scanner's assurance boundary.
4. Nested `process.env` key arrangement, ordinary global expansion properties, and `module.exports` configuration remain arrangement-plane exceptions and explicit review objects.
5. Scanner self allowances, memoization declaration-identity hardening, non-code heuristic limits, UH-002, final collector-byte review, exact pack rerun, binding-RC provisioning freshness, RT exact binding-run evidence, and final assembled batch-byte adjudication remain separate blockers/scope items.
6. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `69a0bab6afd125b1aec81b1cb1379f0d97fdd85c9d84fa1d831a2be8aee88c62`. Please specifically adjudicate (a) whether mutation-method reference prohibition closes canon `19adbdf0`, including indirect `Reflect.apply`/`.call` forms; (b) whether any remaining ordinary JavaScript namespace self-mutation, prototype-chain mutation, or same-object constructor acquisition can preserve a zero-finding evidence-input path; and (c) whether explicit non-mutating member whitelist minimization is required before batch inclusion or acceptable as later hardening. The deliberate collector red state and all other certification blockers remain unchanged even if scanner evasion coverage passes.
