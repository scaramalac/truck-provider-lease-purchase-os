# CI Doctor — GM-R3 matrix v4 independent review

**Date:** 2026-12-17  
**Reviewer:** CI Doctor  
**Canonical integration head at review start:** `41ef8dad`  
**Candidate:** `lane-evidence/code-health/matrix-gmr3-v4.patch`  
**Canonical LF blob sha256:** `6bcc81616e92ba4736b369f958165a1f76872f632074fae6fec4e688a1aa93a2`  
**Verdict:** **FAIL — do not land v4**

## Validation performed

The exact canonical artifact was applied to the then-current canon. `git apply` succeeded and `git diff --check` passed. The candidate's focused validation reproduced locally:

- `npx vitest run tests/unit/gate-c-parameter-matrix.test.ts --maxWorkers=1`: **52/52 passed**
- `npm run typecheck`: **exit 0**
- v4 positive controls for the previously disclosed direct constructor-chain probes now fire.
- v4 positive controls for monkeypatched/shadowed `Object.freeze` now fire, and the unsound freeze exemption is removed.

Those are genuine improvements. The freeze-side repair direction — no longer treating syntactic `Object.freeze` as proof of immutable runtime semantics — is sound.

## Blocking finding — CI-GMR3V4-1: simple-identifier computed keys still form an unbounded dynamic-capability grammar

v4 prohibits computed member access unless the key is a simple identifier or numeric literal. That restriction is not fail-closed because the identifier's value is unconstrained. An adversary can derive the exact string `constructor` through ordinary string operations and then use it through a simple-identifier key:

```ts
const constructorKey = String.fromCharCode(99,111,110,115,116,114,117,99,116,111,114);
const DynamicFunction = ([] as never[])[constructorKey][constructorKey];
DynamicFunction('1')();
```

Runtime corroboration:

```text
derived-key constructor chain-reaches-Function true
```

The scanner reports **zero violations** for this probe. It also reports zero violations for four independent constructions of the same channel:

1. variable-held concatenation: `keyPrefix + keySuffix`
2. array join: `['construct', 'or'].join('')`
3. template substitution: `` `construct${empty}or` ``
4. string slicing: `'xconstructor'.slice(1)`
5. character-code synthesis: `String.fromCharCode(...)`

Probe results are preserved in `matrix-gmr3-v4-targeted-probes-2026-12-17.jsonl`; all five v4 probes have `violationKinds: []` and `zeroInterestingFindings: true`.

This is not merely the v4 response's disclosed template-literal residual. The `String.fromCharCode` and slice constructions use no capability-name string literal, no literal-plus-literal concatenation, and no template literal. They fit entirely within the grammar v4 explicitly allows: a simple identifier used as a computed key. Enumerating more string-producing shapes would repeat the v3 prohibition-enumeration error in another dimension. The unsafe part is the unbound computed-key channel itself.

## Blocking finding — CI-GMR3V4-2: positive-control coverage does not cover the admitted key-binding residual

The 52/52 suite validates direct concatenated keys, inline chains, variable keys whose bound value is exactly `'constructor'`, and freeze tampering. It does not include positive controls for capability names derived through variable concatenation, `join`, slice/trim/replace-style string transformations, `String.fromCharCode`, or the disclosed template substitution channel. The closure claim therefore overstates the demonstrated enforcement boundary even where the response honestly discloses one template residual.

## Required repair direction

Do not attempt to enumerate every string derivation function or expression shape. The certification grammar must close the channel:

- prohibit computed member access wholesale in pinned arrangement-helper surfaces, except for exact adjudicated indexing sites/forms required by the real tree; or
- refactor those few legitimate uses (`rows[i]`, `attempts[winnerIndex]`) so no dynamic computed access is needed; or
- implement a genuinely sound, bounded constant-value model for every identifier that can appear in a computed key. This is much broader than scanning and must itself be bounded; partial string-shape patching is insufficient.

The simplest sound repair remains to fail closed on unapproved computed access and exact-whitelist only the tiny number of legitimate real-tree indexing forms. Numeric indexing for ordinary arrays may also be exact-shape bounded rather than generally allowed if it can feed object traversal.

## Verdict

**FAIL — do not land v4.** v4 closes the specific v3 direct-constructor and freeze-tampering probes, but simple-identifier computed keys still allow adversaries to synthesize `constructor` dynamically and reach `Function` with zero scanner findings. The candidate therefore does not satisfy the CTO's bounded-grammar/fail-closed requirement.
