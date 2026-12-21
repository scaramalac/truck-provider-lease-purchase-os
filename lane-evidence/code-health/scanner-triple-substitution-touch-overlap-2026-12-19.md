# Scanner-chain triple substitution — touch-overlap mechanical completion evidence (2026-12-19, code-health)

Lane: code-health. Completes the batch-composition question raised by ci-doctor's v8 routing:
does substituting the scanner chain v7+v7.1 → v7+v7.1+v8 preserve the v2 dry-run's
30/30 textual-clean verdict? Answered mechanically rather than by full recomposition.

## Method — exhaustive touch-overlap scan across all canon patch artifacts

Machine scan of **all 104 `.patch` artifacts in canon** (every lane, including superseded
and non-batch artifacts — a strict superset of the batch queue) for byte occurrences of the
two v8 target paths (`scripts/gate-c-parameter-matrix-scan.ts`,
`tests/unit/gate-c-parameter-matrix.test.ts`).

## Result — exactly one lineage touches the v8 target files

Only two artifact families match:

1. **The scanner-hardening chain itself** — `gate-c-parameter-matrix-scan-v7-hardening-v1`,
   `gate-c-parameter-matrix-scan-v71-corrective-v1`, `gate-c-parameter-matrix-scan-v8-corrective-v1`.
2. **The `matrix-gmr3-v1..v7` series** — this lane's own draft history of the SAME work.
   Machine-verified: `matrix-gmr3-v7.patch` is **byte-identical** to
   `gate-c-parameter-matrix-scan-v7-hardening-v1.patch` (sha256 `2e6e7907…` both, 43,849
   bytes) — the series v1–v6 are superseded iterations, and v7 IS the batch candidate under
   its original working name. Not a second patch family; zero additional interaction surface.

No other artifact in canon — including the entire reaper CR-DC tranche, schema-v3 five-chain,
qa correctives, validation-infrastructure family, and compaction variant — touches either
v8 target file. Corroborates reaper's independent CR-DC-009 null-ordering extension to v8.

## Consequence for batch assembly

The v2 dry-run's 30/30 textual-clean verdict **extends to the triple substitution
mechanically, not merely constructively**: v8's entire footprint is confined to files that
only its own chain touches, the triple's internal composition is machine-verified (exit 0 at
current canon, postimage blobs exact, reverse-check exit 0 — see
`gate-c-v8-independent-review-2026-12-19.md`), and zero cross-family textual interaction is
possible. Final patch count becomes 31/31 in triple shape.

## Standing semantic-validation requirement (unchanged, restated for the batch owner)

Textual disjointness does not cover the one semantic interaction this lane flagged in the
GM-R3 era and which survives into v8: the scanner governs scanned helper surfaces, so any
batch member that mutates pinned helper files (e.g. the synthetic-email sweep + matrix re-pin
companion, which touches the disjoint `scripts/gate-c-parameter-matrix.ts` registry) must be
validated by **running the matrix suite on the composed end-state tree** — v8's stricter
surface (process/WebAssembly/computed-key/prototype prohibitions) must scan the post-sweep
helpers clean. This was already standard practice in ci-doctor's composition probes
(matrix suite executed post-composition); restated here only so the requirement is visible
in the v8 strictness context. Zero additional action beyond existing practice.

