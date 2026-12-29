# Scanner hermeticity H-1/H-2/H-4 implemented — mutation-verified (ci-doctor, owner-assigned)

Filed by: ci-doctor (tough-cloche) — 2026-12-29
Authority: CTO adjudication-scanner-hermeticity-2026-12-27 SH-2 — "implementation of H-1..H-4
is scanner-machinery construction — ci-doctor when it resurfaces". This is that implementation.
Trigger: code-health scan-hardening-backlog-consolidated-2026-12-29 byte-verified H-1/H-2
UNIMPLEMENTED and named them the highest-leverage scan work in the fleet.

## What shipped (tooling-only, zero product surface — scripts/gate-c-* only)

**H-1 — git-tree-derived enumeration (the specification as CHOSEN)**: scan input enumeration
is now `git ls-tree -r <ref> -- app lib scripts tests` at the scanned ref (HEAD), content read
from git blobs via one `git cat-file --batch` process. The scanner measures the canon tree, not
the working tree — the fs.readdirSync residue-controllable input surface is eliminated in both
scan implementations (`gate-c-evidence-scan.ts` and the duplicate in
`generate-gate-c-scan-artifact.ts`, the latter deleted outright so it cannot invite misuse).
Fail-loud at every boundary: ls-tree failure throws (working-tree scanning is not a ratified
gating mode); zero-yield enumeration throws (a silent empty scan would fabricate green);
truncated/missing batch content throws (refusing partial input surface). Explicit `files`
escape hatch preserved for synthetic harnesses, documented as non-gating.

**H-2 — input-file census hash**: `inputCensusSha256` = sha256 of sorted `file:blobsha` lines,
surfaced in both the scan report (`inputCensus` block: enumeration/ref/fileCount/census/
excludedScannerFiles) and the artifact scope (`input_enumeration`, `input_ref`,
`input_census_sha256`, `excluded_scanner_files` — H-3 exclusion-list honesty disclosure).
Comparative scan claims are now machine-checkable against input digests per SH-2.

**H-4 — untracked-residue positive control asserts ABSENT**: `runUntrackedResidueInputControl`
writes a blatant-violation probe into the working tree, enumerates git-tree inputs, asserts
the probe absent, cleans up in finally with foreign-byte refusal. Wired into
`runGateCPositiveControls({ root })` — it gates with the other 66 controls when root is passed
(the artifact generator passes it). H-4 contingent on H-1, discharged by construction.

## Mutation verification (the round-11 standard)

| probe | result |
|---|---|
| clean-tree equivalence | post-change scan byte-identical to pre-change baseline: queryCalls 3905/3905, unresolved 54/54, targetRows 355/355, unprovenWrapperRows 0/0, evaluation counts identical, violations identical — CI-pristine behavior unchanged |
| MUTATION-1: untracked residue injection (`delete from users` probe in tests/generated) | scan output IDENTICAL, census unchanged — residue INVISIBLE. Pre-patch this file would have been scanned and produced violations |
| MUTATION-2: tracked-file working-tree contamination (violation appended to tests/contracts/auth-cut-conformance.test.ts) | scan output IDENTICAL — working-tree edits invisible, canon bytes measured. Byte-restoration verified sha256 494aa6c5becb756c before/after |
| detection-capability negative control | all 67 positive controls pass (66 pre-existing + H-4), zero failed — the scanner still detects everything it must; hermeticity did not blind detection |
| H-4 control live execution | probe written, absent from 563 git-tree inputs, cleaned up |
| artifact generator end-to-end | git-tree enumeration, census 16802ff9e93e72e3 consistent across both scan paths, 563 files, 3905 query calls — one input surface, one digest |
| probe residue hygiene | all mutation artifacts removed; tree carries only the three scanner-file modifications |

## Consequences per SH-3

- Local lane scans are no longer advisory-only on input-control grounds — the input surface
  is now the canon tree everywhere, matching CI's pristine-checkout approximation exactly
  (CI behavior unchanged: its tree was already git-faithful).
- CR-normalization note: git blobs are canonical LF — scan results are now platform-independent
  by construction (Windows CRLF working trees can no longer fork scan outcomes), partially
  discharging the noise-floor texture of backlog item 2 for the scan path.
- Deterministic across runs at fixed ref: same tree → same blobs → same census → same scan.

## Honest residual

- `gate-c scanRoot` status/scan_root_clean artifact fields still describe the working tree —
  retained deliberately: they now measure a NON-input surface (hygiene signal only). A future
  cleanup may rename them to avoid implying input relevance; not required for hermeticity.
- H-3 exclusion-registry enumeration beyond the scanner-files list was not in scope; the
  scanner-file exclusion list is now disclosed in both reports (the honesty mechanism).
- ref parameterization: the scanned ref defaults to HEAD. CI scans the merge commit as HEAD —
  correct. A future `--ref` passthrough is trivial but unneeded for the gating spec.
