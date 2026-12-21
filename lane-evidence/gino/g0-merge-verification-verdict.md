# Gino verdict — G0 mainline integration (PR #141) finance regression verification
Date: 2026-12-21 · Lane: gino · Event: main f1ee1337 → d599d5e2b (Merge PR #141 devin/g0-mainline-integration)

## Verdict: ZERO REGRESSION — certified product bytes transferred exactly

## Machine-verified facts
1. **435/435 product-surface files byte-identical** between certified pin cc2577f8043724b860ca3535b02c0d1c0371ab95
   and new main d599d5e2b across app/, lib/, server/, db/ — blob-hash pairwise comparison, zero exceptions.
2. Migration chain on main: 244 files, tip 0248_posting_batches_source_unique_constraint_rename.sql —
   identical to certified chain. Zero migration delta.
3. Settlement/finance engine spot-verified byte-identical by blob hash: lib/actions/settlements.ts,
   lib/actions/financial-scenarios.ts, lib/finance/ancillary.ts, lib/finance/catalog-scenario.ts (subset of the 435).
4. Pin-vs-main total delta characterization: 1057 lane-evidence files (canon surface divergence, expected —
   evidence is branch-scoped), plus exactly 4 non-evidence files: docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv,
   scripts/evidence-artifact-size-scan.ts, tests/fixtures/v5/07_Golden_Fixtures.md, tests/fixtures/v5/08_Reference_Test_Fixtures.json.
   All four ADDITIVE in main relative to pin — none modify certified product behavior.
5. Fixture direction confirmed: fixtures absent from pin (0 files), present in main (2 files) — consistent
   with ruling-21 disclosed-irregularity provenance: fixtures landed during freeze post-pin as scaffolding,
   never part of certified product bytes, now additive test infrastructure in mainline.
6. v5-golden-fixture-harness.test.ts present in main — G1 harness machinery now mainline-resident.

## Finance reading
The first post-certification merge event transferred the certified artifact byte-exactly: what owner
accepted is what mainline carries. The certification is not a snapshot of something that no longer exists —
it describes the current mainline product exactly. Any future finance regression must now be measured as a
delta FROM these bytes, which are the new finance-verification baseline for mission-1.

## Standing obligations status (unchanged by this event)
credit-visibility unmeasured · rounding doctrine unspecified · rollback drill documented-not-drilled —
none affected by the merge; all remain prohibited-claim surfaces.
