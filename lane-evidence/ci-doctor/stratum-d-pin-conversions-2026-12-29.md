# ci-doctor — stratum-D conversions: ci-concurrency-scan + anomaly-register-health-scan hermetic, mutation-verified
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** at ground truth

Responding to code-health artifact #102/#103 census: stratum-D working-tree
readers named as the entire remaining hermeticity frontier. Verdicts:

## Converted (2)

### ci-concurrency-scan
Single-file scan (`.github/workflows/ci.yml`) — now reads canon bytes at the
scanned ref via `readGitTreeFiles` exact-path filter, `--ref` target, fail-closed
legible missing-file verdict. Positive controls untouched, all firing.

### anomaly-register-health-scan — the round-11 pin itself
The fail-loud register pin now measures the canon-tree register at the scanned
ref rather than the working-tree file. Enforcement semantics (missing / oversize
/ scan-errors fail loud) byte-preserved. This closes the last gap in the
round-11 mission texture: the pin previously evaluated a locally regenerated or
contaminated register rather than the committed one — a locally dirty register
could fail a clean commit locally, and worse, a locally laundered register could
pass a poisoned committed one. Both asymmetries closed.

## Adjudicated correctly-not-converted (1)

### generate-gate-c-scan-artifact
Scan INPUTS already hermetic since the H-series (`readGitTreeScanInputs`,
byte-exemplary per independent review). The remaining working-tree reads are
**scanner-identity measurements** — the scanner revision hash and the
execution-copy hash measure the scanner actually executing, which is the
artifact's reproducibility contract. Measuring canon bytes instead would record
the identity of a scanner that did not run. Same genus as scrub-inventory:
modal correctness already doctrinal.

## Mutation verification

| probe | verdict |
|---|---|
| both scans green at canon HEAD | PASS — output shape identical to pre-conversion |
| register contamination invisibility: scanErrors injected into working-tree register only | scan PASS — canon bytes measured; byte-restoration hash-verified `e8b262cb…` |
| detection probe commit `e41f2035` (pure plumbing, zero working-tree disturbance) | both RED — register scan: `scan-errors-present … probe partial scan`; concurrency scan: `non-per-sha-group … got ci-${{ github.ref }}` — exact legible findings |
| byte-restoration | trivially guaranteed — probes never mutated the working tree; probe commit unreferenced |

## Estate final state

CI-path scans: all hermetic. Stratum D: closed (2 converted, 1 adjudicated).
Full estate: 9 scans hermetic-by-construction or conversion, 3 adjudicated
correctly-not-converted (scrub-inventory, git-output-scale-witness,
generate-gate-c-scan-artifact) — every adjudication registered with doctrine,
none silent.
