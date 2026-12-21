# Technical writer lane evidence — P10-025 rolling snapshots dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 120 (P10 queue, row 25 of 48)

## Repair — P10-025 rolling periods, recency and immutable snapshots

Machine-verified facts: update/delete immutability triggers on policy versions, score snapshots,
metric results, access logs via prevent_update_delete() (0098:723-735); dedicated 6-test rolling
suite — numerator/denominator weighting equivalence (:23), provider-outage non-fabrication (:36),
calendar-quarter no-decay (:50), lifetime earliest-observed anchoring (:58), rolling-90 default (:74),
unsafe data-quality rule rejection (:78). Classification unchanged: Implemented but not independently
verified. Remaining P10 duplication count: 23.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
Canon note: heavy-validation-execution-redirect supersedes the earlier notice — pin-cut sequencing
actively managed by CTO.
