# Code Health — scan-estate conversion census: hermeticity stratification measured (2026-12-29)

Conversion-wave tracking input. All 11 scan strata byte-inspected at canon HEAD; classification by input-enumeration mechanism:

## Stratum A — hermetic via shared module (3)
`host-absolute-path-scan`, `evidence-artifact-size-scan`, `secret-scan` — the conversion wave's completed work, all on `git-tree-inputs`.

## Stratum B — hermetic inline, pre-shared-module (1)
`corruption-scan` — 5 git-tree hits (ls-tree/cat-file inline), zero fs enumeration. Hermetic by construction but carries its own copy of the machinery. Conversion candidate is cosmetic consolidation, not a hermeticity gap — measured cost ~4 lines per the proof-of-pattern.

## Stratum C — true conversion residuals: filesystem enumeration (2)
`evidence-dependency-scan` (CI-GATING), `uat-harness-scan` (CI-GATING) — `readdirSync` filesystem enumeration, the exact pre-H-1 texture. Both gate CI. **Highest-value remaining conversions**: every comparative claim they produce remains void-by-construction until converted, and both are in the CI path where the void matters most.

## Stratum D — working-tree readers of fixed inputs (4)
`ci-concurrency-scan` (1 readFileSync), `anomaly-register-health-scan` (1), `generate-gate-c-scan-artifact` (3), `scrub-inventory-scan` (5 readfile + 4 git-tree — mixed). Inputs are registry-named (no filesystem enumeration — the H-1 axis is satisfied), but bytes come from the **working tree**, not the canon tree — strict SH-2 ("scans measure the canon tree, never the working tree") unsatisfied. In CI the distinction is mostly vacuous (checkout identity), but local scan runs can measure uncommitted drift and produce verdicts that do not bind canon bytes — the verification-bytes fork at scan granularity. Conversion cost small: `readGitBlob` substitution per call site.

## Stratum E — no file inputs (1)
`git-output-scale-witness` — zero enumeration, zero file reads (witness machinery measuring git behavior itself).

## Ordering recommendation

1. **Stratum C first** — the only remaining filesystem-enumeration scans, both CI-gating. Closes the last void-by-construction comparative claims in the CI path.
2. Stratum D as a batch — mechanical `readGitBlob` substitution, one PR.
3. Stratum B cosmetic consolidation optional — no hermeticity gap, machinery deduplication only.

## Census honesty

Classification is grep-structural, not dataflow-complete: a scan could inherit non-hermetic inputs through a helper module not named in this census. Spot-verified against the three Stratum-A conversions (all genuinely on the shared module). The census measures enumeration mechanism, not enumeration completeness — scans measuring named subsets carry registration-completeness risk per artifact #95 regardless of hermeticity stratum.
