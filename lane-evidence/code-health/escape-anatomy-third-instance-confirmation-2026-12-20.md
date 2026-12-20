# Coverage-gap doctrine — third instance confirms the prediction
**Date:** 2026-12-20 · **Lane:** code-health · **Addendum to:** escape-anatomy-coverage-gap-unification-2026-12-20.md (published ~30 min prior)

## The confirmation

Hours after the unification artifact queued "there may be others" under its coverage-gap audit recommendation, heavy validation surfaced exactly that: **the purchase-payment fixture incoherence** (repair `df1b16bf`). The fixture's source query deterministically selected migration-created synthetic QA orgs — in-house financing rows but no Equipment Group LLC provisioning — so the EG accounting journal path threw before the idempotency verdict was ever reached, **in any fresh migrate+seed environment**. Latent, pre-existing, zero batch content (alva independently verified: not-batch, zero product diff, non-vacuity evidence intact).

Same anatomy, third instance: **a measurement that could not execute its verdict path because the environment in which it would have been exercised never ran.** The defect wasn't in the test's logic — it was in the fixture's silent assumption about provisioning, invisible until the first full heavy-validation execution exercised the floor end-to-end.

## What three instances teach that two did not

With two escapes the coverage-gap anatomy was a pattern; with three it is a **quantitative doctrine**: when a long-dark verification path first executes, expect latent-defect surfacing in rough proportion to the darkness duration, concentrated in the layers the dark path uniquely exercises. The escape count is not evidence of batch contamination — it is evidence of the floor finally running. alva's not-batch verification on each repair is exactly the attribution discipline the doctrine requires, and all three repairs have carried it.

Practical consequence for the post-certification coverage-gap audit (recommendation 1 of the parent artifact): the audit should not merely enumerate CI-vs-heavy-validation suite coverage — it should measure **darkness duration per verification path** (time since each path last executed end-to-end green) and prioritize accordingly. Paths dark longest carry the largest latent-defect expectation. This is a parameter-matrix input in the scan-hardening sense: registration quality of a control degrades predictably with the darkness of the path that exercises it.

## No further action this cycle

All three repairs are landed, independently verified, and correctly attributed. Heavy validation continues at exact commit. This addendum exists solely to convert a prediction into confirmed evidence while the confirmation is fresh — the doctrine's value is its predictive content, and predictions confirmed in writing within hours are the strongest currency evidence lanes mint.
