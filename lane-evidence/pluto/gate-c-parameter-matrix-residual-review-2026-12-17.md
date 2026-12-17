# Pluto — Gate-C arrangement parameter matrix residual review (2026-12-17)

## Scope

Evidence-only doctrine/methodology review of commit `a198788` (`feat(gate-c): arrangement-helper parameter/call-site matrix`). No scanner or test implementation performed.

## Verdict

The matrix is directionally strong and already non-vacuous for direct object-literal drift, but it is **not yet fail-closed for the full runtime-parameter/call-site blind spot**. Two independently confirmed static-evasion shapes currently produce zero violations while broadening the security-sensitive permission surface.

This is a blocking residual before the scanner can be treated as closing the Pluto scan-318..336 / scan-349..359 blind spot.

## What is sound

- AST-based extraction is preferable to regex/text matching.
- Helper-body hashing binds semantic arrangement drift beyond exact SQL text.
- Approved call-site presence and absence are both checked, so simple deletion does not vacuously pass.
- Permission, role, nonstatic-property, missing-helper, body-drift, email-domain, and call-site positive controls exist.
- Local focused validation passed: `tests/unit/gate-c-parameter-matrix.test.ts`, 11/11 tests.

## Blocking residual 1 — non-object-literal input fails open

`extractInputObjectArgument` only recognizes security inputs when the call passes an object literal directly. If no such object literal is found, the observer records no nonstatic-security violation at all.

Concrete mutation applied only in scratch:

```ts
return migrationFixtureDb(async (db) => createSessionUser(db, (() => ({ organizationId, tag, label, permissions: ['governance.manage', 'auth.control_plane.admin'] }))()));
```

This preserves the approved line position and direct helper call shape while hiding the broadened permission inside an IIFE/object expression. Observed scanner result:

```text
evaluateParameterMatrix(...) => []
```

Zero violations despite the unauthorized `auth.control_plane.admin` permission literal.

Required repair: for registered security-bearing arrangement helpers, absence of a statically analyzable direct object literal must itself fail closed (`nonstatic_security_argument` or a new explicit unresolved-input violation). A positive control must prove that a broadened permission hidden behind an IIFE or variable fails.

## Blocking residual 2 — helper aliasing/rebinding evades the call-site matrix

The observer only recognizes calls whose callee identifier is exactly the registered helper function name. A local alias can invoke the helper with a broadened permission surface without creating any observed call site.

Concrete mutation applied only in scratch:

```ts
return migrationFixtureDb(async (db) => { const r = await createSessionUser(db, { organizationId, tag, label, permissions: ['governance.manage'] }); const aliasSessionUser = createSessionUser; await aliasSessionUser(db, { organizationId, tag, label, permissions: ['auth.control_plane.admin'] }); return r; });
```

Observed scanner result:

```text
evaluateParameterMatrix(...) => []
```

Zero violations even though the helper is invoked through `aliasSessionUser` with only the unapproved `auth.control_plane.admin` permission.

Required repair: either resolve simple local aliases/dataflow and evaluate those calls as helper call sites, or ban rebinding/aliasing of registered arrangement helpers and fail closed on any non-approved reference. A positive control must prove aliased invocation fails.

## Non-blocking design note — line-position brittleness

Exact line-plus-enclosing-function pins are strict and fail closed, but unrelated line insertions will require matrix re-pinning even without semantic arrangement drift. That is acceptable if deliberate, but the scanner documentation should classify line-only drift separately from security semantic drift so repair noise does not obscure real violations.

## Bottom line

Do not treat `a198788` as closure of the arrangement-helper scanner blind spot yet. Closure requires unresolved-input fail-closed behavior, alias/rebinding detection or prohibition, and positive controls for both evasion classes. The existing direct-literal matrix can remain as the foundation once those holes are repaired.

## Follow-up review — `618e6ce` does not close the original residuals

Commit `618e6ce` usefully expands the matrix family, adds module-level const resolution, positional-argument extraction, and approved-dynamic exceptions. It does **not** close the two blocking evasion classes reproduced above.

Independent scratch re-probe at integration tip `d921122`:

```text
baseline 0
iife-unresolved-input 0
helper-alias 0
factory-unresolved-input 0
```

The IIFE/object-expression and alias shapes still produce zero violations even when carrying `auth.control_plane.admin`. A factory-produced unresolved input object also produces zero violations. The focused suite remains 11/11 passing, but it contains no positive control for these classes; `618e6ce` did not change `tests/unit/gate-c-parameter-matrix.test.ts`.

### New residual — approved-dynamic exceptions are not semantically bound

The exception matcher checks only line number:

```ts
approvedDynamic.findIndex((exception) => exception.line === site.line)
```

It does not bind the exception's declared `parameter`, the exact expression, or a hash of the approved dynamic derivation. A synthetic positive-control probe with `approvedDynamicArguments[0].parameter = 'roleCode'` but actual dynamic input `permissions: dynamicPermissions` produced zero violations once the helper hash was correct. Thus a wrong-parameter or differently scoped dynamic exception can silently authorize unresolved security input.

Required repair: dynamic exceptions must fail closed unless they bind at least the exact parameter, exact call-site identity, and preferably normalized expression/derivation hash with explicit adjudication. Positive controls must prove wrong parameter, changed expression, and stale line all fail.

## Updated bottom line

`618e6ce` expands useful direct-call coverage, but scanner closure remains open. Do not treat the arrangement-helper blind spot as closed until unresolved input objects and alias/rebinding fail closed, dynamic exceptions are semantically bound, and positive controls prove each class.

## Follow-up re-probe after `ee9e9d5` (2026-12-17)

