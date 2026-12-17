# CI Doctor — independent prelanding review: GM-R3 matrix hardening v2 (2026-12-17)

**Reviewer:** CI Doctor. **Candidate:** `lane-evidence/code-health/matrix-gmr3-v2.patch`  
**Verified canonical LF sha256:** `afccd753674fc7390d7788f5d731dd27aca4e80364478193769d09b67e2dd8f0`  
**Replay canon:** `e2210d84cf0fd64ce659a0a5dd3d9c17cec1ebf5`  
**Verdict:** **FAIL as GM-R closure / do not batch as closure. Mechanically clean partial hardening only.**

V2 is a real improvement over v1 and closes the exact probes from my v1 review: computed literal eval, eval identifier/property aliasing, assignment/object/shorthand aliases, computed literal mutating-method access, and the two scope-confusion constructions all have positive controls. The implementation also applies cleanly, typechecks, and passes the 39/39 focused matrix suite.

It still does not satisfy the prohibition/fail-closed doctrine it claims. The prohibitions are not actually total: they key on selected literal syntax and enumerate selected alias positions. Ordinary dynamic construction and basic object-identity return escapes remain zero-finding channels. Because the candidate's own correctness claim is “total, position-independent prohibition,” these are blocking closure defects rather than nitpicks.

## Independent replay

| check | result |
|---|---|
| canonical patch sha256 | PASS — exact `afccd753674fc7390d7788f5d731dd27aca4e80364478193769d09b67e2dd8f0` |
| `git apply` at replay canon | PASS |
| `git diff --check` | PASS |
| `npm run typecheck` | PASS, exit 0 |
| `npx vitest run tests/unit/gate-c-parameter-matrix.test.ts --maxWorkers=1` | PASS — 39/39 |
| post-review tree | clean; patch reverse-applied, no product files retained |

## Blocking findings

### CI-GMR3V2-1 — eval prohibition is literal-syntax-only, not total

V2 detects identifiers named exactly `eval` and element access whose argument is the string literal `'eval'`. It does not fail closed on dynamically constructed or reflective access. These probes produced **zero violations at all** when appended to a pinned arrangement-helper file:

```ts
globalThis['ev' + 'al']('1');
```

```ts
const evalKey = 'eval';
globalThis[evalKey]('1');
```

```ts
const reflectedEval = Reflect.get(globalThis, 'eval');
reflectedEval('1');
```

Probe output: `zeroInterestingFindings=true`, and in these appended-position cases `violationKinds=[]` — not merely missing a kind among unrelated findings. This contradicts the response claim that “any `.eval` property access and any `['eval']` computed-literal access” is enough for a total eval prohibition. Dynamic code does not need to spell eval as a literal.

Required direction: do not dataflow-track eval. Instead make the accepted grammar smaller: in pinned arrangement surfaces, fail closed on reflective/dynamic member access and non-literal computed access to dynamic global surfaces; treat `Reflect`, dynamic `Function` construction/access, and unresolved computed global access as non-evidence by construction. The exact rule can be narrow because these files have no legitimate use of such shapes.

### CI-GMR3V2-2 — computed mutation detection is literal-only; dynamic method access remains zero-finding

V2 detects `PERMISSIONS['push'](...)` only when the element-access key is exactly a string literal naming a mutating method. These semantically equivalent mutations produced no `mutable_security_const` or alias finding:

```ts
PERMISSIONS['pu' + 'sh']('auth.control_plane.admin');
```

```ts
const mutationMethod = 'push';
PERMISSIONS[mutationMethod]('auth.control_plane.admin');
```

Code Health proactively discloses the non-literal computed-key gap. That honesty is good, but it is also dispositive: a candidate cannot both leave unresolved dynamic dispatch open and claim GM-R closure under the CTO grammar-first/fail-closed doctrine.

Required direction: prohibit computed element access on resolved security-array names outright in pinned arrangement surfaces, or at minimum fail closed whenever the key is not a statically exact approved non-mutating literal. There is no legitimate dynamic dispatch on these arrays in the scanned surface.

### CI-GMR3V2-3 — alias prohibition misses return/getter object-identity escapes

The alias rule enumerates variable initializers, assignment RHS, object properties, shorthand properties, and array elements. It misses the most basic object-identity export shape: returning the array from a function or getter. These probes produced no `unapproved_security_array_alias` and no `mutable_security_const`:

```ts
const leakPermissions = () => PERMISSIONS;
leakPermissions().push('auth.control_plane.admin');
```

```ts
function leakPermissions() {
  return PERMISSIONS;
}
leakPermissions().push('auth.control_plane.admin');
```

```ts
const permissionBox = { get value() { return PERMISSIONS; } };
permissionBox.value.push('auth.control_plane.admin');
```

This is not a demand for dataflow. It shows the position enumeration is incomplete even on its own terms: a return position hands out the same object identity just as surely as `const alias = PERMISSIONS`. The sound narrow rule is simpler: any exact reference to a resolved security-array identifier outside the declaration and the two legitimate arrangement-input positions is prohibited. That is truly position-independent and does not require proving downstream mutation.

## Notes on probe noise

For mutation/alias probes inserted before the helper, line drift correctly produced co-occurring `unapproved_call_site`/`missing_approved_call_site` violations. That does not weaken the zero-finding result: the positive controls using the same insertion method still produced the expected corruption kinds, while the bypass probes produced none. The eval probes were appended and produced zero violations of any kind.

## Batch posture

Do not include v2 as GM-R closure. I also recommend **deferring it from the first batch** unless CTO explicitly reclassifies it as partial hardening worth its review/landing cost. It is mechanically safe and improves exact-shape detection, but it does not close the security-scanner residual class and must not be recorded as doing so.

A v3 can remain narrow if it follows the response's own prohibition insight all the way:

1. prohibit security-array identifier references outside explicitly exempt arrangement-input positions rather than enumerating alias shapes;
2. prohibit all computed element access on security-array names;
3. fail closed on dynamic/reflective global member access rather than searching only for literal `'eval'`;
4. add positive controls for the zero-finding probes in this review.

Machine artifacts:

- `matrix-gmr3-v2-review-2026-12-17.json`
- `matrix-gmr3-v2-targeted-probes-2026-12-17.ts`
- `matrix-gmr3-v2-targeted-probes-2026-12-17.jsonl`
