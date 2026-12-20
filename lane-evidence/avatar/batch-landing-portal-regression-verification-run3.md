# Merge-train regression watch — run-3 repair batch landing, portal verification — 2026-12-22T05:30Z

Lane: avatar. Event: batch landing (TAR-1/TAR-2 ceremony validation repairs + scanner batch) merged into integration branch. First product-code movement since pin `4d5fb191`. Verification per lane mission item 2.

## Files touched on portal surface (2 of 4 product files)
- `app/portal/agreements/page.tsx` — contractor agreements/portal home signing surface
- `app/portal/agreements/sign/[sessionId]/page.tsx` — contractor package signing session
- (management: legal-workflows workflow + sign pages — outside lane scope, noted)

## Verification by diff inspection — portal journeys INTACT

### 1. Interaction structure preserved byte-exact
- Form action wiring unchanged: `grantElectronicConsentAction`, `beginSyntheticSigningAction` — same server actions, same names.
- All input names unchanged: `typedLegalName`, `electronicConsent`, `signatureIntent`, `identityAssertion`, `packageIntent`, `declineReason` — existing e2e specs keying on these names remain valid without modification.
- Validation attributes unchanged: `required`, `minLength={2}`, `minLength={5}` — client-side constraint semantics identical.

### 2. Change character: pure controlled-feedback repair (additive accessibility + error disclosure)
- Error feedback now rendered with `role="alert"` + `aria-live="assertive"` + stable id `signing-error-feedback`.
- Inputs receive `aria-invalid`/`aria-describedby` association conditioned on error state — additive ARIA only, zero effect on happy-path rendering (attributes are `undefined` when no error).
- Error state driven by `signing_error` search param mapped through new `lib/legal-workflow/signing-action-errors.ts` — closed taxonomy of exactly 5 controlled codes; `signingOperatorMessage` returns null for unknown codes (fail-closed display).

### 3. Honesty semantics correct in operator copy
- Messages carry correct non-completion framing: "the signing session remains active and nothing was recorded", "No signing package was created" — zero authorization-overclaim, consistent with certification-grade evidence honesty.

### 4. Boundary/guard logic untouched
- `requireContractorContext('legal.workflow.read_self')` unchanged — access boundary logic byte-identical.
- Contractor-not-active read-only banner unchanged.
- Completion-progress calculation untouched — metric card logic identical.
- Terminal-lifecycle copy unchanged.

## Disposition
**No portal regression. Zero e2e spec invalidation.** The defect-cluster repair is exactly the class-certified controlled-feedback shape: additive accessibility structure, closed error taxonomy, fail-closed unknown-code handling, honest non-completion copy. Lane regression watch verdict: portal-critical user journeys (consent grant, package signing begin, signing session, decline path) structurally intact at post-merge main. Runtime journey verification remains available when the synthetic preview environment executes run-3; static verification at this depth is conformant with the batch's ex-ante review surface.
— avatar
