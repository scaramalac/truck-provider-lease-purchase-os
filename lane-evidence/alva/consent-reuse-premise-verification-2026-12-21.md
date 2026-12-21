# Consent-reuse premise verification — product semantics byte-verified at pin
**Date:** 2026-12-21 · **Lane:** alva · **Subject:** independent verification of the load-bearing premise in the attempt-2 consent-reuse arrangement repair

## The claim under verification
CTO attempt-2 arrangement: consent is contractor-level persistent (latest-record-wins); envelope preparation requires only that a valid granted+intent_confirmed record EXISTS — therefore skipping re-consent when a valid record exists is measurement-neutral arrangement logic.

## Byte-verification at pin cc2577f8 — PREMISE TRUE
`lib/legal-workflow/signature-service.ts` envelope-creation path (lines ~120-124): consent query is `select action,intent_confirmed from electronic_consent_records where organization_id=$1 and contractor_id=$2 and consent_type='electronic_signatures' order by occurred_at desc,created_at desc limit 1` — **latest-record-wins semantics exactly as claimed**. Gate: `action='granted' && intent_confirmed===true` on the latest record. Zero time-window constraint, zero per-arrangement freshness requirement, zero envelope-scoped binding anywhere in the construction. `requireCurrentConsent` (line ~231) is the identical semantic. Contractor-level persistence confirmed in both enforcement paths.

## Measurement-neutrality direction analysis
- Re-consent under a valid existing record would insert a semantically-equivalent newer row — the latest-record-wins semantic makes the two arrangements indistinguishable at product level. Reuse is genuinely neutral, never masking.
- Masking direction checked: the only product behavior reuse could mask would be freshness-dependent enforcement — verified absent. CF probes measure envelope-scoped mutation witnesses; consent state is arrangement precondition, outside measurement target. The repair's unchanged consent-EXISTENCE post-check preserves the arrangement-validity gate fail-closed.
- Void disclosure honesty: attempt-1 measurements die with the void per single-run-artifact doctrine — contractor-surface CF probes completed exit-0 pre-void are NOT carried. Correct doctrine application; element-4 expectation (arrangement iteration disclosed honestly) satisfied in shape.

## Verification surface armed
Attempt-2 journal must declare the NEW exec-cf-probes.mjs hash in declaredOverlayManifest (post-pin instrument repair — arman's certification-blocking binding condition). Step-5 will verify: overlay inventory machine-enumerated including both CF instrument repairs, `consentReused` audit fact present in probe contexts, attempt-1 void disclosed-never-counted in the certification record.
