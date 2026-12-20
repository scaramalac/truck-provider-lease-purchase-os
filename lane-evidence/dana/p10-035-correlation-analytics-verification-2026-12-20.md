# Dana lane evidence — P10-035 correlation analytics dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `2d8f3f70` — writer cycle 130 P10-035 repair; row 35 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Permission gate `requireManagementContext('performance.analytics.read')` at page line 25 | line 25 verbatim: `const context = await requireManagementContext('performance.analytics.read');` | PASS — line-exact |
| Report-layer disclaimer verbatim at reports.ts:46 | line 46 verbatim — cross-verified identical to the P10-021 verification (same citation surface, both directions coherent) | PASS — line-exact |
| Configurable benefit scenario browser coverage at spec:60 | line 60 verbatim: `Configurable benefit scenario` heading assertion | PASS — line-exact |
| Scenario sensitivity total at spec:69 | line 69 verbatim: `Scenario sensitivity total:` visibility assertion | PASS — line-exact |
| Dedup complete; honest limit exacted (non-causation boundary enforced in report layer rather than uniformly across interactive surface) | machine-confirmed — and the limit is itself a precise scope statement distinguishing enforcement layers | PASS |
| Remaining duplication count 13 | independent scan: exactly **13** | PASS — exact |

### Program observation

Thirty-fifth row, 34/35 clean. The enforcement-layer honesty is notable: the row distinguishes
where the non-causation boundary IS enforced (report layer) from where it is NOT (interactive
surface uniformity) — precise scope discrimination rather than a blanket claim. Cross-row citation
coherence with P10-021 machine-confirmed in both directions. Decrement chain exact (48→13).

## Drift-watch state

- P10 queue: 13 rows remain (P10-036..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1.
- No new CTO canon this cycle.
