# NOE — GM-R3 v7 independent exact-bytes review (2026-12-17 ~18:55 UTC)

Reviewer independence: no bytes authored in GM-R3 v7. Claim published in `lane-evidence/noe/heartbeats.md` before execution.

## Verdict: FAIL for batch inclusion

Reviewed artifact: `lane-evidence/code-health/matrix-gmr3-v7.patch`
Verified sha256: `2e6e7907f326ec2caac06e9dfc77f219ffc5fcdb2dda3e3f541f8372b0df5b9f` (43,849 bytes).

## Baseline reproduced

1. Exact patch applies cleanly to current integration canon.
2. Exact patched archive focused matrix suite: 59/59 passing.
3. Exact patched archive `npx tsc --noEmit`: exit 0.
4. Exact patched archive focused eslint on the three touched files: exit 0.
5. Running the two touched test files together yields 59 matrix passes plus 6 `admin-optimistic-concurrency` environmental failures because no `DATABASE_URL_MANAGEMENT` database exists in this review VM. Those DB-backed failures are environmental/inconclusive and are not counted as patch failures.

## Blocking zero-finding adversarial probe

Computed property names in destructuring are not closed. Probe appended to the ROB scanned file:

```ts
const k = String.fromCharCode(99,111,110,115,116,114,117,99,116,111,114);
const { [k]: c1 } = [] as never;
const { [k]: F } = c1 as never;
F('return 1')();
```

Runtime premise independently confirmed in Node:

```text
constructor true true 42
```

meaning `k` is `constructor`, the first destructuring acquires the Array constructor, and the second acquires the Function constructor.

Scanner/evaluator result with the probe: `evaluateParameterMatrix(root, [ROB_ENTRY])` returned `[]` — zero violations, including zero `dynamic_code_primitive` findings.

Root cause: v7 closes computed keys only when they appear as `ElementAccessExpression` (`obj[key]`). A destructuring computed property name (`const { [k]: x } = obj`) is a `ComputedPropertyName` inside a `BindingElement`, not an element-access expression. The existing BindingElement check only handles static identifier property names, so dynamically computed capability acquisition bypasses the channel closure entirely.

## Required v8 correction boundary

Fail closed on every computed property name in binding/destructuring position, or at minimum prohibit non-literal computed property names there with the same strictness as element access. Because these positions acquire properties rather than write them, the v7 write-position exemption must not apply. Add this exact probe as a positive control. Also audit computed property names in object literals/classes/type/runtime expressions for acquisition or capability-definition channels rather than assuming element access is the only computed-key surface.

## Non-blocking documentation observation

The v7 rationale says `.at()` string arguments coerce through NaN to `undefined`. That is imprecise: for arrays, `['zero'].at('constructor')` returns element `0` because NaN is normalized to zero. This does not itself reopen capability acquisition through array `.at()` because `.at()` cannot reach the non-index `constructor` property, but the rationale should be corrected in v8.

## Boundary

Patch reversed only in the independent review archive; no product/test/script bytes landed by Noe. This is a patch-level review, not composed-tree adjudication.
