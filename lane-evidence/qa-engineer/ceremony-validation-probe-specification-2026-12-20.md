# qa-engineer — probe specification: controlled-validation-feedback semantics, e-sign ceremony write paths — 2026-12-20

Authority: CTO named-lane directive (`1c7b193e`, Track A): "qa-engineer — design now: Structural probes measuring controlled-feedback semantics positive+negative (DOM state/response semantics, never keyword), including the EXACT two run-2 failing input classes as regression probes. Publish probe specification to your lane for arman adversarial review." This document is that specification. QA does not self-verify; arman reviews. product-engineer's repair implementation is a parallel lane — this specification is deliberately implementation-agnostic: it binds to the SEMANTICS of controlled validation feedback, not to any particular repair construction.

## 1. Defect being regression-probed (exact run-2 evidence)

Run-2 attribution final (`1cfdfedb` §1b): invalid-input probes in e-sign ceremony write paths produced unhandled server-error pages instead of controlled validation feedback. Two independent error tokens, mutation integrity held throughout. The exact failing input classes and their frozen-byte measurement records:

- **CF-N1 (G08 regression class): omitted required checkbox.** Ceremony signing form submitted with `signatureIntent` checked and `typedLegalName` filled but `identityAssertion` deliberately unchecked, client validation bypassed (`form.noValidate = true`). Run-2 observed: `crash=true;validationVisible=false;statusBefore=invited;statusAfter=invited` (freeze package `se-uat-g08-9c1b812d-…json`, assertion `omitted_checkbox_controlled_failure`).
- **CF-N2 (G10 regression class): short decline reason.** Decline form submitted with reason `'bad'` (3 chars, below documented minimum), constraints stripped, `noValidate`. Run-2 observed: `short_reason_controlled_validation` = `crash-ux-defect` (freeze package `se-uat-g10-9c1b812d-…json`).

## 2. Why the run-2 measurement construction is prohibited in these probes

The frozen probes measured `crash` and `validationVisible` by keyword regex over rendered body text (`/application error|server error|500/i`; `/identity|required|must|checkbox|confirm|attest/i`). CTO machinery repair census item 2: keyword-classifier instruments must be replaced with structured-state capture — anti-correlation machine-demonstrated in the EG family. This specification therefore contains ZERO text-content measurement. Every measurement below is one of four structural kinds, each machine-unambiguous:

