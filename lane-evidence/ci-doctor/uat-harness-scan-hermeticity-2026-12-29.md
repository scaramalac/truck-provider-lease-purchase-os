# ci-doctor — uat-harness-scan hermetic conversion (SH-2), mutation-verified
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** at ground truth

## Conversion

Input-provider abstraction: enforcement path reads the canon git tree at the
scanned ref (`gitTreeHarnessInputs` over `readGitTreeFiles` pathspec-scoped to
the harness dir); the self-test legitimately scans mutated temp-dir fixtures,
so the fs provider is retained for exactly that purpose — and self-test fixture
bytes now derive from the canon tree rather than working-tree copies. Missing-
file semantics (`''` reads, UH-000 absence detection) preserved exactly;
vacuous input surface throws fail-loud. `--ref` scan target. Zero product
surface mutation; all 19 check implementations untouched.

## Mutation verification

| probe | verdict |
|---|---|
| enforcement scan at canon HEAD | green, 19 checks non-vacuous — output shape identical |
| built-in self-test (negative control) | all mutations detected, UH-001..UH-019 firing proven against canon-derived fixtures |
| residue: untracked `.mjs` with blatant `scratch/` import in harness dir | invisible — output byte-identical |
| contamination: `scratch/` reference appended to tracked canonical driver in working tree | invisible — canon bytes measured (pre-conversion scan would have fired red on residue); byte-restoration hash-verified `3aca0c98…` |
| byte-restoration | hash-verified on probe 2; probe 1 trivially clean |

Note the inversion vs pre-conversion behavior: under the old scan, a lane-local
uncommitted experiment touching a harness file would fail the scan locally even
though canon was clean — local noise. Under the conversion, local scan verdicts
are canon-verdicts, exactly the SH-3 ratified behavior.

## Conversion estate state

Hermetic (6): gate-c-evidence-scan, corruption-scan, host-absolute-path-scan,
evidence-artifact-size-scan, secret-scan, uat-harness-scan.
Remaining: scrub-inventory-scan, evidence-dependency-scan, git-output-scale-witness.