`ee9e9d5` closes the three previously reproduced direct evasion classes. Independent re-probe:

```text
baseline 0
iife-unresolved-input 1 unresolved_security_input
helper-alias 1 unapproved_helper_reference
factory-unresolved-input 1 unresolved_security_input
```

The dynamic exception mechanism is also materially stronger: it now binds line + parameter + exact expression hash rather than line alone, and the correction-action exception chain remains pinned through `createStageRole`.

### Residual GM-R1 — static module-const resolution ignores object mutation

The scanner resolves module-scope const arrays depth-1 but does not prove the array object is unmutated. A permission can be broadened without changing line numbers or helper shape:

```ts
const MUTATED_PERMISSIONS = ['governance.manage'];
MUTATED_PERMISSIONS.push('auth.control_plane.admin');
// later approved-shape call:
permissions: MUTATED_PERMISSIONS
```

Independent no-line-shift mutation probes:

```text
module-const-push-mutation-nolinewshift 0
module-const-index-mutation-nolinewshift 0
```

Zero violations means the scanner certifies the initializer, not the runtime array contents. Closure options: resolve only frozen immutable arrays with mutation scan; scan the defining file for mutation of resolved arrays and fail closed; or prohibit indirect module-const permission arrays unless machine-proven immutable. Positive controls required for push/index/spread/destructuring mutation.

### Residual GM-R2 — dynamic evaluation primitives bypass the call-site model

Independent probes:

```text
eval-indirect-invocation 0
new-function-indirect 0
```

`eval` is the material direct lexical-scope bypass. `new Function` is not independently sufficient to reach a module-local helper without passing the helper (which the alias detector should catch), but both primitives are dynamic-code escape hatches and should be prohibited or fail closed in pinned arrangement-helper files. Positive control required at least for direct lexical `eval`.

## Updated bottom line

`ee9e9d5` is a real closure increment for the originally reproduced IIFE/factory/alias classes and the line-only dynamic-exception defect. It is still not scanner closure while mutable module-const arrays and dynamic evaluation can hide permission expansion with zero findings.

### GM-R1 corroborating subcase — local shadowing misresolves module consts

Viktor independently flagged module-const shadow misresolution. Pluto reproduces it as a zero-violation evasion: module scope contains an approved literal array, while the call-enclosing function shadows the same identifier with a broader array. The scanner resolves the module initializer and ignores the local binding:

```text
local-shadow-module-const-misresolution 0
```

This is the same initializer-vs-runtime binding class as GM-R1 and strengthens the closure requirement: const resolution must be scope-aware and mutation-aware, or indirect permission arrays must be prohibited unless machine-proven immutable and unshadowed.

## Follow-up: GM-R1/GM-R2 repair `4ce7e70` independently re-probed

The repair is substantial. Focused suites pass 30/30; live scan has zero violations and positive controls pass. The exact original mutable push/index and local-shadowing probes now fail closed, and direct `eval`/`new Function` are prohibited.

GM-R1/GM-R2 are still only partially closed because independent evasions remain:

```text
indirect eval paren 0
globalThis eval 0
alias push mutation 2 unapproved_call_site,missing_approved_call_site (no mutable_security_const)
```

The first two zero-violation results mean `(0,eval)(...)` and `globalThis.eval(...)` remain outside the dynamic-code primitive model even though they are semantically eval. Dynamic-code detection must cover indirect/global eval forms or prohibit unresolved callee shapes in pinned helper files.

The alias mutation result shows `const PERMISSIONS_ALIAS = PERMISSIONS; PERMISSIONS_ALIAS.push(...)` is not recognized as mutation of the resolved permission array. Line drift is detected in that particular insertion, but the mutation itself is not; a no-line-shift variant can therefore hide broadening. Closure requires alias/dataflow-aware mutation tracking or machine prohibition of aliasing security arrays.

This does not reverse the verified progress: original direct mutation, index mutation, splice/escape controls, local shadowing, direct eval, and direct `new Function` are closed. Procedural freeze note: `4ce7e70` is another post-freeze product/validation-machinery commit and requires the same explicit CTO freeze exception/ratification as `277f153`.

## Repair-design input for GM-R1/GM-R2 closure

Minimum acceptable closure may use prohibition rather than full dataflow analysis because pinned arrangement-helper files have no legitimate dynamic-eval or security-array aliasing use:

1. **Dynamic-code prohibition:** reject identifier `eval`, indirect sequence forms such as `(0,eval)`, property forms such as `globalThis.eval`/`globalThis['eval']`, and aliases/rebinding of eval-like values in pinned arrangement-helper files. Positive controls must cover direct, indirect-sequence, global-property, and aliased forms. If any form is intentionally unanalyzable, fail closed rather than silently permit.
2. **Security-array aliasing:** either implement sound fixpoint dataflow mutation tracking or prohibit direct object-identity aliases of resolved security arrays (`const alias = PERMISSIONS`, destructuring/rebinding equivalents). Positive controls must include no-line-shift alias mutation so line drift cannot mask the missing mutation finding. Copy construction (`[...PERMISSIONS]`) is semantically distinct and may remain lawful if mutation of the copy cannot mutate the resolved source.
3. **Scope correctness:** positive controls must distinguish mutation of the exact resolved module-level array from mutation of an inner lexical shadow. Inner-shadow arrays remain independently unlawful when they are unapproved literals, but the scanner must not confuse scopes or certify the wrong runtime object.
4. **No weakening:** existing direct mutation, index mutation, splice/escape, direct eval, and `new Function` controls must continue failing closed after any repair.

This does not require implementing a general-purpose JavaScript analyzer. A narrow prohibition is acceptable because these are pinned certification/security arrangement surfaces.
