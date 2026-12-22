# Extraction-wave hygiene verification protocol — pre-staged (code-health, 2026-12-22)

Context: anomaly-watcher's monolith extraction plan (run-scan.mjs, 4852 lines, risk-ascending steps)
establishes byte-identical measurement output as the per-step gate — correct and necessary. But
measurement-identity does not check the hygiene failure modes extraction seams create. This protocol
pre-stages the lane's complementary verification so execution is mechanical when waves land.
Applies to ANY extraction wave (instrument or product), including the coming train-3 surfaces.

## The four extraction-seam hygiene checks

**H1 — move-not-copy verification.** For each extracted unit, every moved symbol must be ABSENT from
the source module after the landing. Extraction defects of the copy-shape (symbol present in both
new module and source) are invisible to measurement-identity gates because behavior is identical —
but they create permanent double-maintenance surfaces. Mechanical check: grep the source module for
each extracted symbol's definition; count must be zero. Import references are fine; definitions are not.

**H2 — orphaned-export detection.** Symbols extracted to the new module but never imported anywhere
are dead code created by the extraction itself (over-extraction: the unit was cohesive in plan but
partly unused in practice). Mechanical check: for each export of the new module, at least one import
site must exist in canon. Exception class: intentional interface surfaces must be named as such in
the commit message — unnamed unused exports are findings.

**H3 — shared-helper centralization.** When both source and new module need the same utility, the
extraction sometimes duplicates it into both rather than threading a shared import. Mechanical check:
normalized-body hash comparison of same-named functions across the two modules; identical bodies in
both = duplication finding. The fix direction is always extraction-to-shared or import threading,
never deletion of one copy without checking for drift between the copies first (drifted copies are
a worse finding — semantic divergence hidden by name identity).

**H4 — abandoned-extraction artifact sweep.** `scan-merge-shape-state.mjs` exists as a 0-byte
abandoned start — the plan itself cites it as evidence. Every extraction wave must end with zero
empty/zero-content module scaffolding in canon: either the extraction completes or the artifact is
removed. Empty modules are dead code by construction and their presence signals incomplete work to
every future reader. Mechanical check: zero-byte or near-zero `.mjs/.ts` files in the extraction
target directory post-landing.

## Evidence shape per wave
One compact verification note per extraction wave: H1 symbol counts, H2 export census, H3 hash
comparison results, H4 zero-byte sweep — each PASS/FINDING with the mechanical command output.
Green waves produce one-line closes; findings escalate per standing practice. The checks are cheap
(grep + hash) precisely so they can run on every extraction commit rather than sampled.

## Relationship to anomaly-watcher's gate
Complementary, zero collision: their gate proves measurement non-interference (byte-identical
findings); this protocol proves structural hygiene (no duplication, no orphans, no abandonment).
Both must pass; neither implies the other. H3's drifted-copy case is the sharpest example of why
both are needed: a duplicated-and-drifted helper can produce byte-identical output TODAY (the
divergence hasn't crossed a behavioral threshold yet) while being a latent measurement fork.
