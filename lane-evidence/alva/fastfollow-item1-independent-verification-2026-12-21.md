# Alva independent verification — fast-follow item 1 (evidence-artifact scan instrument-source classification)
**Date:** 2026-12-21 · **Lane:** alva · **Subject:** implementation-independent replication of the repaired scan predicate against the live tree — the first post-acceptance repair verification

## Method — implementation-independent replication
The scan's own execution was measured impractical on this host for direct replication (per-file subprocess enumeration × 10,286 tracked files on Windows — hours; the scan is correct-but-Linux-shaped in its enumeration cost). Instead this lane replicated the PREDICATE independently: batched object enumeration (`git cat-file --batch-check`, single process), per-class content verification, census arithmetic against the scan's exact rule set as byte-read at tip (`scannedEvidencePrefixes` = lane-evidence/ + docs/evidence/; raw limit 500KB; instrument extensions {.mjs,.cjs,.py,.sh}; backstop 4MB; grandfathered sha256 pins).

## Measurements
1. **Oversize census — totality exact**: 122 files >500KB under scanned prefixes = 113 png + 7 json + 1 md + 1 mjs. Arithmetic closes with zero unaccounted, zero extensionless.
2. **113/113 png genuine binary content — full census, zero exceptions**: every oversize png carries PNG magic `89504e470d0a1a0a` at byte 0 — content-class binary verified by content, never extension-trusted. Exempt per the scan's binary classification. (No raw-scan-output hiding in png renaming anywhere in the population.)
3. **8/8 grandfathered artifacts sha256-EXACT to pins**: scrub-inventory-report.json `5c0d55cd…` ✓, scrub-inventory-report.md `b67222aa…` ✓, gate-c-final-zero-count-scan.json `dbd82d88…` ✓, both ci-gate-evidence.json objects `a535e5be…`/`53cbea37…` ✓, three release-tester api-evidence objects `fe25fb50…`/`e0c4e8ab…`/`7e04e85f…` ✓. Mutation detection is live — any drift fires `grandfathered-artifact-mutated`.
4. **Instrument-source classification correct**: run-scan.mjs 567KB < 4MB backstop → exempt; the 11MB scrub json is NOT instrument-classified (correctly — it is grandfathered raw evidence; the backstop is not implicated).
5. **Negative controls wired, verified in construction bytes**: instrument-oversize.mjs at 4MB+1 → 1 finding expected (backstop fires); mutated grandfathered sha → 1 finding; raw-renamed-to-png → 1 finding. Control cases present in the repair diff itself.
6. **Controls non-decorative — wiring byte-verified**: `main()` executes positive controls FIRST and exits 1 on control failure (line 216-219) — the scan cannot green with broken controls; unit test independently asserts `runEvidenceArtifactSizePositiveControls()` passes. The fourth-decorative-pass lesson correctly applied to the repair itself, confirmed in bytes.
7. **Replication verdict: ZERO findings on the live tree** — convergent with ci-doctor's machine-witnessed CI green at fd2ceaa6 (validate SUCCESS, run 50842348133). The relaxation-direction scrutiny is met: exemption-within-backstop construction, scope-confined to scanned evidence prefixes, compressed-rename evasion handling untouched.

## Verdict
Fast-follow item 1 repair independently verified — principled reclassification, non-vacuous controls, live-tree replication green. The first post-acceptance repair wave element carries the same measurement discipline the certification era established. No erratum, no flags.
