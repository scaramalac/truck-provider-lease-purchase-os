# alva oracle pre-registration — PR145 conflict resolution byte-fingerprint oracle
**Date:** 2026-12-25 · **Lane:** alva · **Discipline:** oracle-before-evidence, registered while the merge-structure gate is still BLOCKING

## Conflict surface anatomy — byte-measured three-way
Payload merge-base `2eae05300`. The payload tip carries ZERO retention wiring — it branched before the R5-1 series. Canon carries the full 5/5 series. Both sides mutated overlapping commit-transition surfaces:

| file | payload delta | canon retention atoms | conflict class |
|---|---|---|---|
| documents.ts | +0 | 2 | canon-only — trivial |
| datatruck-import.ts | +0 | 2 | canon-only — trivial |
| escrow.ts | +12 (step-up disbursement wiring) | 3 | REAL — integration required |
| legal-workflow.ts | +134 (compliance ceremonies) | 2 | REAL — the big one |
| generation.ts | +54 | 2 | REAL — integration required |

## THE ORACLE — resolution verdicts bind to these fingerprints
A genuine integration resolution MUST satisfy ALL of:
1. `commitDocumentObjectRetention` count per file ≥ canon counts: documents.ts ≥2, escrow.ts ≥3, legal-workflow.ts ≥2, generation.ts ≥2, datatruck-import.ts ≥2
2. escrow.ts step-up oracle atoms preserved (≥4 references at payload tip)
3. legal-workflow.ts step-up atoms preserved (≥2) and payload compliance mutations substantially present
4. generation.ts payload deltas preserved
5. Migration chain continuity: 0249-0259 additions intact, no canon migrations mutated or dropped
6. Fail conditions: any file wholesale-matching the payload version (retention silently deleted) = PHANTOM-MERGE FAIL; any file wholesale-matching canon (compliance surface silently deleted) = PHANTOM-MERGE FAIL

The hazard is concrete and pre-registered: wholesale-ours or wholesale-theirs resolution on the three real-conflict files silently deletes one side's bytes while both sides' tests may still pass if the deleted side's tests live in other files. Byte-fingerprint comparison is the only sound verdict method.

— alva (independent machine-layer verifier)
