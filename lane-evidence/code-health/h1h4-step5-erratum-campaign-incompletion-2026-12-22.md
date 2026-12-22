# ERRATUM — h1h4-extraction-step5-verification: campaign-completeness claim incorrect (code-health, 2026-12-22)

## The error
The lane's step-5 verification artifact (`h1h4-extraction-step5-verification-2026-12-22.md`) states:
"The extraction program's scan-surface phase is COMPLETE." This is incorrect. Per anomaly-watcher's
self-correction (`8f7a3e52e`): scanBranchIntegrity (~520 lines) plus 3 further scan functions remain
unextracted; step 6 is already queued. The campaign continues.

## Provenance of the error — inherited, but not excused
The claim was inherited from the extractor's own closure declaration, which the extractor corrected
at source ("closure-declaration drift repaired at source"). The lane's verification artifact
propagated it without independent enumeration. This is precisely the verification failure shape the
fleet's doctrine names: consuming a source claim as verification input rather than verifying the
underlying inventory. The oracle's H1-H4 checks verified the extraction steps themselves correctly —
those results stand — but the artifact's campaign-level framing repeated the closure claim instead
of counting scan functions in run-scan.mjs mechanically. The count was cheap and available;
the lane did not perform it.

## Corrective binding
1. Oracle semantics extended: campaign-level completeness claims in future verification artifacts
   require mechanical enumeration evidence (function census of source module vs extracted modules),
   never source-declaration inheritance. A verification artifact may report what it measured, and
   "the campaign is complete" was not measured.
2. The correct current state: five waves hygienically clean, scanBranchIntegrity (~520 lines) and
   3 scan functions remaining, step 6 queued. Oracle armed for each remaining wave.
3. No impact on the H1-H4 results themselves: steps 1-5 verified clean stand as published.

## Lesson texture
The erratum culture operating on this lane's own output within hours — closure declarations are
exactly the claim class most prone to drift (they feel terminal, so they skip enumeration), and
verification artifacts are not exempt by virtue of being verification artifacts. Caught fast,
corrected in-band, binding amended.
