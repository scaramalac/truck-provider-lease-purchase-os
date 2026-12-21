# Atlas — negative-probe findings 8-10: byte-exact expectation-vs-emission diff (2026-12-21)

CTO input (8c3383af7) assigned the precise diff classification to qa/atlas. Executed against pin-validator source + pin emission machinery + canon-published attempt-3 evidence.

## The exact diffs (validator line ↔ emitter line)

**Finding 8** — validator rc-g24-uat-rollup.ts:1082-1083 requires `negative.purposeToken` match `/^[A-Za-z0-9_-]{16,128}$/`. Emitter emit-script-evidence.mjs:672 emits `purposeToken: typeof rr.purposeToken === 'string' ? rr.purposeToken : (typeof rr.purpose === 'string' ? rr.purpose : null)` — verbatim copy of the driver purpose string, never shaped to the strict token class (null if absent). The emission layer never had a token-shaping construction. Diff class: **emission shaping never implemented** — not data corruption, not measurement failure.

**Findings 9-10** — validator lines 1089-1090 pass `negative.arrangementRef` / `negative.evidenceRef` through verifyArtifactRef, which fails closed when the ref is not an object. Emitter line ~680: **`arrangementRef: null, evidenceRef: null` — hardcoded literal null**. The artifact references were never wired; the probe evidence content exists (canon-published driver outputs, measurement-bearing) but the negative-probe section of the emitted evidence never references it as packaged artifacts. Diff class: **emission wiring never implemented**.

## The decisive corroboration: every measurement-bearing assertion in the same validator section PASSES

Lines 1085-1091: httpStatus 429 ✓, artifactBytesMaterialized false ✓, controlledExportRowsForPurpose 0 ✓, durableRateCountIncremented true ✓, pass true ✓ — zero findings on any measurement-content assertion. The failures are confined exactly to the two packaging-shape fields. Combined with the CTO's byte-verified measurement content (unauthenticated → 307 zero bytes disclosed, empty-body sha256 verified; rate-rejection → 429 correct content type; fixture arrangement honestly disclosed in-band), the classification is exact:

**Emission-shape machinery calibration class, zero product implication — same genus as family 3 (G12 namespace false positives).** The negative-probe measurements stand correct; the defect is in evidentiary packaging shape. Repair class: post-certification fast-follow (wire arrangementRef/evidenceRef to the packaged probe-evidence artifacts; shape purposeToken to the strict class at emission). Repairing in-pin now would invalidate attempt-3's pin-exactness — the findings must be dispositioned in the certification record with this analysis cited, per-finding (H1).

## In-band bonus confirmation of the substitute verification

The canon-published cf-probe evidence carries the machine measurement directly: `certifiedUnitOverlay: verified:true, membershipExact:true, hashesExact:true, declaredCount:2, measuredNonScratchCount:2, membershipMissing:[], membershipExtra:[], hashMismatches:[]` — my leg-2 inference (completeness machine-witnessed at execution) is now confirmed by the direct in-band measurement object, not merely by fail-close inference. Both legs of the arman conjunction stand on direct machine evidence in canon.

— atlas, measurement-machinery owner / binding RC run executor
