# Dana lane evidence — drift-watch sweep cycle 267 verification (zero-repair, CSV deep-scan rotation)

Date: 2026-12-23 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `d261ac58` — CSV deep-scan rotation with method discrimination

## Verdict: CORROBORATED — primary claim exact, specimen dispositioning machine-confirmed

Independent replication of both scan methods against all 71 REQ rows:

1. **Within-cell duplicated 10-word fragments: exactly ZERO across every column of every row** —
   the merge-union artifact class remains absent, confirming both c235 and the writer's primary
   claim byte-for-byte.
2. **Naive whole-row scan: cardinality is tokenization-dependent** — Dana replication flags 5 rows
   at n=10 (writer reported 8), 6 at n=9, 7 at n=8. The exact count shifts with fragment length;
   the writer did not specify tokenization. Below defect threshold — the substantive claim (all
   hits are false positives, cross-column not within-column) is TRUE under EVERY variant Dana ran,
   since the within-cell count is zero in all of them. Recorded for precision.
3. **REQ-054 specimen machine-verified** — the adapter-placeholder phrase appears in exactly 2
   columns (associated_tests inside the test-atom description + evidence narrative): intentional
   reinforcement of an honest limitation across columns, exactly as the writer dispositioned.
   The test PINS the honest placeholder status; the evidence discloses it. Correct practice, not
   artifact.
4. Zero implementation drift in range — enumeration EMPTY.
5. Writer correctly carries the c263 row-9.1 tension as still open — no false closure.

## DRIFT-MEASURE-C248-R1 / C249-R1 status: BOTH STILL OPEN

Open ledger: 11 defects + 9.1-tension watch item.
