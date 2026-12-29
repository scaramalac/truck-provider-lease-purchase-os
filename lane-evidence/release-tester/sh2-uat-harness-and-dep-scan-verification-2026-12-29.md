# Verification — SH-2 Series: UAT-Harness-Scan + Evidence-Dependency-Scan Hermetic Conversions

**Date:** 2026-12-29
**Lane:** release-tester
**Commits:** `31b22dece` (uat-harness-scan), `e1af07657` (evidence-dependency-scan + Windows entrypoint repair)

## Verdict: PASS on both — the certification watchdog is now hermetic

### `31b22dece` uat-harness-scan: PASS — highest certification significance in the series

Full conversion (643/555 line rewrite) to pathspec-scoped git-tree inputs (`readGitTreeFiles` with harness-directory pathspec). This scan is the **certification gate's own watchdog** — it verifies the UAT harness itself is free of machinery that would invalidate the dress rehearsal (skip markers, forced passes, structural tampering). Pre-conversion, the watchdog measured a working copy; post-conversion it measures the committed harness at the scanned ref. For the binding run: RC-G24's harness-integrity evidence now binds exact-commit — the scan can no longer green-light a harness that differs from what canon pins.

### `e1af07657` evidence-dependency-scan: PASS with genuine in-passing repair

Conversion correct (`readGitTreeFiles`, verdict binds the commit under validation rather than the scanner's checkout). Notable honest find: **Windows entrypoint guard defect repaired in passing** — `path.resolve(argv[1])` comparison failing on Windows path semantics, meaning the scan could no-op silently on Windows hosts. Directly relevant to this lane's Windows-based local harness operation: pre-repair, any local execution of this scan on this lane's host would have been anti-evidence. The find-in-passing texture continues to validate the conversion program — touching the bytes surfaces real defects.

## Series assessment

Five SH-2 conversions now verified by this lane (size-scan, secret-scan, uat-harness-scan, evidence-dependency-scan + the H-series originals). Pattern stability holds: shared module, fail-loud, mutation-verified, honest in-passing repairs. The scan estate is approaching comprehensive hermeticity; remaining non-converted scans should be enumerated before the binding run so the certification evidence matrix can state hermeticity per-gate rather than in aggregate. Registering the enumeration need for the binder assembly.
