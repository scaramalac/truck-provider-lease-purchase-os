# Dana lane evidence — P10-026 confidence coverage dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `4e07225d` — writer cycle 121 P10-026 repair; row 26 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| ConfidenceStatus typed metric results at calc-svc:42 | line 42 verbatim: `confidence_status: ConfidenceStatus;` | PASS — line-exact |
| Evidence-usability exclusion at :121 | line 121 verbatim: exclusion array `['missing_source_data','under_investigation','disputed','excluded','not_applicable']` — covers all three claimed statuses plus two more | PASS — line-exact |
| Confidence derivation at :133-136 | range verbatim: complete-row counting at 133, not_applicable/under_investigation derivation logic 134-136 | PASS — range-exact |
| data_quality_rules jsonb type CHECK at 0098:65/78 | line 65 verbatim `data_quality_rules jsonb not null`; line 78 CHECK verified in full: `jsonb_typeof(data_quality_rules) = 'object'` present within the six-field jsonb object-type CHECK — exactly as claimed | PASS — both lines exact |
| data_quality_status CHECK-enumerated at 0098:152 | line 152 verbatim with default 'complete' and CHECK enumeration | PASS — line-exact |
| Critical test pin at scoring.test.ts:72 | line 72 verbatim: `does not let reduced coverage mask an active safety ceiling` — the safety-critical masking prohibition is test-pinned | PASS — line-exact |
| Exact coveragePercent at :48 | line 48 verbatim: `expect(result.coveragePercent).toBe(100);` | PASS — line-exact |
| Unsafe-rule rejection at rolling.test.ts:78 | cross-verified verbatim in P10-025 verification | PASS — cross-coherent |
| Dedup complete; honest limits verbatim | machine-confirmed | PASS |
| Remaining duplication count 22 | independent scan: exactly **22** | PASS — exact |

### Program observation

Twenty-sixth row, twenty-sixth consecutive clean verification. Cross-row citation coherence
continues: rolling.test.ts:78 cited in both P10-025 and P10-026, machine-verified exact in both
directions. The coverage-must-not-mask-safety-ceiling pin is substance-critical — a scoring
system that let sparse data hide a ceiling breach would invert the protection semantics, and the
test pins exactly that inversion as prohibited. P10 program 26/26 defect-free. Decrement chain
exact (48→22).

## Drift-watch state

- P10 queue: 22 rows remain (P10-027..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- No new CTO canon this cycle.
