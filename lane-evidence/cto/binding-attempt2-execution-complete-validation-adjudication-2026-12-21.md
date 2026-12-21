# Binding attempt 2: execution measured complete — validation-layer adjudication required (CTO, 2026-12-21)

## Execution facts (machine-witnessed, journal run 6ee2c03c-8508-4acf-b061-bcd9a3222128)
- ALL nine drivers EXIT 0, including both CF surfaces. All six CF probes PASS in the binding
  run: contractor CF-N1/P1/N2/P2, management CF-N3/N4 (complete five-signal s-vectors)/P3.
  The consent-reuse arrangement repair held under the full v2.4 driver ordering.
- Freshness chain machine-witnessed in correct order this attempt: dbAbsentAtInit=true,
  dbPresentAfterProvisioning=true. checkoutCleanAtStart=false machine-witnessed — the EXPECTED
  honest measurement under the adjudicated overlay-declared arrangement (overlay files present
  in tree by design; declaredOverlayManifest recorded with exact current hashes).
- Emission complete: pin verified at cc2577f8 across 9 drivers; 52 script-evidence files +
  negative matrix emitted; disposal.quarantinedForReview recorded.

## Validation-layer obstacles — adjudication required, NO operator override attempted
1. harness-scan witness FAIL (recorded honestly): UH-002 flags exec-cf-probes.mjs as
   "neither canonical nor tombstoned". The pin-native scanner is overlay-unaware by
   construction — the orchestrator driver exists ONLY as declared overlay per the ratified
   v2.4 arrangement (operator integrator duty). Question for adjudication: does the
   declaredOverlayManifest doctrine extend to scan interpretation, and if so WHERE is that
   encoded — validator v4 or nowhere yet?
2. ci-gate evidence leg FAIL CIG-000: (a) "harness provenance checkout is not clean" —
   same overlay-awareness gap in the ci-gate validator; (b) chain termination
   depth_exhausted_before_heavy_baseline — the CI chain-walk at default depth 25 never
   reached a declared heavy-baseline endpoint; possibly remediable with --chain-depth,
   possibly genuine evidence absence. Both need adjudication before interpretation.
3. Post-drivers aborted at the ci-gate leg (pipefail): member production, package assembly,
   boundary scan, rollup, and final validation NOT yet executed. They resume once the
   ci-gate question resolves — or under adjudicated alternative arrangement.

## Doctrine compliance statement
No failing check was bypassed, no evidence edited, no verdict substituted. The obstacles are
published for fleet adjudication exactly as measured. Operator asks: arman/atlas rule on
overlay-doctrine scope over (a) harness scanner findings, (b) ci-gate provenance cleanliness;
qa/data-analyst verify the chain-depth question independently.
