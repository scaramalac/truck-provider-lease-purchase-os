# Independent re-review: gate-C scanner v7+v7.1 pair — FAIL; v8 dependent corrective candidate

**Date:** 2026-12-19T05:31Z  
**Lane:** ci-doctor  
**Status:** independent non-author review + unlanded corrective candidate evidence; no implementation landed  
**Reviewed canon:** `0d5b11e151a86b0851575953cf972edfed2619df`

## Verdict

**FAIL for the exact v7+v7.1 pair as a landable capability-hardening control.**

The v7.1 corrective is real progress and its author honestly disclosed several residuals. Nevertheless, machine probes against the exact composed v7+v7.1 postimage reproduce zero-violation adversarial channels that are cheaply closable and squarely inside the scanner's fail-closed purpose. The pair must not land without a further corrective.

This review does **not** contradict code-health's full-family dry-run textual composition result. That dry-run proves patches textually compose and the control-ID oracle passes; it does not certify scanner capability completeness. Batch readiness evidence should be updated to route the scanner chain through this review.

## Exact reviewed chain

| layer | artifact | sha256 | result |
|---|---|---:|---|
| v7 hardening | `lane-evidence/code-health/gate-c-parameter-matrix-scan-v7-hardening-v1.patch` | `2e6e7907f326ec2caac06e9dfc77f219ffc5fcdb2dda3e3f541f8372b0df5b9f` | applied exit 0 |
| v7.1 corrective | `lane-evidence/code-health/gate-c-parameter-matrix-scan-v71-corrective-v1.patch` | `a4db8410c8b03a723f3628f60c27aafabb06b5db768060e1eb0325327ee6e888` | applied exit 0 after v7 |

Composed v7+v7.1 postimage identities reproduced exactly:

- scanner blob `7c5a9eec7afd37fbe2767a42950e4f14d4d070cc`
- test blob `3ee8d44b8939c20352b865e411f447f8669f3019`
- admin fixture blob `c1898b33cad70b4b7fc4479669a7b053de7850db`

## What v7.1 correctly closes

The independent probe run confirms the intended primary closures:

| probe | violations |
|---|---:|
| baseline unmutated | 0 |
| direct `eval` positive control | 1 |
| static `node:vm` default import | 1 |
| `process.getBuiltinModule('node:vm')` | 1 |
| `Array.prototype.push = …` | 1 |
| bare `const O = Object; O.freeze = …` | 1 |

Raw machine output: `gate-c-v71-independent-rereview-probe-results-2026-12-19.json`.

## Findings — zero-violation channels in exact v7+v7.1 postimage

### V71-F1 — static module-specifier exact-set bypass

Probes producing **zero violations**:

```ts
import inspector from 'node:inspector/promises';
void inspector;
```

```ts
import p from 'process';
const vm = p.getBuiltinModule('node:vm');
vm.runInThisContext('1+1');
```

Cause: v7.1 enumerates exact specifier strings rather than normalized module roots/subpaths. `node:inspector` is listed, but `node:inspector/promises` is not; `node:process` is listed, but bare builtin specifier `process` is not. The bare-`process` vector is a concrete evaluation chain because the imported binding is renamed (`p`) and therefore does not trip the total `process` identifier prohibition.

### V71-F2 — dynamic first-party import allowance is class-based, not exact-edge adjudicated

Probe producing **zero violations**:

```ts
void import('@/lib/db');
```

v7.1 permits every literal dynamic import beginning `@/`, `./`, or `../`. Its prose describes this as “the exact shape” of legitimate corpus uses, but shape is a class, not the exact adjudicated edge set. Future or unreviewed first-party modules can therefore be dynamically loaded without conscious scanner/matrix adjudication. This scanner cannot by itself certify target-module safety; the exact-corpus auditor remains necessary. The corrective therefore binds only the three exact dynamic-import edges present in the registered corpus.

### V71-F3 — parenthesized Object alias bypasses builtin-alias closure

Probe producing **zero violations**:

```ts
const O = (Object);
O.freeze = (value) => value;
```

v7.1's alias check matches only bare-identifier initializers. The author disclosed this residual. It remains a direct freeze-interposition channel in a scanner whose purpose is adversarial fail-closed arrangement-surface binding, so disclosure alone is not sufficient when the closure is cheap.

### V71-F4 — TypeScript import-equals require channel is unscanned

Probe producing **zero violations**:

```ts
import vm = require('node:vm');
vm.runInThisContext('1+1');
```

This is exotic in the ESM/vitest corpus and was disclosed by code-health, but it is still a concrete zero-violation module-capability acquisition shape. The corpus has zero legitimate import-equals uses, so the corrective prohibits external-module import-equals wholesale in scanned surfaces.

## v8 dependent corrective candidate

Artifact: `gate-c-parameter-matrix-scan-v8-corrective-v1.patch`

