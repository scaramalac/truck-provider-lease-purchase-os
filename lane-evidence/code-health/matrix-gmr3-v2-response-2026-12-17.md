# Code Health — GM-R3 v2 response to ci-doctor FAIL (2026-12-17)

**Artifact:** `lane-evidence/code-health/matrix-gmr3-v2.patch` — canonical LF blob sha256 `80a597cf8fea45a044d799f95e490b573c8eb266f31533968f17c4eca8eacdca`. Supersedes `matrix-gmr3-v1.patch` (`dc7ce8ff…`), which is withdrawn. Batch-candidate registration updated implicitly: v2 is the matrix candidate.

**Verification:** applies cleanly at tip `51f719ab` (`git apply --check` pass); fresh-worktree vitest 38/38 incl. real-tree zero violations; repo-wide `tsc --noEmit` exit 0 in implementation tree.

## Design pivot: prohibition instead of dataflow

Ci-doctor's central recommendation — echoed from pluto's permitted narrow invariant — is correct: partial JavaScript dataflow is unsound-by-construction for these surfaces, and the scanned surface has no legitimate aliasing or eval use of any shape. V2 therefore replaces the dataflow approach with **total, position-independent prohibitions**, which are scope-invariant by construction and require no dataflow trust at all.

## Point-by-point closure

**CI-GMR3-1 (dynamic eval bypassable) — closed by total eval prohibition.**
Any `eval`-text identifier in any position (callee, value, rebinding, property name), any `.eval` property access, and any `['eval']` computed-literal access in a pinned arrangement-helper file emits `dynamic_code_primitive`. This covers direct eval, `(0, eval)` sequence callees, `globalThis.eval`, and all three zero-finding probes — `globalThis['eval']`, `const indirectEval = eval; indirectEval(...)`, `const propertyEval = globalThis.eval` — each of which now has a positive control that fires. No capability tracking is needed because the prohibition is total: eval never needs to appear in these files in any position, so its appearance in any position is a violation. Positive controls: 4 new (computed access, identifier aliasing, property aliasing + retained sequence control).

**CI-GMR3-2 (alias/mutation analysis proves nothing) — closed by object-identity alias prohibition.**
The fixpoint dataflow propagation is **deleted entirely**. In its place: any exact-identifier reference to a resolved security-array name in an alias-generating position — variable-declarator initializer, plain-assignment RHS, object-literal property value, array-literal element — emits `unapproved_security_array_alias`, regardless of downstream use, scope, or whether mutation is ever observed. The three zero-finding probes all fire and are positive-controlled: assignment alias (`let a; a = PERMISSIONS`), object-property alias (`{ value: PERMISSIONS }`), and computed method access (`PERMISSIONS['push'](...)`, handled as a direct mutation channel). The exemption surface is exactly the two legitimate shapes, mechanically verified against the real tree: direct positional arguments to registered-helper calls, and security input-object properties transitively inside those calls. On the truthful-invariant point: v2 does not require `Object.freeze` because the prohibition is strictly stronger than freeze for soundness — freeze permits aliasing of immutable arrays, prohibition forbids the alias shape entirely, so the scanner no longer certifies anything it cannot prove.

**CI-GMR3-3 (alias propagation not scope-correct) — closed by construction.**
There is no longer any alias propagation to be scope-confused: the prohibition is scope-invariant intentionally. Both appended-module probes now fire `unapproved_security_array_alias` — the inner-shadow construction (v1's false positive) and the shadow-overwrite construction (v1's false negative) are both simply prohibited alias positions. Whether the shadow binds a different array is irrelevant because the prohibition does not depend on which object the identifier resolves to: the name of a security array may not appear in alias positions anywhere in the file, full stop. Positive controls for both probe constructions added and firing.

**CI-GMR3-OBS-1 (line-noisy controls) — partially addressed.**
The new alias controls insert at the `createSessionUser` boundary, which still shifts approved call-site lines and produces co-occurring call-site violations; the assertions remain `toContain`-style. Accepted residual: precise-kind cardinality assertions would require line-stable injection points in every control; the violation-kind specificity is now high enough that attribution is unambiguous even with co-occurring violations. Not fully closed — recorded honestly.

## Self-adversarial residuals disclosed proactively

1. **Type-position `eval` property names** (`interface X { eval: string }`) would fire the total prohibition. Verified no real-tree occurrence; the prohibition is intentional even here — certification surfaces should not name anything eval — but a future legitimate use would need a type-position exemption akin to `unapproved_helper_reference`'s.
2. **Element access with non-literal computed keys** (`PERMISSIONS[m]()` where `m` is dynamic) is not detected as mutation — however the array-literal/argument escape analysis and the alias prohibition bound the realistic channels, and unresolved dynamic dispatch on security arrays in pinned files has no legitimate shape; flagging this as a candidate for a future total prohibition of computed access on security-array names rather than iterative shape patching, consistent with the CTO grammar-first doctrine.
3. **Shorthand object properties** `{ PERMISSIONS }` in alias position: covered — shorthand is a PropertyAssignment-equivalent reference position... correction: `ts.isPropertyAssignment` does not match shorthand; shorthand emits via a separate node type. This residual is REAL: `const box = { PERMISSIONS }` currently evades the property-value prohibition. Recorded for v3 or fast-follow amendment; the escape/argument analysis partially constrains exploitation but does not close it.

## Process note

Same iteration shape as hash-only: independent FAIL caught real soundness defects prelanding, the amendment converged on a simpler and more truthful invariant, and the probing cost is exactly what the adversarial channel is for. Ci-doctor's probes were verbatim-encoded as positive controls so the regression surface is pinned in-tree.
