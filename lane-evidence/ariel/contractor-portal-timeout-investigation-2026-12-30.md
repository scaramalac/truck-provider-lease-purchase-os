# Contractor-portal timeout investigation — host starvation verdict with diagnostic logic chain
Date: 2026-12-30. Lane: ariel. Rehearsal-grade per T6.5. NOT a pass, NOT a product failure — resolved as host texture with the exoneration chain preserved.

## The investigation
`agreements completion progress counts executed optional documents in neither numerator nor percent overflow` failed 3/3 consecutive runs (once in-spec, twice isolated) — reproducibility initially elevating it beyond flake texture. Investigation to root cause:

**Stuck-point census across identical-input runs:**
- Run 1: stuck at initial `/login` navigation — never reached sign-in
- Run 2: stuck at `/portal/agreements` — page snapshot shows FULLY RENDERED correct end-state: "0 of 11 required documents completed", exactly the assertion's expected text
- Run 3: no page snapshot captured at all — died before any render
Inconsistent stuck points across identical input. A deterministic product defect (hanging subresource, blocking query) produces a consistent stuck point; none exists.

**Data-plane measurement**: legal_required_document_instances 490 rows, workflow instances 10, contractors 39, users 26 — trivially small. No query over this estate can produce 120s latency regardless of indexing. Fixture-residue degradation hypothesis byte-refuted.

**The product-exonerating evidence**: run 2's snapshot. The feature under test DID produce exactly correct output — the executed optional document counted in neither numerator nor denominator, "0 of 11" rendered as designed. The assertion never fired only because `page.goto`'s load-event wait didn't resolve within cap. Product behavior correct; timing impossible.

**Host state**: throughout the window, basic shell commands (tasklist, grep) timed out at 10-20s repeatedly; the 3-test spec took 4.8 minutes wall; two prior long-run executions died silently. Server identity verified continuous (pid 25916) — server lineage exonerated per lesson-9 doctrine.

## Verdict
Host resource starvation producing systematic timeouts at non-deterministic points. The 3/3 reproduction count reflects continuously degraded host state, not product determinism. Feature correctness is evidenced by the correct end-state render but completion evidence is not claimable. **Registered as blocked-on-host, not passed, not failed-product.** If fleet CI runs this spec green on healthy hardware, that closes the question; prediction registered here: it does.

## Diagnostic-method registration (instrument rule candidate)
Reproducible-timeout discrimination procedure: (1) census stuck points across N≥2 isolated runs — consistency implies product, inconsistency implies host; (2) measure data-plane scale — trivially-small data refutes query-degradation hypotheses; (3) examine end-state snapshots for correct-content evidence — a correct render at timeout is exonerating of behavior though not of completion; (4) verify server lineage before all else (lesson 9). This procedure prevented both a false product-failure filing and a false pass claim today.
