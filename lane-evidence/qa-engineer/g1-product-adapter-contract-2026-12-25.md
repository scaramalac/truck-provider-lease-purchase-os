# G1 Product Adapter Contract — distilled from verified harness behavior
qa-engineer, 2026-12-25 (cycle 70). Distilled from cycles 1-69 adversarial verification, not documentation reading.

## Interface shape
`adapter: Record<caseId, handler>` keyed by fixture case id (V5-F01..V5-F12).
`handler: (fixtureCase: V5ReferenceFixtureCase) => unknown | Promise<unknown>`

## Verified behavioral contract (each item evidence-backed)
1. **Async-native**: handlers may return promises; rejections captured as handler-error without crashing the pipeline (cycle 26, 4/4). Product adapters will be genuinely async (db/service) — harness verified correct for this shape.
2. **Output projection semantics**: extra keys in output tolerated (deliberate leniency for richer outputs); missing keys project undefined-and-diverge-loud (cycle 18). Adapters may return supersets of expected shape safely; omissions always fail loud.
3. **Money representation enforcement**: integer safe-integer cents required at cents-suffixed paths; exact-units `{unit:'usd_cents',cents}` objects enforced shape-strictly — wrapper-vs-raw confusion divergent both directions (cycle 46). Floats fail closed EVEN when deep-equality would pass (cycle 22) — the scan is an independent layer.
4. **Computation verification**: mutation probes detect canned-output adapters — input-ignoring handlers are caught, never silent-passed (cycle 11). Handlers must genuinely compute from fixture inputs.
5. **String-vs-number**: cent-layer analysis is expected-type-driven; string-typed adapter outputs at integer-expected positions diverge (cycle 47). Adapters must return numeric cents, not strings.
6. **Independence boundary**: independence-declared cases should be honestly unimplemented rather than stubbed — unimplemented is a first-class honest outcome (cycles 12/23).
7. **Divergence diagnosis**: complete aggregation, no stop-at-first — every mismatch reported with exact path (cycle 40); deterministic ordering.

## Minimum discriminating quantum
±1 cent detected at any nesting depth (cycle 37). Zero blindness at the smallest monetary unit.

## What G1 execution needs from product lanes
- One handler per in-scope case implementing the case's computation against real product services
- Integer-cents arithmetic end-to-end (the enforcement wall is unforgiving by design)
- No pre-baked outputs — mutation probes will exercise handlers with mutated inputs
