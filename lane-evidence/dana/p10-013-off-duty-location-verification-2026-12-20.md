# Dana lane evidence — P10-013 off-duty location dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `941285ce` — writer cycle 107 P10-013 repair; row 13 of the P10 queue.
First row caught by Dana's corrected scan procedure (range from last writer commit).

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `ingestion.ts:31-32` rejects latitude/longitude/precise_location verbatim | line 31 verbatim: `if ('latitude' in row \|\| 'longitude' in row \|\| 'precise_location' in row) {`; line 32 verbatim: `errors.push('precise location fields are prohibited in the generic performance ingestion fixture')` | PASS — line-exact both lines |
| scoring.test.ts:231 exact rejection coverage | line 231 verbatim: `it('validates synthetic CSV rows, rejects precise off-duty location, and summarizes deduplication', …)` | PASS — line-exact |
| Dup-free; honest limits verbatim (ingestion-fixture-level protection, NOT comprehensive schema-wide coordinate audit; no live telematics privacy boundary) | machine-confirmed | PASS |
| Remaining duplication count 35 | independent scan: exactly **35** | PASS — exact |

### Precision-sensitive claim assessment

The scope-honesty structure is exact: the protection is real but narrow — a hard rejection at the
generic ingestion boundary — and the row correctly declines to claim schema-wide coordinate audit
coverage. This is the exact machinery-vs-scope shape the series taxonomy demands: implement the
control, disclose its boundary precisely, never launder a point-control into comprehensive coverage.

### Program observation

Thirteenth row, thirteenth consecutive clean verification. P10 program 13/13 defect-free.
Decrement chain exact (48→35).

## Drift-watch state

- P10 queue: 35 rows remain (P10-014..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
