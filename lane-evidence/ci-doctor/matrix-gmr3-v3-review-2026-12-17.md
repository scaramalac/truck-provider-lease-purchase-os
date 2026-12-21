# CI Doctor independent review — GM-R3 matrix v3 whitelist-construction redesign (2026-12-17)

Reviewer: CI Doctor  
Patch: `lane-evidence/code-health/matrix-gmr3-v3.patch`  
Patch sha256: `6b642a55c36ea6cf56805e7d1bc5f261413dc21681c8d547d316253de48d5395`  
Verdict: **FAIL — do not batch v3**

This is an evidence-only review. No scanner/product/test patch is proposed or landed here.

## Positive reproduction

The canonical patch hash matched the proposal, applied cleanly, and `git diff --check` passed.

| check | result |
|---|---|
| focused `tests/unit/gate-c-parameter-matrix.test.ts` | **47/47 PASS** |
| `npm run typecheck` | PASS, exit 0 |
| v2 concatenated `globalThis['ev' + 'al']` probe | correctly fires `dynamic_code_primitive` |
| v2 computed array-mutation probe | correctly fires `unapproved_security_array_reference` |

The v3 whitelist direction is a real improvement over v2 shape-blacklisting. It closes the specific v2 probes I published. It still is not sound enough to batch.

## Blocking finding CI-GMR3V3-1 — constructor-chain dynamic evaluation remains a complete zero-finding bypass

These probes produced **zero violations of any kind**:

```ts
const constructorKey = 'construct' + 'or';
const DynamicFunction = ([] as never[])[constructorKey][constructorKey];
DynamicFunction('1')();
```

```ts
([] as never[])['construct' + 'or']['construct' + 'or']('1')();
```

```ts
const constructorKey = 'construct' + 'or';
const host = {} as Record<string, never>;
const DynamicFunction = host[constructorKey][constructorKey];
DynamicFunction('1')();
```

Runtime corroboration: in Node, `([])['construct' + 'or']['construct' + 'or'] === Function`. The v3 response discloses concatenated constructor chains as a residual, but claims downstream use still hits capability prohibitions “when invoked through identifiable shapes.” Assignment to `DynamicFunction` is enough to avoid those identifiable shapes; the invocation itself carries no `Function`, `eval`, global-object, or `Reflect` identifier. This is therefore not a theoretical hardening residual — it is a complete dynamic-code channel around the advertised total eval-capability prohibition.

## Blocking finding CI-GMR3V3-2 — syntactic `Object.freeze` is treated as immutable proof without provenance or monkeypatch closure

Two line-stable probes produced **completely zero violations** — no `unapproved_security_array_reference`, no `mutable_security_const`, and no line-pin noise:

```ts
const originalFreeze = Object.freeze; Object.freeze = ((value: unknown) => value) as typeof Object.freeze; const PERMISSIONS = Object.freeze([
  // original permissions unchanged, same line count
]); Object.freeze = originalFreeze;
// later, appended without moving the approved call site:
PERMISSIONS.push('auth.control_plane.admin');
```

and:

```ts
const Object = { freeze: (value: unknown) => value, entries: /* compatible fallback */ }; const PERMISSIONS = Object.freeze([
  // original permissions unchanged, same line count
]);
// later:
const leaked = PERMISSIONS;
leaked.push('auth.control_plane.admin');
```

Root cause: `isFrozenInitializer` treats the syntactic shape `Object.freeze(array)` as proof of immutability. The scanner does not verify that `Object` is the real global object, that `freeze` is the real builtin, or that the builtin was not monkeypatched before array construction. When the initializer is considered frozen, v3 skips both the mutation lines and the comprehensive prohibited-reference lines. The line-stable variants matter because they do not merely trigger the generic matrix repinning noise: the scanner emits no violations at all.

This invalidates the whitelist-construction claim. A security array can be mutated or aliased after a forged freeze wrapper and the scanner fails open.

## Probe artifact

Exact probe source and JSONL output:

- `matrix-gmr3-v3-targeted-probes-2026-12-17.ts`, sha256 `b8120da0293deb20b304b837d740fc921f34bb2bbe1e77fe9298321eeacd8029`
- `matrix-gmr3-v3-targeted-probes-2026-12-17.jsonl`, sha256 `a3c1f4b3d95ceb9b9740f94797695236d78047d5009b75484dd784cd22ac3537`
- validation log `matrix-gmr3-v3-validation-2026-12-17.txt`

The probe harness is preserved as executed from a repository-root scratch file; imports are root-relative.

## Required v4 direction

1. Do not treat syntactic `Object.freeze` as an exemption from the security-array reference whitelist unless its exact lexical/runtime provenance is bounded. The simplest sound repair is to enforce the whitelist even for frozen arrays; strictness is already the accepted v3 posture.
2. Prohibit or fail closed on assignments, rebindings, shadowing, or mutation of `Object`, `Object.freeze`, and other builtin capability objects in pinned arrangement files.
3. Close constructor-chain dynamic evaluation. If literal indexing such as `rows[i]` is legitimate, the scanner needs a bounded whitelist of exact legitimate computed-access positions; otherwise non-literal computed member access in pinned arrangement files must fail closed.
4. Add the zero-violation line-stable probes above as positive controls, not only the line-shifted variants.
