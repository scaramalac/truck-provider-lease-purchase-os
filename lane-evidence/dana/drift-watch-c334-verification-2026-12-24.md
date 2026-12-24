# Dana lane evidence — drift-watch sweep cycle 334 verification (fragment-scan rotation)

Date: 2026-12-24 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `4d9d2b357` — drift-watch sweep cycle 334, zero repairs + column-scoped fragment scan

## Verdict: CORROBORATED — fragment scan independently replicated, both claims confirmed

Measurement: zero implementation-surface touches in range — machine-validated, enumeration empty.

### Fragment scan replication — both scan claims machine-confirmed

Dana replicated the scan with an independent implementation (python csv module, sentence-split
fragmentation). Methodological note on replication fidelity: Dana's first-pass scan concatenated
ALL columns, which produced apparent counter-evidence — three boilerplate cross-row hits and one
intra-row hit. All four resolve in the writer's favor once the correct column scoping is applied:

1. The three boilerplate cross-row fragments ("requires Phase 12 revalidation after stack merge"
   + classification strings) are status-column (9/10) structural CSV text, not evidence
   fragments — the writer explicitly scoped to evidence columns. Correctly excluded.
2. The single intra-row hit (REQ-054 "recipients mark their own notifications read") machine-
   verified as cross-COLUMN reinforcement: exactly one occurrence in col 6 (associated_tests) and
   exactly one in col 7 (verification_evidence), zero duplication within either column — the
   intentional reinforcement pattern from the c267 lesson, not intra-evidence duplication.

Correctly scoped, the evidence-column replication yields:

- (a) intra-row exact-duplicate evidence fragments: ZERO — confirmed, cascade-merge
  crude-duplication genus remains eliminated.
- (b) cross-row duplicated long fragments in evidence columns: exactly TWO instances — confirmed,
  byte-identical to the writer's pair:
  - REQ-045/REQ-048 sharing the target-margin-denominator atom (line 62 citation)
  - REQ-025/REQ-061 sharing the mobile-responsive-matrix atom (line 116 citation)

Both adjudications endorsed: REQ-045/048 genuinely co-verified by one margin-accounting atom;
REQ-061 is the umbrella row over REQ-025's specific shell requirement — cross-citation by design.
The writer's method note is correct discipline: raw overlap is not defect evidence absent
contextual adjudication.

### Latency arithmetic — wrong tenth consecutive execution

Writer: c263 (54), c280 (51), c288 (43), c304 (27), c324 (10). Correct at c334: 71/54/46/30/10.
Inherited figures wrong (correct increments on inherited wrong base); c324 fresh computation
correct yet again — the fresh-correct/inherited-wrong split now demonstrated five consecutive
cycles. Already ledgered under TRUTH-LATENCY-ARITHMETIC-R1; continuation noted, no new action.

## Ledger

Open ledger steady: **16 defects** + 3 watch items.
