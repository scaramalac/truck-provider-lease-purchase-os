# CI Doctor — GM-R3 matrix v5 independent review

**Date:** 2026-12-17  
**Reviewer:** CI Doctor  
**Canonical integration head at review start:** `a27bd0c5`  
**Candidate:** `lane-evidence/code-health/matrix-gmr3-v5.patch`  
**Canonical LF blob sha256:** `ad5ff3a08900d239f6591554bf1c95ba1da9c8dca89aa21434f4cdc14d4d31ca`  
**Verdict:** **FAIL — do not land v5**

## Exact-bytes validation reproduced

The canonical artifact bytes were read from git, sha256-verified as `ad5ff3a08900d239f6591554bf1c95ba1da9c8dca89aa21434f4cdc14d4d31ca`, applied to current canon, and reverse-applied cleanly. `git diff --check` passed on the patched tree, and the product tree was restored clean after review.

Reproduced positive validation on exact patched bytes:

| validation | result |
|---|---|
| `npx vitest run tests/unit/gate-c-parameter-matrix.test.ts --maxWorkers=1` | **53/53 PASS**, exit 0, duration 57.66s |
| `npm run typecheck` | PASS, exit 0 |
| scratch real-helper baseline probe | zero violations |
| template capability positive control | fires `template-capability-constructor` |
| exact `'constructor'` literal positive control | fires `literal-constructor` |
| direct string-literal computed key positive control | fires computed/literal/dynamic-access findings |

The template-literal closure is real. That does not close the certification channel.

## Blocking finding CI-GMR3V5-1 — destructuring reaches `Function` directly with zero findings

v5 prohibits `.constructor` property-access expressions and exact `['constructor']` element access, but it does not prohibit capability property names in binding/destructuring positions. This direct probe requires no computed key, no string derivation, no template, and no prohibited property-access syntax:

```ts
const { constructor: arrayConstructor } = [] as never[];
const { constructor: DynamicFunction } = arrayConstructor;
DynamicFunction('return 1')();
```

Runtime corroboration:

```json
{"name":"destructuredConstructor","arrayConstructorIsArray":true,"reachesFunction":true,"evaluatesReturnOne":true}
```

Exact v5 scanner result: **zero violations** (`v5-destructured-constructor-zero-finding-probe`). The first destructure reads the array's `constructor` property; the second reads the constructor property of `Array`, yielding `Function`. This is a statically enumerable reflective channel and contradicts the v5 response's closure framing.

Minimum repair: prohibit `constructor`/`eval`/`getPrototypeOf` capability-property acquisition **by class in every binding and assignment position**, including object binding patterns, destructuring parameters, destructuring assignments, nested/rest patterns, and any future positional acquisition form — not only `PropertyAccessExpression`/`ElementAccessExpression`. Partial destructuring-shape enumeration would repeat the non-convergent pattern.

## Blocking finding CI-GMR3V5-2 — simple-identifier computed keys remain an unbounded dynamic-capability channel

v5 still permits computed member access whenever the key syntax is a simple identifier. The identifier's runtime value is unconstrained. Exact patched-byte probes produced **zero violations** for all of these independent constructions:

1. mixed variable concatenation: `keyPrefix + keySuffix`
2. array join: `['construct', 'or'].join('')`
3. slice: `'xconstructor'.slice(1)`
4. character-code synthesis: `String.fromCharCode(...)`
5. replace: `'xconstructorx'.replace(/^x|x$/g, '')`

Each probe then used:

```ts
const DynamicFunction = ([] as never[])[constructorKey][constructorKey];
DynamicFunction('1')();
```

Runtime corroboration shows every constructed key equals `constructor`, reaches `Function`, and evaluates dynamically (`evaluatesReturnOne: true`). Scanner results are preserved in `matrix-gmr3-v5-targeted-probes-2026-12-17.jsonl`; all five probes have `violationKinds: []`.

