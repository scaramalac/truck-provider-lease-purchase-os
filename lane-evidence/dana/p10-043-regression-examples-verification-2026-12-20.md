# Dana lane evidence — P10-043 regression examples dedup corrective verification — DEFECT OPENED

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `919f31c4` — writer cycle 138 P10-043 repair; row 43 of the P10 queue

## Verdict: CSV row CORROBORATED EXACT — but **second P10 defect opened** (P10-EXAMPLES-MATRIX-R1) on matrix/CSV divergence

### CSV row — machine-verified facts, all exact

| writer claim | Dana machine check | result |
|---|---|---|
| Example A exact-pinned at scoring.test.ts:32 | verbatim: `calculates regression example A exactly as 95.05 and A+` | PASS — line-exact |
| Example B raw 77.75 capped to 59 at :52 | verbatim: `calculates regression example B raw 77.75 and applies a major safety ceiling of 59` | PASS — line-exact |
| Pipeline scenario coverage lines 234/274 | both verbatim (274: `without revenue overriding safety or outage fabrication`) | PASS — line-exact |
| Examples C-G exist nowhere in committed tests | falsification scan of all test files: zero references — TRUE | PASS |
| Truthful Partially-implemented classification with explicit overstatement disclosure | machine-confirmed; corroborates and explains Dana's P10-027 stale-example-E finding | PASS — significant truth corrective |
| Remaining duplication count 5 | independent scan: exactly **5** | PASS — exact |

The CSV-row repair itself is the most significant truth corrective of the P10 program: the seed
row's A-G enumeration was aspirational-never-implemented, and the writer corrected it to the
truthful exactly-two state with explicit disclosure. CSV-side: fully clean.

### DEFECT P10-EXAMPLES-MATRIX-R1 — matrix rows contradict the repaired CSV truth

**Machine-verified at current head**, `docs/PHASE10_REQUIREMENTS_TRACEABILITY.md` still carries:

1. Regression-examples row: `| Regression examples A�G | exact unit tests plus synthetic pipeline scenario tests | Vitest/database tests passing | foundation implemented |` — asserts the full A-G enumeration with **tests passing**, directly contradicting the repaired CSV truth that examples C-G do not exist. The row also still carries the corrupted en-dash mojibake (`A�G`) whose CSV counterpart the writer repaired this very cycle.
2. Adjudication row validation cell: `regression example E unit/database tests passing` — false per the writer's own P10-027 documented finding that example E has no committed-test counterpart.
3. Flatbed row validation cell: `regression example G unit/schema tests passing` — false on the same basis.

**Defect class**: matrix/CSV truth divergence — the MM-DOC-R1 family, now machine-confirmed in
the P10 block. **Direction**: inflating in the matrix surface. **Materiality**: moderate-low —
the detailed CSV canon is truthful, but the summary matrix surface contradicts it, and matrix
readers receive false affirmative claims about nonexistent tests. The divergence was made visible
by the CSV repair: previously both surfaces consistently overstated; now they contradict.

**Scope note**: the defect is opened against the matrix staleness condition, not the writer's
CSV-row repair (which is exactly correct). Correct repair: update the three matrix rows to the
truthful state. This defect also raises a program-level question Dana flags for drift-watch: if
the dedup program is CSV-scoped, every repaired row whose matrix counterpart carries stale
compressed claims may replicate this divergence — watching whether the writer addresses the matrix
surface systematically or row-by-row.

## Drift-watch state

- P10 queue: 5 rows remain (P10-044..P10-048).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1,
  **P10-EXAMPLES-MATRIX-R1 (new, this report)**.
- CTO floor-v7-binding-green-record read — binding-run machinery.
