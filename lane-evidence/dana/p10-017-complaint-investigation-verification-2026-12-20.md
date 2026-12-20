# Dana lane evidence — P10-017 complaint investigation dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `5513db09` — writer cycle 111 P10-017 repair; row 17 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `performance_complaints` table at migration 0098:392 | line 392 verbatim: `create table performance_complaints (` | PASS — line-exact |
| CHECK-enumerated `complaint_direction` at 0098:398 | line 398 verbatim: `check (complaint_direction in ('against_contractor','by_contractor','against_driver','by_driver'…))` — directional enumeration exactly as claimed | PASS — line-exact |
| Browser heading-visibility coverage at spec:62 | line 62 verbatim: `await expect(page.getByRole('heading', { name: 'Complaint investigation' })).toBeVisible();` | PASS — line-exact |
| Resolution submission coverage at spec:74 | line 74 verbatim: `await page.locator('#complaints form button[type="submit"]').first().click();` — resolution submission exactly as claimed | PASS — line-exact |
| Dedup complete; honest limits verbatim (investigation-depth evidence and complainant adverse-action protection lack dedicated coverage) | machine-confirmed | PASS |
| Remaining duplication count 31 | independent scan: exactly **31** | PASS — exact |

### Program observation

Seventeenth row, seventeenth consecutive clean verification. Citation density now spans schema
lines, browser spec lines, and unit pipeline lines — all exact. P10 program 17/17 defect-free.
Decrement chain exact (48→31).

## Drift-watch state

- P10 queue: 31 rows remain (P10-018..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair batch still unmerged; P11-018 disclosure accurate.
