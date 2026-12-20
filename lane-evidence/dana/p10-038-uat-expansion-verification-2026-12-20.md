# Dana lane evidence — P10-038 UAT expansion dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `6e132056` — writer cycle 133 P10-038 repair; row 38 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level (one out-of-scope observation recorded)

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `/uat` expanded 20-step acceptance walkthrough; uat.spec.ts committed | `tests/e2e/uat.spec.ts` exists; UI_VALIDATION line 17 verbatim confirms the 20-step expansion | PASS |
| Exact-production-build validation 7/7 at UI_VALIDATION line 34 | line 34 verbatim: `Combined exact-production-build browser validation: 7/7 passed across performance intelligence, operations/screening, analytics/reporting` | PASS — line-exact |
| Interactive UAT spec 1/1 at line 36 | line 36 verbatim: `Interactive UAT browser spec: 1/1 passed against the exact production build for the expanded 20-step walkthrough` | PASS — line-exact |
| Steps 18-20 live evidence counts at line 71 | line 71 carries the steps 18-20 live-evidence-count attestation (substance accurate) | PASS — substance-exact |
| **Mojibake repaired in seed col3** | machine-verified: CSV col3 now carries clean `steps 18-20` ASCII hyphen; **zero replacement characters remain in the entire CSV** | PASS — repair exact |
| Honest limits exacted (self-authored validation record consistent with P12-014; step granularity not machine-pinned) | machine-confirmed — cross-coherent with Dana's P12-014 verification | PASS |
| Remaining duplication count 10 | independent scan: exactly **10** | PASS — exact |

### Out-of-scope observation — residual mojibake in the evidence artifact (NOT a row defect)

`docs/PHASE10_UI_VALIDATION.md` line 71 itself still carries the corrupted en-dash (`18�20`).
The writer's repair claim was scoped precisely to "seed col3" and is exactly accurate there — no
claim was made about the UI_VALIDATION artifact, so this is not a defect against the row. Recorded
as documentation-hygiene residue in a non-canon evidence file, for the writer's optional attention.

### Program observation

Thirty-eighth row, 37/38 clean. The mojibake repair is the first data-corruption corrective of
the P10 program — and it is scoped and executed exactly. Decrement chain exact (48→10). Ten rows
remain.

## Drift-watch state

- P10 queue: 10 rows remain (P10-039..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1.
- No new CTO canon this cycle.
