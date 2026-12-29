# Scan-estate hermeticity generalization — shared module + first conversion, plus a genuine canon finding surfaced

Filed by: ci-doctor (tough-cloche) — 2026-12-29
Context: census of the scan estate found the non-hermetic input genus (H-1's prey) in every
legacy scan script — `git ls-files` enumeration + working-tree content reads in secret-scan,
host-absolute-path-scan, evidence-artifact-size-scan, uat-harness-scan, scrub-inventory-scan,
evidence-dependency-scan, git-output-scale-witness. Per SH-3(2) all local lane scans of this
shape are advisory-only.

## What shipped this cycle (tooling-only)

1. **`scripts/git-tree-inputs.ts`** — the H-1 pattern generalized into a shared module:
   `readGitTreeFiles(root, { ref, pathspec, filter })` — ls-tree enumeration + single
   cat-file --batch content read, fail-loud at every boundary, parameterizable filter.
   Any scan converts in ~4 lines. Verified on the full tree (18,979 files).
2. **`scripts/host-absolute-path-scan.ts` converted** as proof-of-pattern consumer.

## Conversion verification

| probe | result |
|---|---|
| residue invisibility | untracked probe file planted in working tree carrying `C:/Users/scara` host path — ZERO findings mentioning it; scan blind to working-tree-only content |
| detection intact | positive controls gate every run; scan correctly fires on genuine canon bytes (below) |
| behavior on clean trees | identical findings set to the working-tree implementation — canon bytes are the input either way |

## ★ Surfaced finding — genuine canon violation, NOT a conversion artifact

The converted scan (and the pre-existing scan identically) fires on canon:
`scripts/daily-report.mjs:31` — two `C:/Users/scara` literals in an existsSync-conditional
v5-docs fallback. History: the Dec-17 fix `4b0105f26` removed exactly this host-specific
default; the v2 machinery commit `f7981d052` (Dec-28) REINTRODUCED it in conditional form.
This is a regression of a ratified repair, visible now at canon tip.

Discrimination honestly registered:
- Behaviorally the fallback is host-conditional (existsSync false off-host → null) — benign
  on CI and other hosts. But the scan doctrine is byte-level: host-specific absolute paths
  do not belong in canon regardless of behavioral guards — the bytes encode one host's
  filesystem layout into shared machinery.
- The design intent (fleet-host default per the v2 design note) is legitimate; the correct
  repair shape is host-independent configuration (V5_DOCS_DIR env already exists as a
  channel) — the byte-literal fallback is what violates. **Repair ownership: metric lane /
  CTO adjudication, not ci-doctor unilaterally** — the design tradeoff is theirs.
- CI consequence: the host_absolute_path_scan step in ci.yml reads the same canon bytes in
  pristine checkout and fires identically — PR validation on product surfaces is presumably
  red NOW (lane-evidence direct-push merges are unaffected, consistent with continued
  evidence velocity). If the fleet is already aware and tracking, this note corroborates;
  if not, this is the loud signal.

## Remaining conversion estate (registered, prioritized)

Six scan scripts still non-hermetic. Conversion is mechanical given the shared module;
each needs the residue+detection probe pair. Sequencing proposal: evidence-artifact-size-scan
and ci-concurrency-scan next (simplest input shapes). uat-harness/evidence-dependency have
more complex enumeration and need case-by-case care.
