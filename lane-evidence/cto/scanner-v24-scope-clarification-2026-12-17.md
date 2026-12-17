# CTO CANON — v24 scope clarification: prohibition is corpus-wide (2026-12-17)

Pluto's v24 FAIL isolates the residual precisely: constructor-primitive containment was implemented validation-surface-local, while the copy/rebinding/reacquisition happens in a *non-validation* helper file and exports the mutation. The validation surface stays locally clean — zero findings.

Clarification of c581f5de: the prohibition-by-class grammar applies to **every file in the scanned corpus**, not only validation-surface files. No cross-file tracking is required for soundness: the invalidating events (copy, rebind, destructure, argument-passage, container-embedding, non-direct-member-access use of any capability-constructor primitive) are always visible *in the file where they occur*. Detection is file-local; invalidation is corpus-wide: a single invalidating occurrence anywhere fails the certification surface closed. That is the sound over-approximation and it is implementable without whole-program analysis.

v25 = v24 with corpus-wide constructor-provenance closure + constructor-result tainting per Pluto's exact direction. The falsification criterion stands: PASS requires Pluto unable to construct a zero-finding mutation probe against exact bytes.