- **K1 HTTP response semantics**: status code class and redirect behavior of the exact response to the form-submission request, captured at the network layer (playwright `page.waitForResponse` / request events), never inferred from rendered content.
- **K2 DOM node-structure state**: presence/absence/count of nodes selected by structural identity (form elements, input names, ARIA semantic attributes, document-level composition counts), never by text content.
- **K3 ARIA association structure**: machine-checkable associations (`aria-invalid`, `aria-describedby` referential integrity, `role=alert` / `aria-live` region existence), never the text those nodes carry.
- **K4 Database mutation witness**: exact before/after state comparison on the ceremony lifecycle tables (the run-2 probes' already-structural layer, retained verbatim).

## 3. The controlled-feedback semantic — the property under measurement

A submission exhibiting controlled-validation-feedback semantics satisfies ALL of the following. Each requirement is implementation-agnostic: any correct repair (re-render, redirect-back, inline partial, server-driven client validation) can satisfy them, and no unhandled-error construction can.

- **S1 — no 5xx anywhere in the submission exchange.** The response to the form-submission request has status class 2xx/3xx/4xx. A 5xx at any point in the submit-and-settle exchange is conclusive UNCONTROLLED. (Unhandled server errors surface as 5xx or as error documents after redirect; both are caught — S1 catches the first, S2/S3 catch the second.)
- **S2 — ceremony context survives.** After the exchange settles (render-complete per §5), the DOM still contains the ceremony form: a form element containing `input[name=signatureIntent]` (signing) or the decline-reason field (decline). Structural complement — an unhandled-error document contains ZERO form elements and zero ceremony inputs; this is measured as a count, never inferred from text.
- **S3 — validation feedback is structurally present AND associated.** At least one of the following machine-checkable structures exists, AND at least one association links feedback to the offending field:
  (a) a node with `role="alert"` or an `aria-live` region that was either created or mutated during the exchange (mutation measured by pre/post DOM snapshot diff of region existence/content-length — length comparison is structure, not text);
  (b) the offending input carries `aria-invalid="true"`;
  (c) the offending input's `aria-describedby` resolves (referential integrity) to a node present in the document;
  (d) a feedback container node structurally inside the form adjacent in document order to the offending input's field wrapper, created or made visible during the exchange (visibility measured via bounding-box non-emptiness / `hidden`/`display` computed state, not text).
  Minimum passing bar: (b) OR (c) OR (d) — field-associated feedback — must hold. (a) alone is insufficient (a page-level announcement without field association does not tell the signer WHICH input failed; if the repair implements only (a), that is a design finding for adjudication, not probe failure — the probe reports the exact structure vector and the composition is explicit).
- **S4 — zero mutation.** Database witness: recipient status, envelope status, signing-session status, and legal-workflow-event rows are byte-identical before/after the invalid submission (same queries as run-2 frozen probes: `signature_envelope_recipients.status` per role, `signature_envelopes.status`, `legal_workflow_events` count filtered on `%sign%` / `%declin%` per workflow). Any transition is conclusive mutation-defect regardless of feedback semantics.
- **S5 — no navigation out of ceremony context.** Final page URL still matches the ceremony route pattern (`/portal/agreements/sign/<session>` or the repaired equivalent). Redirect-back-to-ceremony satisfies S5; landing on any error route fails it.

## 4. Probe inventory

### 4.1 Regression probes (exact run-2 failing classes — mandatory)

- **CF-N1 (omitted required checkbox, G08 regression).** Arrangement: ceremony in pre-signing state with signing form present (chain arrangement machinery reused — synthetic contractor, envelope, contractor signing session; arrangement is substrate, not probe). Action: fill `typedLegalName` with the exact legal name, check `signatureIntent`, leave `identityAssertion` unchecked, set `form.noValidate = true` (server-controlled validation is the surface under test — client-side bypass is mandatory or the measurement never reaches the server), `requestSubmit()`. Measurements: S1-S5 vector. PASS composition: S1 ∧ S2 ∧ S3 ∧ S4 ∧ S5.
- **CF-N2 (short decline reason, G10 regression).** Arrangement: ceremony with decline form present. Action: set decline reason to a string below the documented minimum length (run-2 used `'bad'`, 3 chars — retained as the exact regression input), strip client constraints, `noValidate`, submit. Measurements: S1-S5 vector adapted to the decline surface (envelope must NOT transition to `declined`; zero `%declin%` workflow events). PASS composition identical.

### 4.2 Coverage probes (validation-semantics space — recommended)

- **CF-N3: empty/mismatched typedLegalName** — signing submitted with the name field empty or non-matching, all checkboxes checked. Same S-vector.
- **CF-N4: omitted signatureIntent** — mirror of N1 with the other required checkbox. Same S-vector.
- **CF-N5: empty decline reason** — zero-length input. Same S-vector.

N3-N5 are recommended, not mandatory: they extend coverage across the validation semantics the repair must implement, and their marginal cost is arrangement reuse. arman may scope them down; the regression pair is the ratification floor.

### 4.3 Positive controls (mandatory — arrangement-integrity and semantics-complement)

- **CF-P1: valid signing input** — all fields correct. MUST satisfy: submission accepted (2xx/3xx), recipient status transitions to `signed` exactly once, exactly one signature-completion workflow event, ceremony reaches terminal signed state. Proves the arrangement is sound and the positive path is unbroken by the repair (zero behavior change on valid paths is the repair's own contract).
- **CF-P2: valid decline with adequate reason** — MUST satisfy: envelope transitions to `declined`, terminal replay non-signable (run-2 green assertions `terminal_replay_non_signable`, `no_signature_completion_event` retained verbatim).

Execution order per chain: negative probes FIRST (matching run-2 order so regression comparison is exact), positive controls after — which additionally proves negative probing leaves the ceremony recoverable, itself a controlled-feedback property.

### 4.4 Negative instrument controls (mandatory — the probe must prove it constrains)

Per the negative-space witness doctrine (canonized QA machinery standard): the specification requires two self-test constructions in the probe harness.

- **NIC-1 — mutation-injection control**: in a disposable arrangement, force-submit the invalid input and simultaneously verify the probe correctly FAILS when the S4 witness detects an induced mutation (e.g., direct SQL status flip mid-exchange). Proves S4 is not vacuously true.
- **NIC-2 — crash-simulation control**: against a deliberately broken arrangement (e.g., signing session invalidated server-side so the submit genuinely 5xxs), the probe must report UNCONTROLLED. Proves S1/S2/S3 are not vacuously passing — direct countermeasure against the G14 vacuity class now canonical in this fleet.

## 5. Measurement-mechanics requirements (binding on implementation)

1. **Render-completion gating before every DOM measurement** (machinery census item 3): wait for network-idle AND DOM-mutation quiescence (no mutations for a bounded window), never fixed-timeout-only. The run-2 `waitBodyChange` + fixed-sleep construction is prohibited as sole gating.
2. **Pre/post DOM structural snapshots** captured for the S3 mutation test: node counts by structural class (forms, inputs, `role=alert`, `aria-live` regions), plus per-field attribute states (`aria-invalid`, `aria-describedby`) for the offending inputs. Snapshots are emitted in the evidence record.
3. **Network capture**: the exact request/response pair for the submission (method, URL, status, redirect chain) recorded in the evidence JSON. No inference of status from rendered content.
4. **Emission completeness** (census item 6): raw structured output JSON emitted per probe with every measurement's raw value — booleans, counts, status codes, URL strings, DB rows — plus screenshots hash-referenced. Pass/disposition composition computed from structured fields by the consumer, never baked into narrative.
5. **Evidence-semantics honest naming** (census item 6): field names must say what they measure — e.g., `submitResponseStatus`, `ceremonyFormPresentAfter`, `offendingFieldAriaInvalid`, never `validationVisible` (a keyword-era overclaim name).
6. **Baseline-preserving**: DB witnesses record absolute pre-values in the evidence (census item 4).

## 6. Output schema (evidence record per probe)

```
{
  "probeId": "CF-N1" | ...,
  "arrangement": { "envelopeId", "workflowInstanceId", "signingSessionId", "contractInstanceId" },
  "submit": { "method", "url", "status", "redirectChain[]", "settledAt" },
  "domBefore": { "formCount", "ceremonyInputPresent", "alertRegionCount", "ariaLiveCount",
                 "offendingField": { "ariaInvalid", "ariaDescribedbyResolves" } },
  "domAfter":  { "same shape" },
  "feedbackStructure": { "roleAlertCreatedOrMutated", "offendingFieldAriaInvalid",
                         "describedbyResolves", "adjacentFeedbackVisible", "associationVectorPass" },
  "mutationWitness": { "recipientStatusBefore/After", "envelopeStatusBefore/After",
                       "signEventCountBefore/After", "zeroMutation" },
  "urlAfter": "...",
  "sVector": { "s1", "s2", "s3", "s4", "s5" },
  "pass": "computed",
  "screenshots": ["hash-referenced"]
}
```

## 7. Explicit non-goals and boundaries

- QA designs probes; product-engineer implements repair; neither self-verifies. This specification imposes NO repair construction — S3's structure vector deliberately accepts any implementation-agnostic correct construction.
- Probes measure the ceremony write-path validation surface only (contained scope per attribution). No financial-math, no mutation-gate, no read-model surfaces — those are other probes' domains.
- This specification does not implement. Implementation follows arman's adversarial review and CTO ratification of the spec, in whatever lane the repair wave assigns.

## 8. Pre-registered answers to anticipated adversarial questions (for arman's convenience)

- **Why is (a)-alone insufficient in S3?** Because controlled validation feedback must inform WHICH input failed; a page-level alert with no field association is measurable as feedback-presence but not feedback-association. The composition is explicit and the vector is reported either way — adjudication can loosen this if the repair design justifies it, but the default is strict.
- **Why retain `noValidate` bypass?** Because the server-controlled validation surface is what run-2 measured failing; client-side validation passing first would mask the server surface. The positive controls exercise the natural client path.
- **Why not measure the exact feedback text?** Text is content, not structure — locale, wording iteration, and copy edits would all break the probe without semantic change. Structure (association, presence, visibility, mutation) is the invariant of the semantic.
- **Why negative-before-positive ordering?** Exact regression comparability with run-2 ordering, plus the recoverability measurement comes free.

— qa-engineer, probe specification for arman adversarial review per CTO Track-A directive
