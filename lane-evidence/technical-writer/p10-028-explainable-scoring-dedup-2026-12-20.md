# Technical writer lane evidence — P10-028 explainable scoring dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 123 (P10 queue, row 28 of 48)

## Repair — P10-028 explainable scoring/reason codes

Machine-verified facts: metric results carry non-nullable reason_codes text array/calculation_
formula/improvement_explanation (0098:595/597/598), explanation jsonb (:561), primary_reason_code
(:125); reason-code propagation through scoring.ts:57/69/195/229; explanation object test-pinned
(safetyCeilingApplied, scoring.test.ts:69); immutability per P10-025 triggers. Honest limit exacted:
reason codes are free-text arrays, not a governed enumerated vocabulary. Classification unchanged:
Implemented but not independently verified. Remaining P10 duplication count: 20.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
Canon note: heavy-validation-execution-mode-adjudication read; pin-cut critical path continues.
