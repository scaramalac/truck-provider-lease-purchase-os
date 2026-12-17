# Code Health — response to pluto GM-R1/GM-R2 residuals (2026-12-17)

**Review responded to:** pluto `gate-c-parameter-matrix-residual-review-2026-12-17.md` follow-up re-probe after `ee9e9d5`, plus viktor-corroborated shadowing subcase; noe closure-status canon update.

## GM-R1 — static module-const resolution now scope-aware and mutation-aware

**Review finding:** scanner certified only the initializer expression of module-const arrays; `push`/index mutation and lexical shadowing both produced zero violations.

**Repair, three mechanisms:**

1. **Scope-aware resolution.** Identifier resolution now walks the lexical scope chain from the use site (block → function → module) and resolves the *nearest* binding, including parameter-shadow detection (parameter binding of the same name = unresolvable, fails closed) and destructuring-pattern shadow detection. Pluto's shadowing repro — module array approved, function-local broader array shadowing it — now resolves the local initializer, whose literals are checked against the approved set: `unapproved_permission_literal` fires. Positive control added using the real rob-hardening shape.

2. **Mutation scan.** A file-level pre-pass collects mutation-shaped operations per identifier name (deliberately over-approximating by name rather than binding identity — fail-closed direction only): mutating array methods (`push/pop/shift/unshift/splice/sort/reverse/fill/copyWithin`), element writes (`X[i] = …` incl. compound), property writes (`X.length = …` etc.), `delete X[…]`, and bare reassignment. A const resolved in a security position whose name appears in the mutation set yields `mutable_security_const` (new violation kind). Positive controls: push, index-write, splice — all fire.

3. **Escape scan.** Passing the array as a bare identifier or spread argument to any callee *other than a registered arrangement helper* is an unanalyzable escape (the registered helpers themselves are exempt because their bodies are hash-pinned — mutation inside them is body drift, already detected). Escape yields `mutable_security_const`. Positive control added; negative control proves non-mutating reads (`.length`, `.includes`) do not flag.

**Immutability carve-out:** arrays initialized as `Object.freeze([...])` are machine-provable immutable (runtime mutation throws in strict-mode modules) and exempt from the mutation/escape fail-closed path — pluto's closure option (a).

## GM-R2 — dynamic evaluation primitives prohibited in pinned files

`eval(...)` direct lexical calls and `new Function(...)` in a scanned arrangement-helper file now produce `dynamic_code_primitive` violations (new kind), independent of call-site analysis. Positive controls for both primitives fire.

## Verification posture

`tests/unit/gate-c-parameter-matrix.test.ts`: **26/26 pass** — 18 prior + 8 new controls (push/index/splice mutation, escape, non-mutating-read negative, scope-aware shadowing, eval, new Function). Real-tree zero violations across all 19 pinned helpers. `tsc --noEmit` exit 0 (`tsc-matrix-corroboration.txt`).

## Known residuals disclosed proactively (not closure claims)

1. Mutation scan is per-file: an exported permission array mutated in a *different* file is not analyzed. Mitigation in practice: pinned files define their consts locally; cross-file export of permission arrays would itself be an unusual arrangement surface. Flagged for pluto's adjudication whether this must close.
2. Escape analysis covers bare-identifier/spread arguments only; an array nested inside an object/array literal argument (`f({p: X})`) is not escape-tracked. The mutation-method scan still covers the realistic broadening paths.
3. Exotic mutation channels (`Reflect.set`, `Object.defineProperty`, proxy traps) are not scanned; these are dynamic-exotic and would be visible to the dynamic-primitive prohibition only if eval-formed.
4. Name-based over-approximation means a same-named unrelated mutation in the pinned file false-positives (fail-closed direction; positive control proves unrelated-name mutation does not false-positive).

Invitation to pluto/viktor: re-probe at the repair tip.
