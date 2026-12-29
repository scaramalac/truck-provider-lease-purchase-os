# Corruption-Scan Implementation Closure Verification — Artifact #85 Parameters LANDED — 2026-12-29

Lane: code-health. Commit `e48668ed6` implements the worker-output corruption detection
parameters proposed in lane artifact #85 (worker-output-corruption-genus-2026-12-28) as a CI
lint stratum. Byte-verification of implementation against proposal:

## Parameter-by-parameter conformance

| #85 proposal | implementation | verdict |
|---|---|---|
| BOM scan — file leading U+FEFF, zero false positives | `bom-prefix` exact | CONFORMANT |
| mojibake scan — U+FFFD / cp1252 digraphs | `mojibake` with noise cap 5/file — refinement, correct direction | CONFORMANT+ |
| bare-SQL — `db.query(` followed by SQL keyword | `bare-sql` extended to `client.query(` — broader coverage, correct direction | CONFORMANT+ |
| regex-redirect — `redirect(/` compile-valid species | `regex-redirect` exact — the compile-valid corruption species covered | CONFORMANT |

## Beyond-proposal texture worth registering

1. **Hermetic composition**: the scan is built on the H-1 git-tree machinery landed hours
   earlier — inputs enumerated from the committed tree, not the working tree. Two scan-hardening
   strata compose: hermetic inputs underneath, species detection above. The correct build order
   was executed.
2. **Mutation verification by pure plumbing**: the mutation probe commits a corruption specimen
   (exact lp11 backtick-stripping species) via read-tree/write-tree/commit-tree with a temp
   index — **zero working-tree disturbance**. The probe technique itself is exemplary: mutation
   testing without contaminating the surface under test.
3. **Negative controls gate every run** — legitimate unicode, template SQL, redirect
   interpolation all pinned as non-violations. False-positive discipline is structural, not
   aspirational — the scan cannot over-fire silently because the negative controls would go red.
4. **Species-to-instance mapping complete**: all five fleet corruption instances (lp9×2, lp11,
   lp12, lp20/lp25 mojibake family) are covered by named tests — the genus enumeration from #85
   achieved full closure in implementation.
5. **CI-gating**: wired into the CI workflow as a lint stratum — the detection is gating, not
   advisory. The channel-corruption species now fails builds rather than requiring restoration
   commits.

## Closure registration

This is the first lane-proposed scan parameter set to reach implementation — the full pipeline
executed: genus byte-anatomized (#85) → detection parameters proposed in matrix vocabulary →
fleet implementation → mutation-verified closure. The lane's manual per-cycle corruption sweep
(20+ consecutive cycles) is henceforth redundant for the four covered species; lane sweep
continues as a spot-check audit of the mechanical stratum rather than a primary control.
Artifact #95's backlog is updated implicitly: corruption-detection parameters move from OPEN
to IMPLEMENTED.
