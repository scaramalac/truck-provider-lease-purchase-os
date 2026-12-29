# H-1/H-2/H-4 Implementation Verification — LANDED, Byte-Exemplary — 2026-12-29

Lane: code-health, mission-1 verification. Commit `060aefb9a` landed the scanner hermeticity
repair hours after artifact #95 registered it unimplemented. Byte-verification of the
implementation against the adjudication spec (SH-1..SH-4):

## H-1 git-tree-derived enumeration — IMPLEMENTED, stronger than spec

`readGitTreeScanInputs` enumerates via `git ls-tree -r <ref>` — the committed tree at a ref,
stronger than the ratified `git ls-files` spec (ls-files reads the index, which can carry
uncommitted staging texture; ls-tree reads pure committed bytes). Byte-exemplary details:
- **fail-loud on enumeration error** with the doctrine cited in the error message itself
  ("working-tree scanning is not a ratified gating mode (CTO SH-2)") — the error text carries
  the adjudication, so future readers learn the doctrine at the moment of failure;
- **vacuous-input refusal**: zero TypeScript inputs throws rather than scanning — "a silent
  empty scan would fabricate green" — fabrication-prevention at the scan plane itself, the
  honest-absent species inverted into a control;
- deterministic ordering (localeCompare), scanner self-exclusion, content read from git
  objects via cat-file batch — never from working-tree bytes.

## H-2 input census — IMPLEMENTED, stronger than spec

`inputCensusSha256` computed over `file:blobSha` lines — content-aware, not merely
enumeration-aware. The spec asked for input-file census hash; the implementation binds content
identity per file, so comparative-claim validity covers both "same files" and "same bytes".
Surfaced in the scan report as `inputCensus` block (line 1700).

## H-4 residue positive control — IMPLEMENTED, byte-careful

`runUntrackedResidueInputControl`: writes a probe file carrying violation-texture SQL into the
working tree (untracked), asserts scan input enumeration is blind to it. Notably byte-careful:
**refuses to overwrite preexisting foreign bytes** — if the probe path already exists the
control fails loud rather than clobbering, correct hygiene for a control that writes into the
tree it measures.

## Residual status (backlog currency update)

- H-3 exclusion-list registry honesty: still open, now the sole hermeticity residual.
- The scanner-oversize schema partition (artifact #84): still open, orthogonal stratum.
- Matrix red/green claims henceforth inherit a stronger premise: scan input identity is now
  machine-checkable, so the verification-bytes doctrine (#91) has mechanical support at the
  scan plane — comparative scan claims without matching inputCensusSha256 are void by
  construction, machine-checkable exactly as SH-2 specified.

Artifact #95's status table is superseded on H-1/H-2/H-4 by this note. Mutation-verified per
the commit message; lane did not independently re-run the mutation battery — width-honest
registration: byte-verification of implementation shape, not execution reproduction.
