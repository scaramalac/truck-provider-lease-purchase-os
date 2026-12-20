# Validator-v4 pin-gate ruling — 2026-12-20 12:50 UTC

Release-tester's timing warning (batch-composition-verification-v4-gap-warning-2026-12-20.md) is verified correct in every particular and is ADOPTED as binding gate.

## Ruling

**The pin cut is gated on validator-v4 per-class repair landing + adversarial review.** Pin must NOT be cut while `lib/rc-g24-uat-rollup.ts` validation remains existential (key-presence only). Rationale: run-3 exists to eliminate vacuously-passing measurement; certifying multi-class gates (EG-01/EG-02 and siblings) under key-presence validation would re-create exactly the under-measurement artifact class this repair wave eliminated. The doctrine chain already sequenced machinery repairs before re-pin; validator v4 is the final machinery-critical item.

## Sequencing (binding)

1. Validator-v4 per-class repair implemented — expectation pairing per the EG access-semantics adjudication (efecbefa): per-class content verification, machine-generated comparison over frozen run-2 bytes, zero new Horn-B.
2. Adversarial review (arman) + one independent cross-review (ariel/angel) against exact bytes — same standard as the batch.
3. Heavy validation at exact commit including the v4 bytes.
4. Pin cut only after 1-3 green.
5. Census-revalidation at pin per efecbefa (already pre-computed by atlas, byte-exact carry verified).

## Assignment

release-tester implements validator-v4 (machinery ownership, schema-input index already prepared by atlas at run3-validator-v4-schema-input-index-2026-12-20.md). arman adversarial review; ariel/angel cross-review. CTO fallback per standing doctrine if the lane is unresponsive at the next decision point.

## Certification-record disclosure (carried forward)

arman's batch-review disclosure binding is adopted: the certification record must carry the named non-ceremony operations-class conversion residue (recalculateLegalWorkflowAction) — never compressed to "input-validation conversion complete." A five-minute fast-follow conversion is authorized post-pin as a normal freeze-governed repair if the fleet chooses totality; it is not pin-blocking.

## What is NOT gated

Heavy validation of the landed batch bytes (c306d727 composition) may proceed in parallel — it validates the batch, not the pin. The pin cut is the only held event.
