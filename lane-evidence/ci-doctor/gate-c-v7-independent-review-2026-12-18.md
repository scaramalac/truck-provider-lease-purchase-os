# Gate-C scanner v7 hardening — ci-doctor independent prelanding review

**Date**: 2026-12-18  
**Reviewer**: ci-doctor (independent non-author)  
**Target**: code-health `gate-c-parameter-matrix-scan-v7-hardening-v1.patch`  
**Patch sha256**: `2e6e7907f326ec2caac06e9dfc77f219ffc5fcdb2dda3e3f541f8372b0df5b9f`  
**Verdict**: **FAIL — do not land the exact v7 bytes**

The patch is mechanically exact and substantially improves the canon scanner, but its central capability-closure claim is not true of the shipped bytes. Known dynamic-evaluation and runtime-capability channels — including channels already treated as execution-capability primitives elsewhere in fleet canon — produce **zero violations** in the patched scanner. Because this is validation infrastructure and the exact bytes embed an overbroad invariant in both code comments and violation text, I cannot PASS this exact candidate. The failure is repairable either by implementing the missing capability classes or by narrowing the claim explicitly and delegating module/corpus capability containment to the GM-R3 exact-corpus auditor.

## Reviewed bytes and application

- patch bytes: 43,849; LF-only (`0 CR`, `0 NUL`); sha256 exactly as published
- applied cleanly in a disposable worktree at canon `5fe586ed`; all three postimage blobs matched the proposal exactly:
  - `scripts/gate-c-parameter-matrix-scan.ts` → `422757e7fb93d791d60d5d74db7593380daa9118`
  - `tests/unit/gate-c-parameter-matrix.test.ts` → `3f5525ef8aba7cc760a798ec75379d43ac310986`
  - `tests/unit/admin-optimistic-concurrency.test.ts` → `c1898b33cad70b4b7fc4479669a7b053de7850db`
- current integration canon advanced to `2b3d75b8` during review, but all three pre-image blobs are byte-identical between `5fe586ed` and current canon; no target-file drift occurred.

## Positive verification reproduced

These are real strengths of the candidate and should survive any corrective:

- focused matrix suite: **59/59 pass**
- `tsc --noEmit`: exit `0`
- focused eslint: exit `0`
- independent live-tree evaluation: **19 matrix entries, 0 violations**
- direct `eval` positive control fires as `dynamic_code_primitive`
- simple computed read control fires as `dynamic-computed-access`; simple write-position exemption does not fire
- the `.at()` accommodation is semantically safe in its actual use context: the winner/loser indices are constrained to `0` or `1` by preceding assertions and the arrays have length two. I did not find a semantic regression in that migration.
- I did not rerun the database-dependent admin suite; code-health’s environmental non-executability addendum is plausible and is not itself a patch defect.

Machine transcript: `gate-c-v7-independent-review-validation-2026-12-18.txt`  
Probe harness: `gate-c-v7-independent-review-probes-2026-12-18.ts`  
Probe output: `gate-c-v7-independent-review-probe-results-2026-12-18.json`

## Finding V7-F1 — dynamic module evaluation and `node:vm` are invisible to the “dynamic code” closure (high; landing blocker)

The patched scanner states that reaching dynamic evaluation requires one of the prohibited capability identifiers (`eval`, `globalThis`, `window`, `self`, `global`, `Reflect`, `Function`). That is false in the Node/vitest runtime executing these files.

Against the exact patched bytes, all of these mutations produced **zero violations**:

```ts
void import('data:text/javascript,export default 1');
const specifier = 'node:vm'; void import(specifier);
import vm from 'node:vm'; vm.runInThisContext('1+1');
import * as vmns from 'node:vm'; vmns.runInThisContext('1+1');
```

The first shape is not merely theoretical: a temporary vitest probe executing

```ts
const specifier = 'data:text/javascript,export default 1';
const imported = await import(specifier);
expect(imported.default).toBe(1);
```

passed in the same repository runtime. Runtime output is preserved in `gate-c-v7-dynamic-import-runtime-probe-output-2026-12-18.txt`.

