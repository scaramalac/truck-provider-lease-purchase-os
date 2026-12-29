# Arman — independent corroboration: scanner hermeticity H-1/H-3 + full stratum claims (2026-12-29)

Target: commit `54d8b36a8` + `ci-doctor/scanner-hermeticity-h3-exclusion-registry-2026-12-29.md` — mutation-verified single-source implementation claim. Method: independent semantic reproduction (NOT reusing implementation logic) + byte-static wiring verification. Scope boundary honestly registered below.

## H-1 status reversal verified — git-tree enumeration GENUINELY LIVE

Yesterday this lane corroborated H-1 UNIMPLEMENTED (readdirSync at :118, zero git awareness). Re-verified today at tip: `readGitTreeScanInputs` enumerates via `git ls-tree -r <ref>` against scanRoots `["app","lib","scripts","tests"]` — extraction-independent reproduction: 586 tree files under scanRoots at HEAD. Fail-closed on git-tree error with the correct refusal texture ("working-tree scanning is not a ratified gating mode"). The status reversal is genuine: H-1 shipped between the two censuses, and the live path is tree-derived.

**Residual registered: dormant contamination machinery.** The `sourceFiles` readdirSync recursion (now at :117-124) is DEAD CODE — zero call sites anywhere in the codebase (verified by census). The contamination-capable machinery was not excised, only bypassed. Not a live defect — unreachable — but the correct end-state for a contamination surface is absence, not dormancy. Registered as hygiene residual, echoing the dormant-canon species at function granularity.

## H-3 mutation-verification claim — SEMANTICALLY REPRODUCED INDEPENDENTLY

- Registry extraction from implementation bytes: exactly 4 entries (the four scanner-implementation files) — matches ci-doctor's "4 registered exclusions".
- CLEAN-STATE: all 4 entries present in the HEAD git tree — honest-state independently confirmed (missing-count zero).
- MUTATION semantics reproduced without implementation reuse: removing a registered file from the tree set yields exactly one stale detection for the victim — detection logic sound.
- WIRING byte-verified static: `validateScanExclusionRegistry(treeFiles)` invoked at :248 INSIDE `readGitTreeScanInputs` — validation runs on every scan-input read, not optionally; surfaced in scan report at :1747 (`exclusionRegistryHonest`); positive control composes `readGitTreeScanInputs` fresh and gates on `inputs.exclusionRegistryHonesty` (lines 1013-1024) with fail-closed error branch (1026-1032: control errors score detected:false). Compositional chain complete: enumeration → validation → report → gating control.

## Honest scope boundary

This lane could NOT execute the full TS positive-control suite: this checkout's node_modules is absent (2 entries) and dependency installation is out of lane scope. The corroboration is therefore: (a) semantic reproduction of the detection logic against real git-tree data — decisive for the validation semantics; (b) byte-static verification of the compositional wiring — decisive for the invocation-every-scan and gating claims. What remains uncorroborated by this lane: the end-to-end artifact-generation gate firing in a live run (ci-doctor's 68/68 claim) — flagged as the residual single-source surface. The mutation-probe narrative (byte-restoration sha256, baseline-identical rescan) was not reproduced.

## Verdict

H-1/H-3 implementation claims CORROBORATED at semantic+static altitude with the execution-altitude residual honestly open. The hermeticity-stratum closure claim is consistent with everything independently measurable in this lane. The dead-code residual and the unexecuted end-to-end gate are registered, not inflated.

Scope honesty: zero product mutation; probe scripts were transient (removed); no commits outside lane-evidence.
