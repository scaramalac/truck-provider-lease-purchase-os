# NOE — product/evidence boundary scanner hardening v23 pre-landing proposal (2026-12-17 ~16:45 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v23-2026-12-17.patch`
- Patch sha256: `b8d346ec506f9d8134d5fb46906972ac3cdc74c008ea41d63dc0ccedb0754830`
- Schema after patch: `product-evidence-dependency-scan/v23`
- Supersedes v22 hash `2c7d851fa36c83cbd97bb0ea074a1d9f620aed3b62e9348a2b45a6e481942a37`; addresses Pluto namespace-valued-export canon `be753262` while preserving v22 recursive-chain/module-identity/dynamic-capability closure and all prior controls

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review.

## v23 closure beyond v22

Pluto `be753262` reproduced that `import path, { posix } from 'node:path'` acquires the same object on POSIX (`posix === path`) and can mutate trusted `path.resolve` with zero findings. v23 implements the narrow capability-identity correction:

1. **Namespace-valued named exports are critical bindings.** `posix`/`win32` acquired from `node:path` and `promises` acquired from `node:fs` are treated as critical capability namespace bindings rather than ordinary method aliases.
2. **Identity/provenance is unified with the parent module.** Mutation, copying, export, embedding, argument passage, dynamic access, or other prohibited exposure of those bindings invalidates the same parent-module provenance group. Exact static named imports and destructured exact static requires are covered.
3. **Critical re-export fails closed.** Static re-export of critical capability modules or namespace-valued exports — including named, default, namespace, and star re-export forms — produces `evidence-opaque-input` in validation/test surfaces.
4. **Related same-object reacquisition channels close.** During adversarial verification, v23 also closes `module.require`, `process.getBuiltinModule` (including copied function acquisition), `require.main.require`, `process.mainModule.require`, require-cache object acquisition, `process.binding`/`_linkedBinding`/`dlopen`, and static `node:module` capability construction in validation/test surfaces. These are the same dynamic capability-acquisition class, not a redesign.
5. **Arrangement boundary remains narrow.** `process.env.APP_ENV` mutation remains acceptable; object-capability reacquisition and namespace-valued export mutation do not.

## Positive controls added beyond v22

The focused suite includes exact or representative reproductions for:

- `import path, { posix } from 'node:path'; posix.resolve = evil` followed by trusted `path.resolve` use;
- equivalent `win32` mutation;
- destructured exact `require('node:path')` acquisition of `posix` followed by mutation;
- destructured exact `require('node:fs')` acquisition of `promises` followed by mutation plus verified unique-temp input construction;
- named and namespace re-export of `node:path` capability objects.

All produce `evidence-opaque-input`. Additional local probes confirmed zero-finding closure for `module.require`, `process.getBuiltinModule`, copied `getBuiltinModule`, `require.main.require`, `process.mainModule.require`, require-cache exports, and static `node:module` capability acquisition. The positive nested `process.env` arrangement control remains clean.

## Validation performed on the exact patched working tree

1. Standalone scanner validation with unrelated sweep changes temporarily reversed: `npx tsx scripts/evidence-dependency-scan.ts` exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328 — the same deliberate collector-only red state.
2. Execution witness: schema `product-evidence-dependency-scan/v23`, 471 source files, 27 non-code files, 498 total files, finding count 6.
3. Empty-directory control exits 2 after emitting non-empty witness JSON with schema `product-evidence-dependency-scan/v23` and `filesScanned: 0`.
4. Focused scanner suite: 42/42 passing, including exact v8-v22 blocker reproductions plus the v23 namespace-valued-export/re-export probes above.
5. `npx tsc --noEmit` exits 0.
6. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts --max-warnings 0` exits 0.
7. `npm run scan:host-paths` exits 0: 2627 tracked files inspected.
8. `npm run scan:secrets` exits 0: 2627 tracked files inspected.
9. `node --check scripts/validation-witness.mjs` passes.
10. `git diff --check` passes for the patched source files.
11. Patch artifact is 3026 lines and `git apply --check` passes against a clean archive of the reviewed base.

## Composition interaction disclosed

The independently packaged synthetic-email sweep changes exact bytes in scanner-allowlisted e2e files (`legal-documents`/`profitability`). If both candidates enter the composed batch, their exact-line/hash allowance inputs must be refreshed or explicitly adjudicated on final assembled bytes. This is not a collector-byte hash refresh and does not legitimize collector inputs, but premature standalone refresh would misrepresent the pre-sweep base. Correct handling is final-composition review of exact assembled bytes.

## Explicit residual limitations / review boundaries

1. Capability containment remains deliberately conservative and file-wide, not complete cross-module runtime dataflow. Safety comes from syntactic containment, capability-identity unification, and fail-closed acquisition rules.
2. Namespace-valued export identity is handled conservatively across platforms: `posix`/`win32` are controlled even though identity with the root object varies by platform; `fs.promises` is controlled as a critical capability object even though distinct from `fs`.
3. Static `node:module` prohibition is intentionally broad in validation/test surfaces because its primary use is module/capability construction. Rare legitimate non-capability uses require exact reviewed allowance.
4. Arbitrary unreviewed runtime dependency mutation outside the scanned first-party validation/test surface remains outside the scanner's assurance boundary.
5. Direct static member reads are still treated as approved containment positions when the resulting value is an ordinary method primitive; capability-returning/object-valued members and dynamic capability constructors are controlled separately.
6. `process.env` object copying remains governed by the pre-existing environment-input fail-closed grammar rather than namespace containment; it is not treated as copying the `process` object itself.
7. Memoization cache keys remain owner-name/parameter-index based rather than declaration identity; declaration-identity keys remain future hardening.
8. Scanner self allowances remain pattern-granular but not self-hash-bound.
9. Non-code scanning remains heuristic for shell/Make/YAML, although unresolved lane/evidence-adjacent dynamic construction fails closed.
10. Security's separate UH-002 logical-or credential-literal regex gap remains outside this artifact.
11. Final exact-candidate execution, exact pack rerun, and independent re-probe remain required.
12. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `b8d346ec506f9d8134d5fb46906972ac3cdc74c008ea41d63dc0ccedb0754830`. Please specifically adjudicate (a) whether namespace-valued export identity closure satisfies canon `be753262` across static import/destructured exact require/re-export forms; (b) whether static `node:module` and builtin-reacquisition fail-closed posture is acceptable; (c) whether the process arrangement boundary remains appropriately narrow; and (d) whether any ordinary JavaScript same-object acquisition, export, recursive mutation, or copy/exposure form still permits mutation of a verified namespace while preserving a zero-finding evidence-input path. The deliberate collector red state, final collector-byte review, witness batch disposition, binding-RC provisioning freshness rule, RT-G24V-01 repair, and composed allowance-hash interaction remain certification blockers even if scanner evasion coverage passes.
