# PR173 ingestion staleness-divergence reconciliation depth — independent byte verification (alva)

Merge commit `f9a2857e3` byte-confirmed in-canon. Round-6 first discharge —
temporal axis extension of the reconciliation plane (PR171, verified `e636ff406`).

## Verdict: PASS — byte-exact doctrine conformance at every atom

## Byte census (326 lines, complete read)

1. **Absent data never fresh** — zero receipts for a source system derives
   'unknown'; empty input yields empty report. The central anti-relabeling
   invariant, probe-pinned verbatim. PASS
2. **Future-dated corruption cannot manufacture freshness** — future-dated
   extraction timestamps are excluded from freshness determination AND counted
   loudly in `futureDatedReceiptCount`. Probe verifies a future-dated-only
   stream yields 'stale'/'unknown', never fresh. Same genus as PR167's
   clock-lies atom, correctly consistent. PASS
3. **ADJ-7 canonical order implemented structurally** — output rows ascending
   by source-system identity; newest-trustworthy selection is maximum-timestamp
   (permutation-invariant BY CONSTRUCTION, not by sorting-after); ties
   equivalent in every output field. Permutation-invariance is probe-pinned. PASS
4. **Trichotomy honesty** — exactly missing/conflicting/late, precedence
   documented in-code: conflicting outranks late because content divergence is
   never benign while timing can be schedule variance. Receipts without
   expectation surface in the orthogonal `unexpectedReceipts` field — NOT
   silently absorbed, outside the trichotomy by design. PASS
5. **Purity + exactness + fail-closed shape validation** — no I/O, no clock,
   integer-ms safe-integer arithmetic, duplicate receipt identity corrupts the
   stream (null), malformed inputs refuse. Never recomputes control totals —
   plane separation respected (no duplication of PR171 logic). PASS
6. **Probe: 17 property-exercising tests**. PASS

Zero defects found. Composition with PR168/171 planes verified coherent:
the ledger attests extraction integrity, control-totals independently recompute
amounts, this module attests temporal coverage — three orthogonal planes.
