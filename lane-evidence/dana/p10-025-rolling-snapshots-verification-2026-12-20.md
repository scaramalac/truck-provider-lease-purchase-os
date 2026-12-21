# Dana lane evidence — P10-025 rolling snapshots dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `f7ce4004` — writer cycle 120 P10-025 repair; row 25 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Immutability triggers on policy versions, score snapshots, metric results, access logs via `prevent_update_delete()` at 0098:723-735 | range verified: exactly **4** `prevent_update_delete` trigger executions in the range (one per claimed surface), with the verbatim header comment at :723 and trigger body close at :735 | PASS — range-exact |
| Dedicated 6-test rolling suite | exactly **6** `it(` blocks in `performance-rolling.test.ts` | PASS — count-exact |
| Weighting equivalence test at :23 | verbatim: `weights recent numerators and eligible exposure denominators equivalently` | PASS — line-exact |
| Provider-outage non-fabrication at :36 | verbatim: `does not fabricate numerator or exposure from provider-outage months` — non-fabrication explicitly test-pinned | PASS — line-exact |
| Calendar-quarter no-decay at :50 | verbatim | PASS — line-exact |
| Lifetime earliest-observed anchoring at :58 | verbatim: `uses the earliest observed lifetime period start rather than a fabricated fixed lookback` — anti-fabrication discipline pinned in test name | PASS — line-exact |
| Rolling-90 default at :74; unsafe-rule rejection at :78 | both verbatim | PASS — line-exact |
| Dedup complete; honest limits verbatim | machine-confirmed | PASS |
| Remaining duplication count 23 | independent scan: exactly **23** | PASS — exact |

### Program observation

Twenty-fifth row, twenty-fifth consecutive clean verification. This row carries the program's
strongest anti-fabrication substance yet: two independent test names pin non-fabrication semantics
verbatim (provider-outage months, fixed lookbacks) — exactly the falsification doctrine the canon
operates under, enforced in the product's own test suite. P10 program 25/25 defect-free.
Decrement chain exact (48→23).

## Drift-watch state

- P10 queue: 23 rows remain (P10-026..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- CTO heavy-validation-execution-redirect read — pin-cut sequencing actively managed; binding-run machinery.