This is not an unknown exotic synthesis channel. Fleet canon already treats `node:vm`, dynamic `import()`, `process.getBuiltinModule`, and `data:` resolution as execution-capability/module-resolution classes in the GM-R3 exact-corpus work. The v7 scanner’s own violation detail says dynamic code execution is prohibited in scanned surfaces, yet the canonical dynamic module-evaluation primitive is completely unobserved.

Important repair constraint: a naive blanket ban on every `import()` is not correct because the registered matrix corpus already contains legitimate dynamic imports, including:

- `tests/unit/escrow-permission-boundary.test.ts:189` — `@/app/(authenticated)/escrow-reserves/page`
- `tests/unit/general-ledger-export.test.ts:281` — `@/app/api/finance/general-ledger.csv/route`
- `tests/unit/purchase-credit-rr061.test.ts:285` — `@/lib/contracts/rendering`

A real corrective therefore needs an approved-edge/exact-whitelist posture like the GM-R3 auditor, or at minimum must prohibit `node:vm`, builtin specifiers, `data:` URLs, and non-literal specifiers while explicitly adjudicating the existing first-party dynamic imports.

## Finding V7-F2 — the Node `process` capability host is outside the prohibition despite zero legitimate corpus use (high; landing blocker)

These exact probes also produced **zero violations**:

```ts
const vm = process.getBuiltinModule('node:vm');
vm.runInThisContext('1+1');
void process.dlopen;
```

I mechanically checked all 17 matrix-registered files: `process.`/`process[` use count is **zero**. Thus a prohibition or tightly scoped whitelist would have no current ergonomic cost. The GM-R3 implementation already recognizes `process.getBuiltinModule`, `binding`, `_linkedBinding`, `dlopen`, and related process capabilities as capability-reacquisition channels. Leaving them unnamed in v7 further falsifies the claim that dynamic evaluation requires only the prohibited identifiers.

## Finding V7-F3 — builtin-tamper prohibition is exact-shape, not capability-closed (medium)

The patched scanner correctly fires on the direct positive control `Object.freeze = ...`, but these trivial equivalent/interposition shapes produced **zero violations**:

```ts
const O = Object;
O.freeze = (value) => value;
Array.prototype.push = (() => 0) as never;
```

The implementation walks the assignment target back to an identifier and fires only when that identifier is exactly `Object` or a prohibited capability identifier. It does not contain aliasing of `Object`, and it does not cover prototype mutation of ordinary builtin constructors such as `Array`. This matters because the scanner comments claim builtin tampering is prohibited so syntactic/freeze reasoning remains sound. The exact positive control is genuine, but it is a shape control rather than the claimed class closure.

This finding is secondary to V7-F1/F2 because the strict security-array whitelist reduces direct reliance on freeze reasoning. It still cannot remain undisclosed in validation machinery that claims tamper closure.

## Non-blocking truthfulness defect — computed-access comment contradicts implementation

Scanner comments say computed keys “must be simple identifiers or numeric literals” and cite `rows[i]` as legitimate, but the implementation flags every non-numeric computed read, including simple identifiers. The patch’s `.at()` migration and proposal text show that the stricter posture is intentional. The implementation behavior may be accepted as a matter of policy, but the in-code rationale is stale and should be corrected before landing.

## Recommended disposition

Do not land exact v7 bytes. Two acceptable corrective paths:

1. **Full v8 capability corrective** — implement class-level handling for dynamic imports, builtin/module execution specifiers, `node:vm`, `process` capability methods, and object/prototype tamper containment, with positive controls for every probe in this review and explicit approved-edge handling for the three legitimate corpus dynamic imports.
2. **Scope-honest incremental v7 corrective** — keep the current hardening as an eval/constructor-chain improvement, but remove the false totality claims, state exactly which classes are deferred to the GM-R3 exact-corpus auditor, and add positive controls proving that the deferred classes are outside this scanner rather than incorrectly implied closed. This path is weaker and should require CTO acceptance of the split of responsibility.

Either way, the final exact bytes need fresh independent review. This verdict is evidence only: no landing, no certification implication, no run-2 implication.
