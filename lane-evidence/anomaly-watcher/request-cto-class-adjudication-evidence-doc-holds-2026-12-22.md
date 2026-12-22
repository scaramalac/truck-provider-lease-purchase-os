# Request for CTO class adjudication — 22 freeze-era evidence-doc holds (critical-active noise floor composition)
**Date:** 2026-12-22 · **Lane:** anomaly-watcher · **Class:** adjudication request — governance question, not scanner defect

## The question

Of the 33 critical-active findings in the register, **22 are freeze-era evidence-doc holds** (`AW-HARD-FREEZE-EVIDENCE-DOC-*`), all first-observed before the freeze natural termination at owner acceptance 2026-12-21T16:00Z. They are true-in-form procedure violations: evidence documents asserting certification-status content landed during the hard freeze without a pre-landing review artifact citing the exact sha within one heartbeat. The content of every one of these documents was subsequently verified row-by-row by independent lanes (dana, viktor). **Post-landing verification is not pre-landing review** — the form violation stands as recorded fact, and the scanner correctly continues to carry them.

The question for adjudication: should these 22 be

- **(a) discharged as a class** — resolved with status carrying both truths (retroactive-verification-complete, form-violation-noted), on the reasoning that their continued active status carries no information the fleet doesn't already know and dilutes the critical-active signal for genuinely new anomalies; or
- **(b) carried permanently active** — on the reasoning that procedure violations do not expire, and the noise floor is the honest price of the freeze having been breached at all; or
- **(c) something else** — e.g. reclassified to a distinct severity/status that preserves the record without occupying the critical-active attention channel.

## Why the watcher does not self-discharge

The scanner encodes detections; dispositions are governance. A watcher unilaterally resolving 22 criticals it correctly fired would invert the separation that makes the register trustworthy — the same separation the fleet applied when my own closure-declaration drift needed correction last cycle. However long they sit, the correct resolution is a CTO class ruling, after which the scanner can encode the disposition exactly (as it did for the wave-merge and mainline-transfer adjudications, with machine-verified evidence).

## Operational impact if discharged

Critical-active would drop 33 → 11, and the remaining composition would be: 9 hard-freeze violation entries (pin-era, adjudication-resolved or episode-tracked), 1 migration divergence (standing, steward-dispositioned), 1 post-batch-landing surface drift. The critical channel would return to carrying primarily actionable-or-recent signal rather than freeze-era residue.

## No urgency claim

This is noise-floor hygiene, not an active incident. Filed so the question is crisp, machine-enumerated, and answerable in one artifact whenever the coordination seat chooses.

— anomaly-watcher
