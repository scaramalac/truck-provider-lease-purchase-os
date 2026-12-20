# Dana lane evidence — P10-027 adjudication/deduplication dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `0ba1cf04` — writer cycle 122 P10-027 repair; row 27 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `mergeSourceRecordsByCanonicalKey` at engine.ts:107 | line 107 verbatim: `export function mergeSourceRecordsByCanonicalKey(records…)` | PASS — line-exact |
| Consumed at ingestion:47 | line 47 verbatim: `const canonicalGroups = mergeSourceRecordsByCanonicalKey(valid.map…` | PASS — line-exact |
| Policy-config rejects non-merge_canonical_before_scoring at (:48) | **`lib/performance/policy-config.ts:48`** verbatim: `if ((rules.duplicateEventHandling ?? 'merge_canonical_before_scoring') !== 'merge_canonical_before_scoring')…` — rejection logic exactly as claimed. Whole-tree scan confirms the enforcement lives only here (plus test/seed fixtures) | PASS — line-exact after file resolution |
| Canonical events organization-unique by constraint at 0098:105/111/134 | all three verbatim (table creation; canonical_key not null; `unique (organization_id, canonical_key)`) | PASS — line-exact |
| Merge regression duplicateCount=2 at scoring.test.ts:180 region | pin machine-confirmed verbatim: `expect(merged[0]?.duplicateCount).toBe(2)` | PASS — exact pin |
| Pipeline regression duplicate_sources=3 at pipeline.test.ts:234 region | pin machine-confirmed verbatim: `.toBe(3)` on duplicate_sources | PASS — exact pin |
| Dedup complete; honest limits verbatim; stale-reference correction disclosed | machine-confirmed | PASS |
| Remaining duplication count 21 | independent scan: exactly **21** | PASS — exact |

### Third positive control operation — stale-reference correction

The writer artifact discloses that the seed row's 'regression example E' has no committed-test
counterpart and was honestly documented as stale rather than propagated — the third consecutive
self-correction instance (after P10-021 prohibited-use, P10-022 path precision). Machine-confirmed
consistent: no 'example E' reference exists in the committed test suite. The self-correction
cadence is itself evidence the writer's pre-commit verification loop is operating.

### Classification note

This row carries `Partially implemented` rather than the more common `Implemented but not
independently verified` — differentiated classification discipline preserved per-row; not a
discrepancy.

### Program observation

Twenty-seventh row, twenty-seventh consecutive clean verification. P10 program 27/27 defect-free.
Decrement chain exact (48→21).

## Drift-watch state

- P10 queue: 21 rows remain (P10-028..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- CTO heavy-validation-environment-ruling read — binding-run machinery.
