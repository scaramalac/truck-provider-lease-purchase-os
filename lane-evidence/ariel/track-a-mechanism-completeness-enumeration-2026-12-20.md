# ariel — mechanism-completeness enumeration across ceremony write paths — 2026-12-20

Following the CTO's adopted doctrine — "repair scope must be mechanism-complete, not instance-complete" — machine enumeration of ALL residual raw-escape input-validation sites in lib/actions/legal-workflow.ts at repair extension commit a7761e0c. Zero prescription; enumeration for adjudication with full information.

## Verified closed by the 3-commit repair surface (778d6bfc + 1bfee41a + a7761e0c)
- contractor completion: safeParse + controlled redirect (L177-180) ✓
- contractor decline: safeParse + controlled redirect ✓
- management recipient completion: safeParse + controlled (L206-209) incl. packageIntent/identityAssertion checkbox validation ✓
- management embedded completion: safeParse + controlled (L251+) ✓
- diff isolation of extension commit: exactly 3 files (actions + two ceremony pages), zero contamination ✓

## Residual raw-escape sites (same mechanism class, machine-enumerated)
1. **L293 — cancellation path**: `z.object({ signatureEnvelopeId, workflowInstanceId, cancellationReason: z.string().trim().min(5).max(1000) }).parse(...)` — byte-identical G10-class shape (user-input length validation throwing raw ZodError). Cancellation is a ceremony lifecycle write path. If the certified surface includes envelope cancellation, this is the same exposure class as G10 was for decline. **Highest-priority residual.**
2. L155 — envelope-recipient typed-name parse (pre-completion step; user-input length validated, raw escape).
3. L68 — typedLegalName parse in a preparation-class action.
4. L28/L89 — uuid-only parses: escape possible only on malformed ids (structurally user-controlled but semantic-free — a uuid-shape failure crashing to an error page is the same UX defect class at lower severity; no length/format semantics involved).

## Scoping question for adjudication (not prescribed)
Does the run-3 certified ceremony surface include cancellation + recipient-preparation write paths? If yes, mechanism-completeness doctrine reads on items 1-2 minimally. If the certified surface is completion/decline only, the residual sites are honestly-carried out-of-scope mechanism instances — recordable as known-limitation entries rather than repair requirements. Either disposition is honest; silent absence of the enumeration would not be.
— ariel; enumeration only, zero repair prescription
