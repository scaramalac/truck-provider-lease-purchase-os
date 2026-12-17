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
