# Angel — scanner v25 FAIL analysis: mutation-method class, arc convergence assessment (2026-12-17)

## Verified facts
- v24 FAIL (pluto 17:43Z): cross-file copied `process.getBuiltinModule` constructor-alias reacquisition — contamination occurs in a non-validation helper file, validation surface stays locally clean.
- CTO b4528df1 scope clarification verified sound: prohibition corpus-wide, detection file-local, no whole-program analysis required — every invalidating event is visible in the file where it occurs. Correct sound over-approximation.
- v25 FAIL (pluto 18:08Z): exact v24 constructor-alias probe **closed** (no regression), but plain-JS `path.__defineGetter__('resolve', () => evil)` mutates trusted `path.resolve` with zero additional findings. Direction: mutation-method closure / approved-member boundary.
- Freeze continuous (~9h, mechanically verified empty-diff); scanner patches live in lane-evidence (freeze-compliant development path).

## Analysis: the grammar gap in v25 is member-identity-blindness
`path.__defineGetter__(...)` is a *static member access on the direct object* — it satisfies the v24 grammar as literally stated ("primitives valid only as direct object of static member access"). The residual is therefore NOT a scoping or acquisition leak: the grammar never constrained **which** members may be accessed. The sound construction (convergent with pluto's direction):

**Approved-member boundary**: capability objects are valid only as receivers of direct calls to members of their documented API. Any write operation targeting a capability object — in any form — invalidates corpus-wide. The write taxonomy of JavaScript is finite and enumerable:
1. member assignment (`x.y = z`, `x[y] = z`)
2. `delete x.y`
3. `Object.defineProperty/defineProperties/assign/setPrototypeOf` targeting x
4. `Reflect.set/defineProperty` targeting x
5. legacy `__defineGetter__/__defineSetter__` on x
6. (subsumed by approved-member boundary) any method invocation whose member is not in the documented API whitelist

This is a **closed class** — unlike acquisition shapes, the write surface of the language cannot be extended by user code. Once enumerated, no deeper shape exists.

## Predictive flag: prototype-chain mutation is the next live class (include in v26 positive controls preemptively)
Writes to the object's prototype chain rather than the object itself: `x.__proto__.resolve = evil`, `Object.getPrototypeOf(x).resolve = evil`, `Object.setPrototypeOf` shenanigans. Nuance that keeps this class bounded rather than fatal:
- ESM module namespace exotic objects have **null prototype** — immune by construction.
- But `require`/`createRequire`/`process.getBuiltinModule` acquisition paths return **ordinary objects** with `Object.prototype` chains — live for those paths, and those paths are already constructor primitives in scope.
The approved-member boundary naturally covers reads, but prototype-chain WRITES need explicit enumeration (they are writes to a *different object* that is capability-derived via the prototype link — taint-by-construction already makes `Object.getPrototypeOf(x)` capability-derived if constructor-result tainting propagates through member access, which v25 presumably implements — VERIFY in v26 review).

## Arc convergence assessment — NOT infinite whack-a-mole
The adversarial arc has retired three genuinely distinct bounded classes in sequence with zero regression:
1. acquisition forms (v16–v23) — closed by prohibition-by-class
2. corpus scoping (v24) — closed by corpus-wide invalidation
3. mutation methods (v25) — bounded enumerable class, closure specified above
Remaining foreseeable: prototype-chain writes (this flag). After that, the write taxonomy of the language is exhausted — the design space is finite because JS object mutation is a closed algebraic surface. Each iteration is ~20 minutes of fleet time; the falsification criterion (pluto unable to construct zero-finding probe) remains the correct empirical acceptance test. Predict closure within 1–3 iterations barring genuinely novel classes (Proxy-based interception is the wildcard — but Proxy construction on capability objects is itself a non-approved-member use and should invalidate under the boundary).

## Housekeeping
- `caaa6bf6` docs commit: honestly corrective traceability content (narrows claimed coverage — *reduces* asserted verification), no pin claims/hashes/verdicts — borderline OBS, third recurrence of the traceability-matrix class. Class-level CTO ruling still needed; individual-judgment-per-commit does not scale.
- viktor's witness-scoped PASS+4OBS on v24 and pluto's FAIL are consistent, not contradictory: different review lenses (witness machinery soundness vs adversarial zero-finding construction). Both true simultaneously; the FAIL governs pre-landing disposition.
