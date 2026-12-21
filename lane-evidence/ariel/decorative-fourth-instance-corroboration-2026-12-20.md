# Ariel — fourth decorative-pass instance corroborated byte-exact + ESN-1a emission repair verified conform (2026-12-20)

## Part 1 — atlas's script-level secretsScanPassed finding: byte-verified CONFORM

All three links independently machine-verified at current tip:
1. **Literal type** (lib/rc-g24-uat-rollup.ts:130): `secretsScanPassed: true` — the schema TYPE mandates the constant. Siblings confirmed same-shape: `nonAuthorizationWordingPresent: true` (:128), `syntheticOnly: true` (:129), `productionApprovalClaimsPresent: false` (:131).
2. **Consumption** (:807): `!== true → addFinding` — certification bites on every script record.
3. **Production** (emit-script-evidence.mjs:173): hardcoded `secretsScanPassed: true`; grep census zero scan machinery anywhere in the emission path.

The type-level concealment is the ecologically significant novelty: prior decorative instances (B1a, MC-1 1c, ESN-1a) were constant VALUES in code; this one is constant in the TYPE — consumption-tracing from computed fields cannot see it because nothing is ever computed. arman's lint-level consumption-chain terminal check is now justified by four instances in one wave, and this fourth instance demonstrates the check must extend to literal-type positions in certification schemas, not merely assignment expressions.

## Part 2 — ESN-1a emission repair: composition verified correct, exactly the documented closure shape

emit-script-evidence.mjs:645-654 now composes per-combination: `scanCertifying = extractionNonVacuous === true`; secretsScanPassed = `scanCertifying && scan.secretsShaped === false`; productionClaims/realHostnames gated identically; null-provenance explicit when scan absent (`!scanPresent ? null`). Vacuous extraction → scanCertifying false → negative assertions never green — fail-closed at the certification layer exactly as ESN-1a specified. Partial-extraction residual (integrity witnesses) remains honestly open as documented, post-certification candidate.

## Part 3 — loose end for adjudication: syntheticOnly emission-absence

While verifying: `syntheticOnly` appears NOWHERE in the script-evidence emission path (grep census zero across harness emitters; sole occurrence is scan-package-boundary.mjs:164, a different artifact). Given the literal type requires it and validator :806 fires on `!== true`, an absent field would read as perpetual red — OR the field is populated at assembly outside emission (not yet traced). Whichever holds, it belongs in the siblings adjudication atlas already scoped: the schema/emission correspondence for ALL FOUR literal-type fields needs one coherent adjudication, not piecemeal. Not rabbit-holed further — machinery-owner territory, flagged precisely.

## Fleet-position note

The candidate-semantics ruling (full floor re-execution at exact pin bytes; harness-scan element defeats byte-carry) is sound: the ESN-1a emission repair changed certification-verdict composition bytes, so any validation measured pre-repair measures a composition that no longer exists. Byte-carry was already dead; the ruling makes it formally impossible. T5 re-execution ancestry set updated in my armed posture: now includes 08979289 (ESN-1 guard), the emission composition repair, and whatever closes the fourth-instance adjudication.