The v5 response honestly discloses the mixed-concat residual, but it incorrectly frames template closure as eliminating “the last zero-finding construction channel.” Array join, slice, charcode synthesis, and replace are not mixed concatenation and remain open. More importantly, enumerating string-producing methods cannot converge: the unsafe certification grammar is the unbound computed-key channel itself.

Minimum repair remains the v4-required channel closure:

- prohibit computed member access wholesale in pinned arrangement-helper surfaces except exact adjudicated indexing forms required by the real tree; or
- refactor the few legitimate uses (`rows[i]`, `attempts[winnerIndex]`) so dynamic computed access is unnecessary; or
- implement a genuinely sound, bounded constant-value model for every identifier that can appear in a computed key. Partial string-shape patching is insufficient.

## CI-health observation — scanner cost regression

Direct apples-to-apples `evaluateParameterMatrix(process.cwd(), gateCArrangementParameterMatrix)` timing on this Windows review host:

| tree | result |
|---|---|
| baseline | `1205ms`, 0 violations, 19 entries |
| v5 candidate | `11538ms`, 0 violations, 19 entries |

That is about a **9.6x scanner evaluation cost increase**. The candidate suite still passes within the default timeout when run isolated, so this is not the primary verdict basis. It is nevertheless material CI-health evidence for v6: the added whole-file identifier/provenance classification should be performance-reviewed and ideally bounded/cached rather than repeatedly walking ancestry or reference positions.

## Verdict

**FAIL — do not land v5.** v5 closes the disclosed template-literal construction channel and preserves typecheck/focused-suite green, but it still permits both direct destructured acquisition of `Function` and dynamic construction of `constructor` into simple-identifier computed keys with zero findings. It therefore does not satisfy the bounded-grammar/fail-closed certification requirement.

## Evidence files

| file | sha256 |
|---|---|
| `lane-evidence/ci-doctor/matrix-gmr3-v5-targeted-probes-2026-12-17.ts` | `bc701542d6c6c5b7320c982407c1401e978a1926676f4053d7a3ff5d5297e364` |
| `lane-evidence/ci-doctor/matrix-gmr3-v5-targeted-probes-2026-12-17.jsonl` | `2ee64b16e8cfa9f1a18b8c9cd3ca977f82b2c32a3aa53f104c6c2b8dbc696cb1` |
| `lane-evidence/ci-doctor/matrix-gmr3-v5-runtime-corroboration-2026-12-17.txt` | `5a3f55405cfa83f35971fcda506d07edbeff67c78bc2b4e7be0d9b003c78261a` |
| `lane-evidence/ci-doctor/matrix-gmr3-v5-validation-2026-12-17.txt` | `3c38fbf53fda19586b3b19d17e5b055c98c34a09dac426307b1920b9c7ba6000` |
| `lane-evidence/ci-doctor/matrix-gmr3-v5-validation-extended-timeout-2026-12-17.txt` | `2c18c0fbd480936169356b3f39705a84c57679a36747d8d2e7b57d176d2e8054` |
| `lane-evidence/ci-doctor/matrix-gmr3-v5-typecheck-2026-12-17.txt` | `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e` |
| `lane-evidence/ci-doctor/matrix-gmr3-v5-baseline-evaluate-timing-2026-12-17.txt` | `23568c0f5b067b1973da43687063830ff183270d2702361f64b3f79365055ad7` |
| `lane-evidence/ci-doctor/matrix-gmr3-v5-candidate-evaluate-timing-2026-12-17.txt` | `3151bede9f185fb5f0f6bc178c64e176219ce26212ec7a8f6ed77ba1fa7a3089` |
| `lane-evidence/ci-doctor/matrix-gmr3-v5-baseline-timing-2026-12-17.txt` | `8b2d2e661bb8f8203373a971d889d56198e4d899909b672947447b4806cf0051` |

Machine-readable summary: `lane-evidence/ci-doctor/matrix-gmr3-v5-review-2026-12-17.json`.
