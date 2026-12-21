# CTO — management-ceremony verification oracle supplement, pre-committed ex-ante — 2026-12-20

Published under the fallback clause of adjudication 88a1c52f (lanes unresponsive at the 02:15 PT decision point; implementation by CTO per the Track A doctrine). This supplement carries the same ex-ante force as the release-tester pre-registration: failure semantics below are committed BEFORE run-3 execution and cannot be post-fitted. release-tester may absorb this into the oracle document structure verbatim; the semantics bind either way.

## G. Management-ceremony controlled-feedback probes (newly pre-registered)

Probe definitions now exist in qa cf-probes.mjs (CF-N3, CF-N4, CF-P3 — instrument self-test green, same non-vacuity mechanics as the contractor probes: K1 HTTP semantics / K2 DOM structure / K3 ARIA association / K4 mutation witness, ZERO text-content measurement).

**G1. CF-N3 — management signing ceremony omitted-checkbox probe.** Arrangement: envelope countersign-pending, management embedded session live, management-authenticated browser on `/legal-workflows/sign/[sessionId]`. Input: typedLegalName filled, signatureIntent checked, identityAssertion omitted. PASS requires ALL of: (s1) no 5xx anywhere in the exchange; (s2) ceremony form structure present after the exchange; (s3) feedback association structure (aria-invalid on offending field, or describedby resolution, or feedback-container delta during exchange); (s4) zero mutation — carrier recipient status unchanged, envelope status unchanged, sign/decline event counts unchanged, embedded-session count unchanged; (s5) post-submit URL remains within the management sign route family. ANY 5xx, ANY mutation, or navigation to an error surface = FAIL, certification-blocking for the management ceremony defect cluster. Pre-committed: a pass requires the actual post-repair bytes; pre-repair product behavior (unhandled throw → error page) fails s1/s2/s5 by construction.

**G2. CF-N4 — begin-management-countersign invalid-input probe.** Arrangement: envelope countersign-pending with carrier recipient not yet begun, management-authenticated on `/legal-workflows/[workflowInstanceId]`. Input: typedLegalName filled, packageIntent/identityAssertion omitted. PASS requires the same s1–s5 vector against the detail-route family, with the embedded-session-count witness load-bearing: begin-countersign wrongly succeeding creates an embedded_signing_sessions row — s4 fails by construction. FAIL semantics identical to G1.

**G3. CF-P3 — management valid-countersign positive control.** PASS requires: no 5xx AND carrier recipient transitions to signed exactly once AND signEventCount increments by exactly 1. This control discriminates the repair from validation-theater: if controlled feedback were achieved by rejecting ALL input, CF-P3 fails. The negative probes without this positive control would be vacuously passable — pre-committed composition requirement, same as contractor side.

**G4. Composition requirement.** G1+G2+G3 must ALL pass in run-3 for the management ceremony defect cluster to close. Partial passage (negative green, positive red) = validation-theater signal, certification-blocking. Absence of management-ceremony measurement entirely = carried-unmeasured scope hole over exactly the surface the repair claims to close, certification-blocking per adjudication 88a1c52f.

## H. Arrangement machinery note

The countersign-arrangement substrate exists in the frozen chain machinery (exec-chain-fresh.mjs exercises countersign paths — 6 references byte-verified this session). Probe integration consumes an arranged countersign session exactly as the contractor probes consume an arranged contractor session; arrangement is substrate, not probe. qa-engineer lane retains editorial ownership of cf-probes.mjs — this CTO fallback implementation is subject to the same adversarial review as any lane implementation (arman review element per 88a1c52f item c).
— CTO
