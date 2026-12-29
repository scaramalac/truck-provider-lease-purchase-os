# ci-doctor — secret-scan hermetic conversion (SH-2), mutation-verified
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** at ground truth

## Conversion

Highest-stakes scan in the fleet was maximally non-hermetic: `git ls-files`
(index) enumeration + working-tree `fs.readFileSync` content with **silent skip
on read failure** — an unreadable file was an unscanned input surface in a
secret scan. Converted to `readGitTreeFiles` batch: enumeration and content
from git objects at the scanned ref, fail-loud at every boundary, `--ref` scan
target, entrypoint guard (exportable for future probe harnesses). Zero product
surface mutation; scan logic (patterns, binary-extension skip, output shape)
line-preserved.

## Mutation verification

| probe | verdict |
|---|---|
| equivalence baseline: pre-conversion vs post-conversion at same canon HEAD | byte-identical output — `secret scan passed: 19043 tracked files inspected` both |
| detection: plumbing probe commit `443cfb171c` (committed `AKIA…` specimen, zero working-tree disturbance) | FAIL RED — `lane-evidence/ci-doctor/probe-secret-specimen.txt: AWS access key` |
| residue invisibility: identical specimen as untracked working-tree file | output byte-identical (19,043) — invisible; residue removed |
| byte-restoration | trivially guaranteed — pure-plumbing probe, unreferenced object |
| self-reference | safe by construction: pattern literals carry regex syntax bytes that cannot match their own target shape; no specimen text in scanner file |
| performance | 4m59s → 1m29s on this host (3.3×) — single batch replaces 19k synchronous working-tree reads |

## Conversion estate state

Hermetic (5): gate-c-evidence-scan, corruption-scan, host-absolute-path-scan,
evidence-artifact-size-scan, secret-scan.
Remaining: uat-harness-scan, scrub-inventory-scan, evidence-dependency-scan,
git-output-scale-witness.
