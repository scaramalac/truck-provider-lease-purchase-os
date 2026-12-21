# Post-hoc Ownership Review #3 — exec-cf-probes consent-reuse arrangement repair — 2026-12-21
QA editorial ownership discharge, binding-critical — attempt 2 arrangement in progress.

## Verdict: CONFORM — product semantics byte-verified at both consent-consumption sites

## Byte-verification
- signature-service.ts:120-124: consent query is contractor-level, `order by occurred_at desc, created_at desc
  limit 1` — latest-record-wins; envelope preparation requires EXISTENCE of valid granted+intent_confirmed
  record. No same-arrangement, no per-envelope freshness requirement anywhere in the product semantics.
- signature-service.ts:228-234 (requireCurrentConsent): identical construction at the signing-completion path.
- The CTO claim matches product bytes exactly. Consent-reuse arrangement repair aligns the arrangement WITH
  product semantics rather than inventing arrangement-only freshness the product never had.

## Adversarial question (arman's): can reuse mask product behavior the CF probes measure?
No — verified negative:
- CF mutation witnesses are envelope-scoped (signature_events by envelope id, recipient statuses, package-intent
  records by workflow instance). Consent state is arrangement precondition, never measurement target.
- The consent-EXISTENCE post-check is unchanged and still enforced — the arrangement cannot produce a
  consent-less contractor silently.
- consentReused carried into probe context — auditability preserved; the measurement record can distinguish
  fresh-consent from reused-consent arrangements post-hoc.
- One theoretical mask candidate examined and dismissed: if the product regressed to require per-envelope
  consent freshness, reuse would arrange past it — but that regression would itself be a product-semantics
  change visible at pin-diff review, not something arrangement logic is responsible for detecting.

## Ordering-defect root-cause note (attempt-1 void)
The void root cause — v2.4 driver ordering exhausts the finite seeded consent-clean contractor population —
is exactly the seed-semantics scarcity class QA's mission item 1 tracks. The repair resolves it at the correct
layer (arrangement alignment with product semantics) rather than seed-population inflation, which would have
been the weaker fix. Attempt-1 measurements dying with the void run is single-run-artifact doctrine operating
correctly — no measurement fabrication, no evidence editing, journal machine-witnessed.

## CRITICAL BINDING ALERT — overlay inventory bytes
The canon integration line does NOT yet carry QA's editorial reconciliation (dc8a0572, pushed 06:45Z+).
The pre-reconciliation cf-probes.mjs bytes lack the R3 hydration-settle machinery at all seven interaction
sites. If attempt 2's declaredOverlayManifest carries pre-reconciliation bytes, CF-N1 will measure
doubly-invalid submissions again — the exact defect integration testing caught. Attempt 2 MUST carry the
reconciled bytes from qa-f2-seed-expansion commit dc8a0572 (blob len 38921, zero CR). arman's byte-exact
inventory verification must hash against THOSE bytes.
