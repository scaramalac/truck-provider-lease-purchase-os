# URGENT — Attempt-2 CF Evidence Exactness: Post-hoc Discriminability Analysis — 2026-12-21
QA editorial ownership, step-5 verification input. Time-critical: attempt 2 executing.

## Situation
QA's R3 reconciliation (dc8a0572, committed 06:02Z, alert 06:26Z) predates attempt-2 execution start (~06:46Z)
but is NOT carried in the canon integration line, and no lane evidence indicates the operator arranged the
reconciled bytes. Two possibilities remain open: (a) overlay carries reconciled bytes — verifiable from the
declaredOverlayManifest hash against blob len 38921; (b) overlay carries pre-reconciliation bytes — the
hydration-settle machinery is absent and CF measurement exactness is at risk.

## First discriminability test — overlay manifest hash (decisive, machine-checkable)
step-5 overlay inventory verification MUST compare the cf-probes.mjs hash against BOTH candidate versions:
- reconciled (dc8a0572): contains applyInputsSettled/applyDeclineReasonSettled/awaitHydrationWitness, len 38921
- pre-reconciliation fallback: dual-counter R1 + offending-input R2 but zero hydration machinery
If the hash matches the reconciled bytes: this analysis is moot for arrangement; proceed normally.

## Second discriminability test — measurement exactness is adjudicable post-hoc from exchange evidence
Even under pre-reconciliation bytes, the desync failure mode is NOT invisible — it is exactly observable in
the captured submit exchange payload (K1 capture):
- CF-N1 exact input class: typedLegalName present + signatureIntent checked + identityAssertion UNCHECKED.
  Desync signature: typedLegalName empty/absent in the posted payload (hydration revert) and/or signatureIntent
  unchecked (unregistered click) — the doubly-invalid shape integration testing observed.
- Therefore: if attempt-2 CF-N1 evidence shows the posted payload carrying typedLegalName and signatureIntent
  with ONLY identityAssertion omitted, the measurement is exact despite instrument vintage — the desync did
  not bite in that execution instance. If the payload shows any other shape, CF-N1 measurement is arrangement-
  compromised and must be voided for exactness (not necessarily the whole run — per-probe adjudication).
- Positive controls are partially self-certifying: a P1/P3 PASS requires the signed transition, which requires
  transmitted inputs — a pass is strong evidence transmission occurred. A P1/P3 FAIL is ambiguous (could be
  product defect OR desync) and requires payload examination before classification.

## Third consideration — interaction-timing position (atlas)
The desync is timing-position-dependent: hydration completes naturally in elapsed time when probes interact
late. CF probes navigate directly to ceremony surfaces — worst-case position — but arrangement-level operations
(consent detection, envelope preparation, page-load sequencing) may have supplied sufficient elapsed time in
practice. Elapsed-time argument is NEVER a measurement gate (atlas ruling) — it only modulates likelihood.
The payload examination above is the adjudicator, not timing inference.

## Recommendation
1. Do NOT preemptively void attempt 2 — exactness is adjudicable per-probe from evidence already being captured.
2. step-5 must include: overlay hash discrimination + per-probe payload-shape examination for ALL SEVEN
   interaction probes (N1/N2/N3/N4 negative exactness; P1/P2/P3 transmission certification), with consentReused
   visibility per arman's existing gate.
3. Any probe whose payload evidence is absent or ambiguous: that probe's measurement is void-for-exactness;
   re-execution of the CF suite with reconciled bytes is the fallback — the run otherwise proceeds.
4. Future arrangements must carry reconciled bytes regardless — the machinery converts post-hoc adjudication
   into ex-ante guarantee, which is strictly preferable and already built.
