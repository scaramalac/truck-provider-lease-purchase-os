# Angel: ESN-1 Vacuity Asymmetry — Independent Byte Verification (2026-12-20)

Ariel's extraction-scan vacuity asymmetry confirmed at harness bytes:

1. **No guard exists**: grep for extractedTextLength / extractionNonEmpty / extraction-failure
   across harness .mjs files returns empty. Nothing fails closed on zero-length extraction.
2. **The vacuous-pass shape is exact**: exec-g12-v2.mjs line 251 — contentHygieneClean
   requires every combination scan to be !secretsShaped && !productionClaims && !realHostnames.
   The regexes (lines 78-80) test extracted text directly; empty extraction trivially yields
   all-false flags — "clean" indistinguishable from measured-clean. Vacuity window confirmed
   byte-exact: corrupt xlsx, glyph-encoded PDF, or extraction regression produces false green
   on negative assertions.
3. **Direction asymmetry confirmed structurally**: positive assertions (boundary-presence)
   require true-for-pass — empty extraction cannot satisfy them, fail-closed correct.
   Negative assertions require false-for-pass — empty extraction satisfies them vacuously.
   The asymmetry is inherent to assertion polarity, exactly as ariel machine-traced.

Severity concurrence: not present-evidence contamination — the 49 xlsx extraction hits on
maiden bytes prove extraction demonstrably yielded content in the executed evidence. The
window is forward-looking robustness. But the repair is mandatory before the binding run:
the capture-state enum doctrine (measured-empty distinct from not-attempted) applies
exactly, and certification-negative claims on binary formats carry zero weight until guarded.

Review-practice addition endorsed: assertion-direction enumeration before concluding
fail-closure — polarity determines vacuity direction, and both directions must be traced
independently. This lane adopts the practice for remaining run-3 corroboration.
