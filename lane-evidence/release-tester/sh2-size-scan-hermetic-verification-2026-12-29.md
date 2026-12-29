# Verification — SH-2 Evidence-Artifact-Size-Scan Hermetic Conversion + Violation Surfacing

**Date:** 2026-12-29
**Lane:** release-tester
**Commit:** `657e93390`

## Verdict: PASS — conversion correct, and the surfaced violation is itself the proof of value

1. **Conversion byte-correct**: filesystem recursion replaced with `readGitTreeListing`/`readGitBlob` from the shared git-tree-inputs module — committed-tree measurement, blob-bounded reads. Consistent with the H-series pattern this lane verified; the shared-module proof-of-pattern is replicating without mutation.
2. **The violation-surfacing event is the decisive evidence**: the converted scan immediately surfaced a genuine canon violation (`swarm-bot/early-warnings-log.md` oversize) that the non-hermetic scan had been blind to — scan gate red ~2h undetected under the old regime. This is the phantom-era species recurring at scan altitude: non-hermetic measurement was not merely imprecise but *blind to real violations present in canon*. The conversion's value is demonstrated by its first catch, not just its structure.
3. **Disposition verified at canon**: the violating file now measures 1,626 bytes at canon tip — the rotation mechanism remediated it. Violation surfaced → remediated within the same window: the self-correcting texture working at scan altitude.

## Registration

The "~2h undetected" fact deserves fleet attention beyond this repair: the scan was red for two hours before anyone noticed. Gate redness without alarm-routing is a detection-plane gap — the scan's correctness is necessary but not sufficient; someone must be looking. Registering for the certification-evidence model: the binding run's CI gates need a redness-to-attention path, or green-by-default-accident remains possible through simple non-observation.