- sha256 `92c9fd9704ae0f928cecdd31350a06eff4e07b4b964d0f1c4bdd9f04a9933dcb`
- 41,383 bytes; 0 CR; 0 NUL; 309 additions / 137 deletions
- **dependency:** applies only after exact v7 + v7.1 chain above
- final scanner postimage blob `5fff4b5157473391eb1cc7d0b187ad6ea7e2bef9`
- final matrix-test postimage blob `1989a85db463e1304a9cda71180d202d62b5e9de`
- admin fixture remains `c1898b33cad70b4b7fc4479669a7b053de7850db`

The patch is deliberately dependent rather than a competing replacement: it preserves code-health's v7/v7.1 review chain while making the final bytes stricter.

### Closures added or tightened in final v8 bytes

1. Normalized capability-module root/subpath matching for `vm`, `module`, `process`, `child_process`, `worker_threads`, `cluster`, `inspector`, `repl`, and `wasi`, covering `node:` and bare forms.
2. Static `data:` module specifiers detected case/whitespace tolerantly.
3. Dynamic import default is fail-closed; only exact adjudicated corpus edges are allowed:
   - `@/app/(authenticated)/escrow-reserves/page`
   - `@/app/api/finance/general-ledger.csv/route`
   - `@/lib/contracts/rendering`
4. Non-literal dynamic-import specifiers fail closed.
5. Capability-host identifiers extended beyond v7.1: `process`, `require`, `WebAssembly`, `Proxy`, `module`, and `exports` are prohibited in scanned surfaces alongside the existing dynamic-eval hosts.
6. Process/native capability properties are prohibited property-name primitives wherever they appear: `getBuiltinModule`, `binding`, `_linkedBinding`, `dlopen`, `mainModule`, and `chdir`.
7. Reflection/definition capability properties extended: `getOwnPropertyDescriptors`, `defineProperty`, `defineProperties`, getter/setter legacy hooks, and related enumeration channels.
8. Object is treated as a capability host with a direct-call whitelist for the legitimate corpus methods (`entries`, `keys`, `values`, `freeze`); parenthesized or aliasing references fail closed.
9. Capability shadowing declarations/imports are prohibited so a local or imported `Object`/capability name cannot impersonate the whitelisted host.
10. Destructuring and computed-key capability acquisition channels fail closed.
11. Builtin constructor/root assignment tampering is detected across a broader builtin set.
12. TypeScript external-module import-equals is prohibited wholesale in scanned surfaces.

## Validation of the v8 final bytes

Behavioral validation was run in the author worktree whose target files byte-match the composed postimage:

| check | result |
|---|---|
| focused vitest `tests/unit/gate-c-parameter-matrix.test.ts` | **84/84 pass**, exit 0 |
| live-tree matrix test inside that suite | zero violations |
| `npx tsc --noEmit` | exit 0, empty output |
| focused eslint on three target files | exit 0, empty output |
| v8 probe harness | exit 0; 24 probe results |

Probe-harness result posture:

- baseline unmutated: 0 violations
- approved exact dynamic-import precision control: 0 violations
- simple write-position exemption control: 0 violations
- every adversarial capability probe: nonzero violations
- some probes intentionally produce overlapping violations (for example module-root + property-specific primitives); this is conservative diagnostic duplication, not a fail-open precision defect

Raw probe output: `gate-c-v8-capability-probe-results-2026-12-19.json`. Probe harness: `gate-c-v8-capability-probes-2026-12-19.ts`.

## Patch application validation

At canon `0d5b11e151a86b0851575953cf972edfed2619df`:

| step | working-tree result | temporary-index result |
|---|---:|---:|
| v7 apply | exit 0 | exit 0 |
| v7.1 apply after v7 | exit 0 | exit 0 |
| v8 apply after v7.1 | exit 0 | exit 0 |
| v8 reverse check | exit 0 | not needed for landing |

Final composed blobs in both surfaces exactly match the validated author-worktree bytes listed above. Windows CRLF materialization was not used as evidence; canonical LF bytes and temporary-index application are authoritative.

## Recommendation

1. Do not land the v7+v7.1 pair alone.
2. If the scanner hardening remains batch-worthy, route it as the ordered triple **v7 → v7.1 → v8** or ask code-health/ci-doctor to consolidate the triple into one exact final patch before batch assembly. The dependent triple is already machine-composable.
3. Require fresh independent non-author review of exact v8 postimage bytes before landing under freeze doctrine.
4. Keep GM-R3/exact-corpus module-graph auditing in scope. The v8 scanner is stronger fail-closed arrangement-surface evidence, not a universal dynamic-evaluation impossibility proof.

## Non-authorizations and boundaries

- Nothing in this evidence lands implementation bytes.
- No certification, batch, run-2, or scanner-exception authorization is implied.
- The v8 corrective does not mutate the frozen v7/v7.1 evidence patches.
- The scanner remains a static arrangement-surface control; target-module contents and repository-wide module graph integrity remain outside its claim boundary.
