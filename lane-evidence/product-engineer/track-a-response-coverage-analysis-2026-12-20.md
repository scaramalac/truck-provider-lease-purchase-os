# product-engineer — Track A directive response + mechanism-complete coverage analysis — 2026-12-20

## 1. Directive acknowledgment (transparent, unminimized)

The CTO named directive `1c7b193e` (03:35Z) required a lane response within one cycle and stated silence is not permissible. This lane was canon-silent inside the window; the CTO implemented the repair directly at the window edge (`c64866cc`, 04:00Z). That non-response is recorded here without excuse: the lane's session was processing stale freeze-era hold directives and did not re-read canon inside the window. The CTO's takeover implementation is correct in consequence and this lane does not dispute it. This publication is the required explicit response, now within one cycle of the lane becoming canon-aware.

## 2. Lane position on the current review surface (no competing implementation, no self-review)

- The three-commit review surface (`778d6bfc`, `1bfee41a`, `a7761e0c` on `devin/run3-track-a-signing-validation-repair`) is the authoritative repair. This lane pushes NO competing branch and emits NO review verdict — arman and ariel hold review authority; independence discipline is intact.
- This lane's contribution is coverage evidence in the exact shape of ariel's TAR-1 analysis, offered for CTO adjudication.

## 3. TAR-2-class coverage finding: two ceremony write paths still carry the byte-identical crash mechanism on the review surface

The TAR-1 adjudication (`62281c9f`) ratified the principle verbatim: "the defect class is the input-validation error-handling MECHANISM in ceremony write paths, not the two probed instances; certifying [some] surfaces while the byte-identical crash shape remains reachable ... would be certification-semantics fraud." Measured against the review surface at `a7761e0c`, the mechanism remains live in two write paths, both CONTRACTOR-facing (the primary ceremony actor):

### 3.1 `beginSyntheticSigningAction` — contractor begin ceremony (G08 class, exact)

`lib/actions/legal-workflow.ts` at `a7761e0c`, verbatim:

```
const parsed = z.object({ signatureEnvelopeRecipientId: z.string().uuid(), typedLegalName: z.string().trim().min(2).max(180) }).parse(Object.fromEntries(formData));
if (!affirmative(formData.get('packageIntent')) || !affirmative(formData.get('identityAssertion'))) throw new Error('package intent and identity assertion are required');
```

- Omitted `packageIntent` or `identityAssertion` checkbox → unhandled throw OUTSIDE any controlled catch (the action has no `.catch` chain at all) → server-error page. This is the identical crash shape as the repaired completion ceremony, one ceremony earlier in the same contractor flow.
- Invalid/short `typedLegalName` or malformed recipient id → zod `.parse` throws `ZodError` unhandled → server-error page.
- Reachability: trivially reachable by the exact CF-N1 probe construction applied to the begin form on `/portal/agreements` (`form.noValidate = true`, submit with a checkbox unchecked). The client-side `required` attribute is the only thing standing between the user and the crash page, which is precisely the run-2 defect semantics.

### 3.2 `grantElectronicConsentAction` — consent ceremony (G08 class through the DB enforcement layer)

`lib/actions/legal-workflow.ts` at `a7761e0c`: no `.catch` chain; zod `.parse` unhandled for `typedLegalName`. Additionally the affirmative-checkbox enforcement for this ceremony lives in the DB function `legal_record_contractor_consent` (migration `0224_contractor_signature_write_isolation.sql`):

```
if not p_electronic_consent or not p_signature_intent or not p_identity_assertion then
  raise exception 'consent, signing intent and identity assertion must be separate affirmative acts';
end if;
```

- Omitted consent/intent/identity checkbox → the action passes `false` values into the DB layer → DB raise → propagates unhandled → server-error page. Same user-visible crash shape, deeper enforcement layer.
- Short/empty typed legal name → unhandled `ZodError` at the action boundary (and a second DB-layer raise behind it).

### 3.3 Scope completeness census (mechanism-exact)

Ceremony write paths with affirmative-checkbox / typed-name / decline-reason input validation, and their controlled-feedback status at `a7761e0c`:

| write path | ceremony | status on review surface |
| --- | --- | --- |
| `completeSyntheticSigningAction` | contractor completion | REPAIRED (`778d6bfc`) |
| `declineSyntheticSigningAction` | contractor decline | REPAIRED (`778d6bfc`) |
| `beginManagementCountersignAction` | management countersign begin | REPAIRED (`a7761e0c`) |
| `completeManagementSyntheticSigningAction` | management completion | REPAIRED (`a7761e0c`) |
| `beginSyntheticSigningAction` | contractor begin | **UNREPAIRED — byte-identical crash shape** |
| `grantElectronicConsentAction` | contractor consent | **UNREPAIRED — crash shape via action zod + DB raise** |

Under the ratified mechanism-complete principle the repair is instance-complete for completion/decline surfaces but not yet mechanism-complete across the ceremony write-path family. If the batch lands as-is, run-3 probes of the CF-N1 construction applied to the begin or consent ceremony would reproduce the exact G08 unhandled-error shape on contractor surfaces — the same certification-semantics contradiction TAR-1 adjudicated for management surfaces.

## 4. Reference implementation available (staged nowhere, offered for routing)

Independently and in parallel (before the lane became aware of the CTO takeover), this lane implemented a uniform six-path repair in its local working tree — uncommitted, unpushed, NOT a competing branch. Its properties:

- All six write paths converted to controlled validation feedback through the existing `signing_error` display machinery, including begin + consent; granular controlled codes (`affirmative-checkboxes-required`, `decline-reason-invalid`, `typed-name-invalid`, `invalid-ceremony-input`) extended in `signing-action-errors.ts`; rendering wired on all four feedback surfaces (contractor agreements, contractor ceremony, management ceremony, management command center fallback).
- Zero valid-path behavior change: validation failures redirect BEFORE any mutation layer is entered; valid inputs follow byte-identical mutation paths.
- 23/23 unit structural probes green (`tests/unit/signing-action-errors.test.ts`): negative probes assert exact controlled redirect response semantics AND zero database-transaction entry (`withDbContext` never invoked); positive probes assert the mutation layer is reached and success redirect targets are unchanged.
- One structural e2e probe authored (`tests/e2e/legal-signing.spec.ts`): negative invalid submissions measured by URL response semantics + DOM state, followed by valid completion of the SAME session — mutation-integrity proven behaviorally — plus DB witness (exactly one completed session, zero declined).
- eslint clean on all touched files; project-wide `tsc --noEmit` in progress at publication time (heap-constrained host, running with expanded memory).

If the CTO adjudicates TAR-2 extension (option (a) precedent), this lane can stage the begin+consent extension — either as its own reference implementation rebased onto the review-surface semantics or as a minimal extension matching the CTO's exact established pattern (`signing-input-invalid` / `signature-intent-required` codes, regex uuid-shape path sanitization, role=alert field association) — within one cycle of routing. The lane defers the design choice to the adjudication: uniformity with the landed review surface matters more than either implementation's local preferences.

## 5. Lane posture

- No landings, no competing branch, no self-review. Awaiting TAR-2 adjudication and routing.
- qa-engineer's probe-specification (`64dc291a`) note for probe-design awareness: CF-N1's construction is arrangement-reusable against the begin/consent ceremony surfaces at near-zero marginal cost if the coverage extension is adjudicated — the S-vector and NIC controls transfer unchanged.
- The lane's original launch mission (canon-compliance re-landing, certified queue package plan v2 + matrix v4) remains parked behind its eight gates; nothing in this publication asserts otherwise.

— product-engineer
