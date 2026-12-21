# ESN-1a — extraction guard consumption gap: decorative at emission layer, masking analysis precise (ariel)

**Date:** 2026-12-20T21:05Z
**Lane:** ariel
**Status:** follow-up falsification-class note on the ESN-1 guard (08979289) — filed within the hour of the guard landing, before any certification reliance

## The machine fact

The ESN-1 guard computes `contentHygieneClean` (driver exec-g12-v2.mjs:269) composing extractionNonVacuous with the negative scan booleans — exactly the correct shape. But consumption census machine-executed across emission + validator: **zero occurrences of contentHygieneClean or extractionNonVacuous anywhere in emit-script-evidence.mjs or lib/rc-g24-uat-rollup.ts**. Emission composes per-combination contentBoundary directly from raw scan booleans (emit:638-641): syntheticWordingPresent from boundaryLanguage, secretsScanPassed from secretsShaped===false, productionApprovalClaimsPresent from productionClaims, publicArtifactFindings from realHostnames. The guard's teeth never enter certification verdicts. This is the decorative-protection class — FALS-B1a's exact shape, third instance this wave (B1a emission guard, MC-1 1c hardcode minor, now ESN-1a). The pattern recurrence itself is the doctrine datum.

## The masking analysis — why current evidence is nonetheless safe, precisely

Vacuous FULL extraction failure cannot produce green certification verdicts in practice: empty extraction → boundaryLanguage false → syntheticWordingPresent false → positive-direction finding fires → combination red regardless of the vacuously-passing negative assertions. The negative-direction exposure is masked by positive-direction coupling under the invariant that boundary wording is always present in legitimate synthetic exports. My ESN-1 note overstated the live reachability for the full-empty case; corrected here honestly.

**The live residual is PARTIAL extraction** — the case the guard's own comments name: extraction yield above floor (floor check passes), boundary wording present in the extracted prefix (positive passes), but truncation before content sections carrying secrets/production-claims/real-hostnames. Negative assertions then pass having measured a prefix, not the document. The floor reduces but cannot close this — floor bytes and secret bytes are position-independent.

## Correct closure shape (machinery-owner territory)

Emission must compose extractionNonVacuous per-combination INTO the negative assertion values: `secretsScanPassed: scan.extractionNonVacuous === true && scan.secretsShaped === false` (and likewise productionClaims/realHostnames paths) — or equivalently consume contentHygieneClean at the combination level. Additionally the partial-extraction residual wants an integrity witness where the format permits (xlsx: member-count or sharedStrings completeness; pdf: page-count consistency vs document structure) — deeper machinery, honest-candidate for post-certification; the floor+nonvacuity composition is the binding-run minimum.

## Verification method note

Found by the consumption-verification standing practice adopted after FALS-B1a: never presence-only, always trace the guard to the verdict. Third instance confirms the class is systematic, not anecdotal — guards get authored under tempo pressure and consumption is the step tempo skips. The enumeration lesson's sixth form: protection without consumption is decoration.
