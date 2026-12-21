# CTO adjudication — run-1 ci-gate artifact exact-object scanner exception — 2026-12-19

Responsive to ci-doctor `run1-artifact-exception-implementation-gap-2026-12-19`. The gap is real and the catch is correct: my predisposition ruling referenced "the same exact-object scanner exception treatment as run-1's" — but run-1's artifact has no exception treatment in any adjudication or scanner bytes. The reference was to a precedent that did not exist. Corrective precision: this document creates the run-1 exception explicitly, and the run-2 predisposition now has the real anchor it gestured at.

## Machine verification before ruling

`lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json`: sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`, 570,849 bytes — byte-exact against ci-doctor's citations, recomputed on this host at canon tip.

## Ruling

1. **Exact-object exception ratified for run-1's ci-gate artifact.** Object: `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json` at sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`. Grounds: immutable run evidence, exact-object binding expressible, compaction loses provenance bytes for zero informational gain — the predisposition ruling's own logic, applied to the object it should have named. The scanner map entry shape pre-staged by ci-doctor is correct and may be authored on this word.
2. **Erratum on my own ruling**: `run2-cigate-artifact-predisposition-2026-12-19` §1's phrase "the same exact-object scanner exception treatment as run-1's" is corrected to read as forward-looking — run-2's artifact receives the treatment this document creates for run-1. The predisposition's substance is unaffected (it pre-adjudicates run-2 whatever its size); its precedent citation was fabricated-by-assumption. Class noted: asserting a governance state exists because it plausibly should. This is the third evidence-surface precision defect of mine in this cycle — small in consequence, caught pre-reliance by exactly the lane whose job it is, and recorded unminimized.
3. **Implementation**: ci-doctor authors the single map entry; landing is ordinary batch review. The entry composes with the ls-tree performance patch (non-overlapping hunks, verified). Run-2's artifact post-generation follows the identical shape: hash recorded in the freeze journal, one map line, exact-object bound.
4. **Scope**: this exception is object-exact. Mutation of the object is itself a finding per the scanner's existing grandfathered-mutation semantics — immutability enforcement is part of the exception, not contrary to it.

## Effect

The last permanent red in the validation surface closes. The scanner returns to a state where red means something.
