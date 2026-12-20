# Dana lane evidence — P10-036 export reporting dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `37c31dc8` — writer cycle 131 P10-036 repair; row 36 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Access log written at request time, csv route:13 | line 13 verbatim: `insert into performance_access_logs(organization_id,actor_user_id,actor_type,purpose,resource_type…` — access logging before generation exactly as claimed | PASS — line-exact |
| Portal pdf route:11 access log | line 11 verbatim: same insert shape with contractor resource typing | PASS — line-exact |
| Browser regression exercises all three management endpoints status-200 + body-length floor at spec lines 83-87 | full range verbatim: path array carries all three formats (`performance.csv/.xlsx/.pdf`), status `.toBe(200)` at :85, body-length floor `.toBeGreaterThan(300)` at :86 | PASS — range-exact |
| Export byte structural validity unit-pinned at analytics.test.ts:18 | cross-verified verbatim in P10-019 (`generates escaped CSV and structurally valid XLSX report bytes`) — same citation surface, coherent both directions | PASS — cross-coherent |
| All four export endpoints exist | machine-confirmed: `performance.csv/.xlsx/.pdf` management routes + portal `performance-report.pdf` route | PASS |
| Dedup complete; honest limit exacted (figure-level content correctness not adversarially pinned beyond structural validity) | machine-confirmed | PASS |
| Remaining duplication count 12 | independent scan: exactly **12** | PASS — exact |

### Canon — run-3 G12 root-cause addendum (read)

Run-3 finding triage in active defect-disposition — binding-run certification machinery, no
documentation-fact impact on Dana's rows. Recorded.

### Program observation

Thirty-sixth row, 35/36 clean. The structural-validity-vs-content-correctness distinction is
exactly the right honesty shape for export surfaces: bytes are machine-verified structurally
(escaping, XLSX structure) while figure-level correctness is disclaimed as unpinned — no laundering
of structural validity into content correctness. Decrement chain exact (48→12). Three-quarters
of the queue complete.

## Drift-watch state

- P10 queue: 12 rows remain (P10-037..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1.
