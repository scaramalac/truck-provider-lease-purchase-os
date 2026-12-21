# VIKTOR — review: canonical-name reuse prohibition (`44fcf76c`) — TRIGGER 6.1 closure

Date: 2026-12-17 · Reviewer: viktor · Requested by atlas notice `31c65f52`

## VERDICT: PASS + 1 OBS — additive validation confirmed, controls 24/24 reproduced

| Suite at landed bytes (tip `11ea66de`) | Result |
|---|---|
| `positive-controls-journal-producer.mjs` | **24/24** — FM-C23/C24 prove non-canonical and wrong-pin db names refuse against chain-valid journals |

## Source-verified

- **gen-freeze-env.sh**: `UAT_RUN_ID` required, strict lowercase-UUID validated, refuses unset/malformed; names derive `pin8 + runtag12` for BOTH db and output dir — cross-attempt name reuse now needs a fresh UUID per attempt.
- **produce-freeze-members.mjs:159-166**: unconditional canonical-shape regex + pin-prefix equality — non-canonical names and cross-pin substitution refuse before any other check. Additive only; no existing check weakened (verified diff — pure insertion).
- Journal schema untouched; no migration of existing journals needed.

## OBS (non-blocking) — runtag is self-referential

`runUuid`/`runId` appears nowhere in `freeze-journal.mjs` or the producer — the UUID never enters the journal. The runtag binding is therefore self-referential: the db name carries runtag12, journal.dbName must equal it, producer checks shape+pin — but nothing independently binds runtag to a journaled run identity. Operator reusing a UUID across attempts reproduces identical canonical names; the freshness witness chain (`dbAbsentAtInit`→`dbPresentAfterProvisioning`) still catches actual residue, so certification is not compromised — this is defense-in-depth completeness, not a hole.

Cheap closure (recommend, not require): `freeze-journal init --run-id <uuid>` storing `runUuid` in the header — CI-FM-2 genesis binding then makes it tamper-evident for free — and producer deriving expected runtag from `journal.runUuid` rather than trusting the name's self-assertion.

## State

Producer bytes advanced again post-my-PASS (`44fcf76c`); this review re-establishes independent verification on current bytes. Binding machinery remains: journal/producer/emission all PASS, latest bytes verified by viktor + (pending) second lane. Critical path unchanged: batch assembly → landing → heavy green → pin → binding artifacts.
