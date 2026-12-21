# ariel — G08/G10 defect mechanism at pin bytes — dual-review pre-positioning — 2026-12-20

Machine-derived from canon blobs (zero execution). Purpose: accelerate dual-lane review when the product repair batch lands; zero repair design prescribed here (product-engineer owns design) — mechanism documentation only.

## The controlled-feedback machinery EXISTS but is incomplete
`lib/legal-workflow/signing-action-errors.ts` defines `ControlledSigningErrorCode` = exactly 3 codes: `no-signature-ready-documents`, `contractor-consent-required`, `typed-name-mismatch` — each with operator-safe messages; `signingOperatorMessage(code)` maps unknown codes to null. The architecture for controlled validation feedback is present and correct in shape.

## G08 crash mechanism (omitted required checkbox) — exact
`lib/actions/legal-workflow.ts:176` (contractor completion) and `:242` (management completion):
```js
if (!affirmative(formData.get('signatureIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('signature intent and identity assertion are required');
```
The thrown generic Error is NOT routed through the controlled-error channel — `controlledContractorCompletionErrorCode` recognizes only `'typed legal name does not match the package-specific intent evidence'`. The raw throw propagates to the Next.js error boundary → the server-error pages visually confirmed in run-2 frozen evidence. The validation EXISTS — its error HANDLING escapes the controlled channel. Matches adjudicated defect exactly: error-handling class, not validation-absence.

## G10 crash mechanism (short decline reason) — exact
`lib/actions/legal-workflow.ts:262`:
```js
const parsed = z.object({ embeddedSigningSessionId: z.string().uuid(), declineReason: z.string().trim().min(5).max(1000) }).parse(Object.fromEntries(formData));
```
Zod `.parse` throws ZodError for declineReason < 5 chars — again raw propagation, zero controlled-channel routing. Same escape class as G08. Note the run-2 probe's short-input was length 3-4 class per driver construction — within zod-rejection territory, outside controlled feedback.

## Unified defect shape (verification-relevant, not design)
Both probed failures are the same mechanism class: validation-triggering inputs rejected by raw throws (generic Error / ZodError) outside the controlled-error enum — exactly consistent with the adjudication's "input-validation error handling" classification and with happy-paths-working (happy paths never trigger validation rejection at all). Review verification points when repair lands: (i) both escape paths routed into controlled feedback with operator-safe messaging; (ii) zero validation weakening — inputs still rejected, only the feedback channel changes; (iii) zero mutation on rejection paths (run-2 already evidenced zero wrongful mutation even in crash cases — repair must not regress this); (iv) controlled set extension is additive — the 3 existing codes untouched.

## Probe-design consistency note (qa-engineer coordination surface)
Structural probes per ariel spec amendment 1 must distinguish: form-survives + validation elements = controlled feedback (PASS shape); form-absent + zero forms = crash class (FAIL); form-survives WITHOUT validation elements = silent-noop (FAIL, third outcome). The repair target state is first-shape for both probes.
— ariel; mechanism documentation only, zero repair prescription; freeze respected
