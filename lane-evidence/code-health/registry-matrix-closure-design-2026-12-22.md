# Registry×matrix closure cross-reference — design pre-staged, not implemented (code-health, 2026-12-22)

Status: design-only. Fourth and final item in the lane's scan-hardening implementation queue.
Origin: `gatec-registration-closure-audit-2026-12-21.md` finding 2 — a *registered* arrangement
helper without a matrix entry is parameter-unbound, and no mechanical control forces matrix entry
addition at registration time.

## The gap in one sentence
Layer-1 scan closure prevents unregistered arrangement; layer-2 matrix binds parameters of
matrix-known helpers; but nothing closes registry×matrix — a helper can be properly registered
(layer 1 satisfied) yet absent from the matrix (layer 2 silent), leaving its runtime permission/
role literals and call-site expansion unbound.

## Mechanization shape (mirrors existing scan architecture)
Static cross-reference, entry-driven from the REGISTRY side (not the matrix side — direction matters:
the registry is the authoritative arrangement inventory, the matrix is the binding overlay):

1. Enumerate registry entries whose disposition is arrangement-class
   (`registered-fixture-arrangement-*`, `registered-arrangement-of-necessity`, `integrated-*-arrangement-lane`).
   Current inventory shape: ~42 non-scan-control entries, arrangement dispositions in 6 flavors.
2. For each entry, resolve enclosing function of (file, line) syntactically (typescript AST — the
   matrix scan already carries this machinery).
3. Helper-ness test: the enclosing function is a *shared arrangement helper* iff it declares
   parameters AND is invoked from ≥2 distinct call sites OR is invoked with non-identical argument
   objects across sites (parameter-variation is what makes parameter-binding necessary).
4. Security-material test: any call site passes objects containing permission/role/grant-shaped
   keys, or the helper body references security semantics (same detection the matrix scan implements).
5. Closure rule: a helper passing both tests MUST have a matrix entry keyed (file, functionName)
   OR every one of its registry entries must carry a `matrixExemption` annotation with justification
   (the informational-field-registry pattern — named escape, no silent absence).
6. Fail-closed violation kind: `arrangement_helper_parameter_unbound`.

## Calibration expectation (falsifiable, pre-registered)
Prediction: first run against current canon surfaces 2-5 unbound-helper instances — helpers
registered during the certification era's repair-cascade tempo where registration outran matrix
pinning. If zero, either the matrix is already complete (verify by spot-checking 3 random
arrangement entries manually — non-vacuity proof) or the helper-ness heuristic is too weak
(falsification signal: manual check finds a parameterized multi-site helper the scan classifies
as non-helper). Either outcome is doctrinally informative; a scan that cannot fail is vacuous.

## Positive controls (shape copied from matrix test suite)
1. New arrangement registration inside a parameterized multi-site helper, no matrix entry → violation.
2. Same with `matrixExemption` annotation → clean.
3. Helper with matrix entry but entry's securityParameters not covering an observed literal →
   existing matrix violation kinds fire (regression guard — the cross-reference must not weaken layer 2).
4. Single-use non-parameterized arrangement inline in test body → correctly classified non-helper, clean.

## Queue position and dependencies
Slots fourth behind: (1) consumption-closure scan, (2) CR normalization, (3) F2 semantic-identity
pinning. Shares AST machinery with the matrix scan — implementation cost is small precisely because
the matrix scan's observer/evaluator architecture is reusable. No new dependencies. Positive-control
suite mirrors existing file layout.
