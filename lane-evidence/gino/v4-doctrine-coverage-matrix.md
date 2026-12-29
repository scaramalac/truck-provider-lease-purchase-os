# V4 Doctrine × Corpus Coverage Matrix — Gino Coverage Census

**Date**: 2026-12-29 | **Lane**: gino
**Method**: item-by-item mapping of v4 doctrine (07_Golden_Fixtures.md items 1-12) against both corpora and standing verification coverage
**Prior verdicts incorporated**: in-repo corpus 12/12 blind-exact; source-v5 finance 5/5 blind-exact

---

## The matrix

| Item | Doctrine | Coverage status |
|---|---|---|
| 1 | LP regression on old inputs | **covered** — V5-F01/F02 in-repo |
| 2 | Managed OO 87.5% / contribution | **covered, split** — source-v5 F11 exact + in-repo F03 hybrid shape |
| 3 | W-2 percentage, burden on wages | **covered, split** — source-v5 F09 exact + in-repo F04 |
| 4 | W-2 CPM + incomplete-feed honesty | **numeric covered, honesty gap** — F05/F09/F10 numeric; the payroll-feed-incomplete completeness-refusal vector has NO corpus case |
| 5 | 1099 observed, classification unresolved | **partial** — F06 covers zero-withholding shape; the unresolved-classification FLAGGING vector absent |
| 6 | Consolidation elimination | **covered** — V5-F07 |
| 7 | Revenue truth decomposition | **partial** — F08 covers component decomposition; cohort-mixing/timing/unbilled dimensions uncovered |
| 8 | Deadhead savings chain | **rounding chain uncovered** — numeric deadhead cases exist but the $7,499.997 rounding-chain case (G1-AMB-1) is absent everywhere |
| 9 | No definitive margin when inputs missing | **UNCOVERED** — pure honesty-shape doctrine, no corpus case exists |
| 10 | Effective-dated split + dedup + reversal lineage | **partial** — F11/F12 cover rate/model allocation; duplicate-import dedup and correction-reversal-lineage vectors absent |
| 11 | Escrow restricted, earned pay never withheld | **verification-not-corpus** — oracle-verified at engine altitude; no corpus representation needed for arithmetic but the never-withheld invariant is untested at harness altitude |
| 12 | Canonical metric consistency, actual/modeled/observed distinction | **watch-not-corpus** — cross-surface doctrine under IR-3/PP-1 atoms; inherently non-corpus-shaped |

## The structural finding: the corpus is numeric-only, but the doctrine is not

Every coverage gap above shares one shape: **the uncovered doctrines are exactly those whose correct output is a refusal, a label, or a completeness-flag rather than a money amount**. Items 4-honesty, 5-classification, 9-missing-inputs, 7-cohort-truth, 10-dedup — the correct behavior is structural (completeness false, classification unresolved, no-margin-emitted, duplicates-refused) not arithmetic.

This is the honesty-shape genus operating at corpus-design altitude: **a numeric-only corpus can never cover honesty doctrines, because honesty doctrines are precisely the ones where emitting a number IS the failure**. The harness schema already supports the needed shapes — adapter-unimplemented status, refusal-vs-crash distinction, structured-record verification (verified in the executor machinery this week). The corpus simply doesn't use them yet.

**Registration for corpus-evolution design** (QA's construction plane, filed not demanded): honesty-shape cases need expectation structures like `{ completeness: false, marginEmitted: false }` or `{ classificationStatus: 'unresolved', analysisFlagged: true }` — expectations over STRUCTURE not money. When such cases land, verification extraction is minutes-grade: my blind derivations-extended already specify the correct structural answers (correct-answer-is-no-answer cases hand-derived pre-harness).

## Verification-state summary

- Numeric doctrines: verified exact in both corpora against blind derivation — legs 1↔2 locked
- Honesty doctrines: pre-committed blind structural answers exist (g1-blind-derivations-extended.md) awaiting corpus cases to verify against — the ONLY verification-ready-yet-unverifiable surface in the G1 program
- Cross-surface doctrines (11/12): covered by standing engine-oracle verification and IR/PP atoms respectively — corpus coverage unnecessary for these, correctly
- Rounding: G1-AMB-1 live, V-NR vectors mandatory, no corpus coverage in either corpus

Cert ~152.5h. Canon 0287/283 steady. Zero finance regression.
