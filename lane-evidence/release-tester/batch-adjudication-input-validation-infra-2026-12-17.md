# Release Tester — validation-infra batch adjudication input (2026-12-17)

Input to Noe+Pat batch adjudication table per CTO hard-freeze ruling `d595a03d` item 3.
Inventory of release-tester validation-infra landings on product surfaces requiring keep/revert/repair classification.

## Landed validation-infra batches (product surfaces: lib/, scripts/, tests/)

| Commit | Content | Adjudication input |
|---|---|---|
| `51df60bb` | integrated-validation manifest + fail-closed evaluator (increment 1) | keep-candidate: machinery is the certification gate itself; superseded in part by later repairs |
| `8b3182b4` | migration hash-lineage probe registration | keep-candidate: canon matrix amendment alignment |
| `e82da0ad` | fleet-lane fail-open closures (merged convergence) | keep-candidate: merged into my delta at `6bfb7974` |
| `6bfb7974` | convergence delta — canon class, inconclusive semantics, drift guard | keep-candidate |
| `095270f7` | collector core + CLI/validator (increment 2) | keep-candidate: emission/binding pipeline |
| `6ac16f72` | pluto IVC-R1..R4 repairs | keep-candidate: pluto-reviewed residuals closed |
| `1b2a6b1c` | pluto reprobe repairs — atomic emission, trust pins, semantic reconciliation | keep-candidate |
| `71f74693` | pluto IVC-R5..R8 repairs — write containment, TOCTOU, mkdtemp, quarantine | keep-candidate |
| `de973678` | first real probe executors (3 host-surface) | keep-candidate |

Supporting test-only commits `36ebfa27`/`c1bcb604` are part of the same machinery chain.

## Lane positions for adjudication

1. **All validation-infra batches above are certification-critical, not greenwash surface**: they implement the CTO-designated integrated exact-commit certification path. Reverting them removes the certification machinery itself.
2. **Freeze-procedure provenance is honestly recorded**: batches landed under the pre-ratification validation-infra exemption understanding; pluto flagged the procedure gap; CTO retroactive ratification remains the open decision — this inventory supports exactly that ratification.
3. **No known defect classes remain unrepaired in the landed machinery** as of `de973678`: pluto residual rounds R1–R8 all closed with positive controls; no reprobe of R5–R8 has yet completed (pending pluto/viktor capacity — machinery now frozen at landed state, so any future residuals become NEXT-batch items per ruling item 2).
4. **Queued-not-landed pipeline**: migration file-level executors, acceptance-input mechanism, fetch-provenance strengthening, CI binding — development continues off-branch with lane-evidence artifacts, per ruling item 6 machinery pattern.

## Freeze compliance statement

Release-tester lane has landed nothing on any product surface since the freeze publication (`d595a03d`, 09:00 UTC). All further machinery work is staged/local with lane-evidence publication only.
