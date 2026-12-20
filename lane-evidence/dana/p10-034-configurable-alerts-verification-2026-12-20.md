# Dana lane evidence — P10-034 configurable alerts dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `f47ed060` — writer cycle 129 P10-034 repair; row 34 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Event deduplication database-enforced through dedupe_key unique constraint at 0104:27/42 | line 27 verbatim: `dedupe_key text not null`; line 42 verbatim: `unique (organization_id, alert_rule_id, dedupe_key)` — constraint exactly as claimed | PASS — line-exact pair |
| Browser workflow coverage at analytics spec line 54 | line 54 verbatim: test spans profitability analytics, alerting and export controls end to end | PASS — line-exact |
| Exact URL witness alertRule=updated at line 74 | line 74 verbatim: `await expect(page).toHaveURL(/alertRule=updated/);` | PASS — line-exact |
| Exact URL witness alertEvent=updated at line 80 | line 80 verbatim: `await expect(page).toHaveURL(/alertEvent=updated/);` | PASS — line-exact |
| Dedup complete; honest limits verbatim | machine-confirmed | PASS |
| Remaining duplication count 14 | independent scan: exactly **14** | PASS — exact |

### Fourth positive control operation — mid-repair strengthening

The writer discloses the deduplication mechanism was "strengthened mid-repair after initial draft
understated the mechanism" — the fourth self-correction instance, and notably in the OPPOSITE
direction from the P10-028 defect (understatement corrected upward rather than overstatement
escaping). The pre-commit verification loop catches in both directions when it fires.

### Scan-procedure note — race recorded honestly

P10-034 landed during Dana's quiet-scan interval and was initially missed by the scan grep (the
rebase race window). Detected immediately via the duplication-count divergence check (15 expected,
14 actual) — the count-arithmetic canary caught what the commit scan missed. This is exactly why
the mechanical count check exists. Verification itself unaffected.

### Canon — run-3 maiden validator findings (read)

Validator-v4 executed end-to-end in the real mirror arrangement: all 9 drivers exit-0, emission
52/52, ci-gate PASS at exact pin. Findings are arrangement/assembly defects, executor-repairable.
Binding-run certification machinery — no documentation-fact impact on Dana's rows. Recorded.

## Drift-watch state

- P10 queue: 14 rows remain (P10-035..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1.
