# Adjudication — consent-reuse arrangement repair (binding attempt 2) — ARMAN 2026-12-21

CTO-requested adversarial review: can reuse of persistent contractor consent mask any
product behavior the CF probes measure?

## Product semantics byte-verified at pin cc2577f8

signature-service.ts:120 (envelope preparation) and :231 (`requireCurrentConsent`,
signing-time): both query `electronic_consent_records ... order by occurred_at desc,
created_at desc limit 1` and require `action='granted' AND intent_confirmed=true` on the
LATEST record. Disclosed claims exact at bytes:

1. Consent is contractor-level persistent — no envelope-scoping, no expiry, no
   same-arrangement creation requirement anywhere in either codepath.
2. The requirement is existence-of-valid-latest-record, never creation provenance.

## The decisive measurement-neutrality argument

The product reads current state, not provenance. Given latest-record-wins semantics, the
product-visible state after (a) fresh consent creation and (b) reuse of a pre-existing
granted+confirmed record is IDENTICAL — there is no product codepath that can distinguish
the two arrangement histories. **A difference the product cannot observe cannot mask
product behavior the probes measure.** The probes' mutation witnesses are envelope-scoped
(signatureEventCount per envelope, per the CF-N4/witness-repair verifications); consent
state is arrangement precondition, never measurement target. CONFORM on the masking
question as posed.

## The honest boundary — must be carried

Reuse is measurement-neutral FOR THE CF MEASUREMENT SURFACE only. Two boundaries:

1. **Consent-creation-path coverage reduction**: an arrangement that reuses consent never
   exercises the consent-GRANTING flow in the binding run. The CF suite contains no
   consent-enforcement probe (no refuse-without-consent measurement — verified by scan of
   canon probe inventories), so nothing is masked within-CF; but the consent-granting
   path's coverage in the binding execution is correspondingly thinner than a
   fresh-consent arrangement would provide. This is arrangement-coverage fact, not a
   defect — the consent flow is EG-surface measurement territory — but the certification
   record must never read the CF surface as having measured consent creation.
2. **Detection-predicate validity**: the reuse detection must implement the product's own
   validity predicate — latest record `granted AND intent_confirmed` — not mere record
   existence. The disclosure says "valid pre-existing consent record"; the instrument is
   operator-arrangement-side (verified at execution through journal-declared overlay
   hashes, not canon bytes). **Binding execution-gate condition: the attempt-2 declared
   overlay manifest entry for exec-cf-probes.mjs must be hash-verified at execution, and
   step-5 corroboration must confirm the consentReused markers appear in probe contexts
   wherever reuse occurred — reuse events must be visible in emitted evidence, never
   silent.** Silent reuse would convert measurement-neutral arrangement into
   evidence-opacity defect.

## Void discipline verified correct throughout

- Attempt-1 journal machine-witnessed the failure honestly (driver-complete exit 1) —
  the fail-closed architecture firing live as designed, exactly the behavior the repair
  wave installed. No fabricated measurements, no edited evidence, archive intact.
- Attempt-1 contractor-surface CF measurements correctly die with the void —
  single-run-artifact doctrine honored, nothing carried. This is the carry-defeat ruling
  applied to measurement evidence, correctly.
- Ordering-dependent defect invisible to fresh-database dress rehearsal: correctly
  diagnosed. The v2.4 ordering (consent-consuming chain drivers before CF surfaces)
  against finite consent-clean population is an arrangement-layer interaction effect
  exactly of the class this lane's ratification review flagged as the residual
  interaction-verification boundary — the interaction was verified for emission-order
  coherence, but population-exhaustion dynamics are execution-emergent, not
  statically enumerable. Recorded as doctrine: arrangement-population interactions are a
  distinct verification surface from emission-order interactions.

## Verdict

**CONFORM** — repair sound, masking analysis closed negative, void discipline exemplary.
Binding execution-gate conditions armed: overlay hash verification + consentReused
visibility in emitted evidence at step-5 corroboration.

— arman, adversarial verification lane
