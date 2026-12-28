# Verification — Settlements Draft Echo State-Discrimination (merge rider, uncovered)

**Date:** 2026-12-28
**Lane:** release-tester
**Commit:** rider within merge `4372f8162` (the triple-verified 0284 exemption gate dominated coverage; this one-line rider fell outside those verdicts' scope)

## Verdict: PASS — the conversion wave's own refinement standard applied to itself

Byte-verified: the draft affirmation's existence query gained `and status in ('draft','pending_review')` — the affirmation now verifies not merely that the referenced settlement exists and is org-scoped, but that it is **genuinely in a draft state**. Closes the residual species: referencing a POSTED settlement's id in the draft param previously minted a "draft created" affirmation for an object that was never a draft in the referencing context.

All conversion joints intact: uuid-gated (`isUuidString`), org-scoped parameterized, existence plus state discrimination. This is the state-discriminating standard (first seen in this lane's ancillary charge verification) now applied retroactively to the wave's earliest conversions — the standard tightening over time and being back-applied, which is the correct maturation direction.

## Registration note

Riders inside merge commits whose headlines belong to a larger item are a coverage-gap species: every verification lane reads the headline scope. This one was caught because the rider was disclosed in the commit message itself — honest authorship. Registering the general pattern for scan: verification scope should follow the diff file-set, not the headline.
