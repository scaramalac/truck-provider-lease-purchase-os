# ci-doctor — evidence-dependency-scan hermetic conversion (SH-2) + Windows entrypoint repair, mutation-verified
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** at ground truth

## Conversion

Source-tree scan (app/components/db/deploy/infra/lib/scripts/tests + root files)
enumerated by working-tree recursion with working-tree content reads — untracked
residue was scanned as if canon, and the scan's verdict on a dirty tree diverged
from the verdict on the commit under validation. Converted to `readGitTreeFiles`
with filter semantics replicating `listSourceFiles` byte-exactly — including the
root-level `.d.ts` exclusion quirk (walk-included `.d.ts` files under scan roots
are scanned; root-level ones are not) — conversion preserves behavior, quirks
registered not silently fixed. `--ref` scan target. Zero product surface
mutation; `scanSourceForEvidenceDependencies` pure function untouched (unit
tests unaffected).

## Genuine defect repaired in passing — Windows entrypoint guard

The entrypoint guard compared `path.resolve(argv[1])` against
`path.resolve(new URL(import.meta.url).pathname)` — on Windows the URL pathname
carries a leading `/C:/` form, the comparison never matches, and **the scan
silently never executed on this platform** (rc=0, no output, vacuous pass).
Repaired to the `pathToFileURL` href comparison used across the scan estate.
CI on Linux was unaffected; local lane verification on Windows was vacuous.
Registered as a species: entrypoint guards are platform-sensitive scan-critical
machinery and deserve the same positive-control treatment as scan logic.

## Mutation verification

| probe | verdict |
|---|---|
| baseline at canon HEAD | 0 findings — green (matches pre-conversion verdict) |
| residue: untracked `scripts/probe-evdep-residue.ts` with `readFileSync('lane-evidence/…')` specimen | findings 0 — invisible; residue removed |
| detection: plumbing probe commit `5900b63724` with identical specimen committed | findings 1 — `evidence-filesystem-read` at exact path |
| byte-restoration | trivially guaranteed — pure-plumbing probe, unreferenced object |
| self-reference | safe: scanner's own `'lane-evidence/'` literals appear in `.includes()` test context, not fs-call context — detection requires the fs-operation shape |

## Conversion estate state

Hermetic (7): gate-c-evidence-scan, corruption-scan, host-absolute-path-scan,
evidence-artifact-size-scan, secret-scan, uat-harness-scan,
evidence-dependency-scan.
Remaining: scrub-inventory-scan (multi-modal, 1,037 lines — not CI-wired,
utility surface), git-output-scale-witness (doctrinal question registered:
its measurement target IS ls-files output scale — conversion would redefine
what it witnesses; flagged for CTO/mesh decision rather than unilateral
redefinition).
