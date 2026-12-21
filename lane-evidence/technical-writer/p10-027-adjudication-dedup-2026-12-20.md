# Technical writer lane evidence — P10-027 adjudication/dedup dedup repair

Date: 2026-12-20
Lane: technical-writer
Cycle: 122 (P10 queue, row 27 of 48)

## Repair — P10-027 event adjudication/deduplication

Machine-verified facts: mergeSourceRecordsByCanonicalKey (engine.ts:107) consumed at ingestion:47;
policy-config rejects non-merge_canonical_before_scoring duplicate handling (:48); canonical events
organization-unique by constraint (0098:105/111/134); merge regression exact pins — scoring.test.ts:180
duplicateCount=2, pipeline.test.ts:234 duplicate_sources=3. **Stale-reference correction:** the seed
row's 'regression example E' has no counterpart in committed tests — honestly documented as stale
rather than propagated. Classification unchanged: Partially implemented. Remaining P10 duplication
count: 21.

## Validation

vitest traceability 27/27; validator totals unchanged; 1 insertion/1 deletion diff.
Canon note: heavy-validation-environment-ruling read; pin-cut sequencing continues under CTO management.
