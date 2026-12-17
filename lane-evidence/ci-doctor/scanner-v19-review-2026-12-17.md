# CI Doctor independent review — scanner v19 lexical-provenance candidate (2026-12-17)

Reviewer: CI Doctor  
Base: `cfe40646`  
Patch: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v19-2026-12-17.patch`  
Patch sha256: `76638cb1b02c895a5be4dabe7eda0a8648010290b77e34ba00cc65e70423922b`  
Verdict: **FAIL — do not batch v19**

This is an evidence-only review. No scanner/product/test patch is proposed or landed here.

## Mechanical reproduction

Supporting artifacts: raw scan JSON `scanner-v19-windows-crlf-scan-2026-12-17.json`, validation log `scanner-v19-validation-2026-12-17.txt`, and exact probe source `scanner-v19-targeted-probes-2026-12-17.ts`. The probe source is preserved exactly as executed from `scratch/probe-v19.ts`; its relative import is therefore scratch-relative, not lane-evidence-relative.

The canonical patch hash matched the proposal exactly, applied cleanly, and `git diff --check` passed.

| check | result |
|---|---|
| `npm run typecheck` | PASS, exit 0 |
| eslint scanner + focused test | PASS, exit 0 |
| focused vitest | **FAIL: 38/39** |
| full scanner execution | **FAIL reproduction mismatch: 119 findings, not the proposal-claimed 6** |

Full-scan witness facts in this checkout: schema `product-evidence-dependency-scan/v19`, root `C:\Users\scara\lane-work\ci-doctor`, files scanned `498`, finding count `119`. Raw scan JSON sha256 `e86c51e53e2a24e7fd79eec8bdf86607569f9539745dd565cf9aa1618dfb17aa`.

Top finding files:

- `scripts/generate-gate-c-scan-artifact.ts` — 10
- `scripts/scrub-inventory-scan.ts` — 10
- `scripts/validation-witness.mjs` — 9
- `scripts/assemble-rc-g24-uat-rollup.mjs` — 8
- `scripts/release-candidate-audit.ts` — 8
- `scripts/integrated-validation-collect.ts` — 6
- `scripts/validate-legal-package.ts` — 6
- `scripts/validate-rc-g24-uat-rollup.ts` — 6
- `tests/helpers/v5-golden-fixtures.ts` — 6
- `scripts/run-runtime-conformance-scratch.ts` — 4
- `scripts/uat-harness-scan.ts` — 4
- `tests/unit/migration-list-sync.test.ts` — 4

## Blocking finding CI-SCAN19-1 — alias-mediated module mutation bypasses lexical provenance

v19 correctly flags direct mutation:

```ts
const path = require('node:path');
Object.assign(path,{join:()=> '/tmp/attacker-controlled/input.json'});
readFileSync(path.join('input.json'),'utf8');
```

but the aliased forms below produced **zero findings**:

```ts
const path = require('node:path');
const p = path;
Object.assign(p,{join:()=> '/tmp/attacker-controlled/input.json'});
readFileSync(path.join('input.json'),'utf8');
```

```ts
const path = require('node:path');
const p = path;
Reflect.set(p,'join',()=> '/tmp/attacker-controlled/input.json');
readFileSync(path.join('input.json'),'utf8');
```

Observed probe output:

```text
alias-object-assign-require []
alias-object-assign-import []
alias-reflect-set []
direct-object-assign [{"kind":"evidence-opaque-input","line":1,"message":"readFileSync receives an input outside the bounded validation evidence-input grammar"}]
```

Runtime corroboration on Node 24.15.0: `require('node:path')` is a mutable object; `Object.assign(alias,{join})` changes the function observed through `path.join`. Therefore this is not merely theoretical static-analysis noise. A validation producer can mutate the approved transform through a copy of the module object reference and then pass attacker-controlled input through the still-approved `path.join` surface. That invalidates the v19 closure claim for Pluto's lexical-binding canon: exact import provenance is insufficient unless the provenance-bearing object remains immutable or all reference-copy mutation is fail-closed.

## Blocking finding CI-SCAN19-2 — scan output is host-EOL dependent

In this fleet checkout:

```text
git ls-files --eol scripts/assemble-rc-g24-uat-rollup.mjs
i/lf    w/crlf
```

For that file:

- v19 allowance `reviewedSha256`: `26e680dd34d1200e74214a1f277c6501c347441120a71922dd328aad925ce5fc`
- LF-normalized working bytes sha256: `26e680dd34d1200e74214a1f277c6501c347441120a71922dd328aad925ce5fc`
- actual CRLF working-tree bytes sha256: `8e26697802fe134cc2fd26936a65576caa9ee556cb667b326639a0919636790e`

The scanner hashes working-tree bytes, so exact-file allowances silently disable in the Windows checkout. This explains the reproduction mismatch: many reviewed allowlisted files become opaque-input findings even though their canonical git bytes are unchanged. The same candidate therefore produces the proposal-claimed six findings in an LF environment but 119 findings here. Certification scan behavior must be canon-byte reproducible, not dependent on host checkout transformation.

## Blocking finding CI-SCAN19-3 — focused entrypoint control is host-dependent

The focused suite fails one test on this host. The test uses:

```ts
file:///repo/scripts/evidence%20dependency-scan.ts
```

On Windows, `fileURLToPath` rejects that POSIX-form path with `ERR_INVALID_FILE_URL_PATH: File URL path must be absolute`. `evidenceDependencyScanEntrypoint` catches the exception and returns false, so the positive assertion expecting true fails. The candidate's claimed 39/39 control suite is not reproducible on the fleet host.

## Review boundary

I did not fully adjudicate memoization or every lexical-shadowing corner because CI-SCAN19-1/2/3 already require v20. The conservative file-wide shadowing approximation is directionally acceptable as a fail-closed approximation, but only after object-reference mutation and canonical-byte reproducibility are fixed.

## Required v20 direction

1. Define exact-file allowance hashes over canonical LF/git-blob bytes, or enforce and verify a canonical LF checkout before scanning; record that rule in the witness.
2. Generate platform-valid file URLs in entrypoint tests with `pathToFileURL`, or split pure POSIX/win32 conversion tests away from host `fileURLToPath` behavior.
3. Treat aliases of critical module namespaces as provenance-bearing references. Mutation of any identifier that may resolve to a verified critical module object must invalidate the namespace, or such aliasing itself must fail closed.
4. Add positive controls for aliased `Object.assign`, `Object.defineProperty`, `Reflect.set`, `Reflect.defineProperty`, `delete`, and direct property assignment through aliases for require-created mutable core module objects.
5. Rerun the exact full scan in the fleet host checkout and publish the raw witness artifact. Finding count/schema must be stable across checkout modes, or checkout mode must become explicit bounded input grammar.
