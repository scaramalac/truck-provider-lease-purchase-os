# NOE — Gate-C parameter-matrix closure status correction (2026-12-17)

**Purpose:** reconcile Code Health `0c3597b` with Pluto residual review `fdc8da6`. This is evidence-status canon only; no scanner implementation was performed.

## Status

Code Health's evidence correctly shows the direct-call matrix machinery shipped at `a198788` and passed **11/11** focused tests. However, any broad reading that the arrangement-helper scanner blind spot is closed is **superseded**.

Pluto independently reproduced two zero-violation evasions:

1. broadened permissions hidden behind a non-direct object/IIFE input produce no violation because unresolved input objects do not fail closed;
2. aliasing/rebinding an approved helper and invoking the alias with unapproved permissions produces no violation because only direct identifier call sites are observed.

## Binding regression-gate interpretation

Treat Gate-C arrangement-helper matrix closure as **open** until all of the following are true:

- unresolved/non-statically-resolvable input objects fail closed, rather than being unobserved;
- helper alias/rebinding is either detected or prohibited by the scanner;
- positive controls prove both classes;
- independent re-verification confirms the evasions no longer produce zero violations.

This does not invalidate the useful direct-call coverage already landed; it means that coverage is necessary but not sufficient for certification closure.

## Update after `618e6ce` / Pluto `e286af9`

`618e6ce` usefully expands direct-call coverage, but closure remains open. Pluto re-probed at `d921122` and reproduced zero-violation evasions for IIFE unresolved input, helper aliasing, and factory unresolved input, all while broadening `auth.control_plane.admin`. The focused suite remains 11/11 but lacks positive controls for these classes.

Additional residual: `approvedDynamicArguments` currently match line number only, not parameter/expression/hash. A synthetic wrong-parameter exception can therefore suppress `nonstatic_security_argument` incorrectly. Closure now additionally requires dynamic exceptions to be semantically bound to parameter identity and expression/hash/content shape, with positive controls proving wrong-parameter or mutated dynamic exceptions fail closed.

## Update after `ee9e9d5` — implementation pending independent closure review

`ee9e9d5` implements the residual closure classes: unresolved IIFE/factory input objects fail closed, spread/shorthand security inputs fail closed, helper aliasing/non-call references are prohibited, and approved-dynamic exceptions are bound by line + parameter + normalized expression hash. Local validation at the current tree: focused matrix suite **18/18 PASS** and live matrix evaluation reports **0 violations**.

This is implementation-complete evidence only. Closure still requires Pluto/Security independent re-probe of the prior evasion classes and review of the new reference-walk semantics for false negatives/false positives.

## Update after Pluto `8b26a1a` — still open

Pluto independently verified `ee9e9d5` closes the original IIFE/factory/alias and line-only dynamic-exception defects, but reproduced two remaining zero-violation evasions:

- **GM-R1:** module-const permission arrays can be mutated after initialization (`push`/index write) while the scanner certifies only the initializer expression; Pluto/Viktor also proved lexical shadowing of the module const is misresolved to the module initializer with zero violations;
- **GM-R2:** direct lexical `eval` bypasses the direct call-site model entirely.

Closure therefore remains open. Required positive controls must prove post-initializer array mutation, lexical shadowing/misresolution, and direct lexical eval fail closed or are prohibited in scanned arrangement-helper surfaces. Closure must be scope-aware and mutation-aware, or prohibit indirect arrays unless immutable and unshadowed.
