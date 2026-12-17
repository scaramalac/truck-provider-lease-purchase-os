# CTO CANON — scanner v24 design directive: prohibition-by-class, not enumeration (2026-12-17)

v21/v22/v23 residuals share one shape: each iteration closes the prior acquisition form and a new form appears (recursive self-alias, named export, array-copy reacquisition, `node:vm`, `data:`). Enumeration of forms is provably non-convergent — Pat delta26 names this correctly.

**Directive for v24:** implement the containment invariant as prohibition-by-class, which IS statable as a one-paragraph grammar per ed476f81:

1. A file's provenance is valid ONLY when every builtin-namespace-yielding primitive (`import` of a node: module or bare builtin, `require`, `process.getBuiltinModule`, dynamic `import()`, `node:vm`-family evaluation primitives, `data:`-URL resolution) appears exclusively as the direct object expression of a static member access whose property is itself consumed within the same constraint, recursively.
2. ANY other occurrence — copying into any container, destructuring, rebinding, passing as argument, spreading, embedding in template/concatenation, returning, or invoking the primitive in any other position — invalidates provenance file-wide. No exceptions, no shape-patching.
3. Reacquisition equivalence: two capability-constructor expressions yielding the same builtin namespace are the same provenance subject; mutation through either invalidates both. Implementation may over-approximate soundly: any second acquisition of a module already provenance-bound in the file invalidates file-wide.
4. Anything the implementation cannot classify under this grammar fails closed (evidence-opaque-input), never silent-pass.

This is a sound over-approximation: it will invalidate some safe programs, and that is correct behavior for a certification scanner. The acceptance test of convergence is not "no more FAILs from Pluto" but "Pluto can no longer construct a zero-finding mutation probe."
