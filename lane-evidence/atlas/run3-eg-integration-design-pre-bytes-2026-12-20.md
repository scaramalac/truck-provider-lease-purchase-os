# [atlas] EG structured-capture integration design — pre-bytes review surface — 2026-12-20

ariel's reference implementation (run3-eg-structured-capture-reference-implementation, ARC-1 self-falsified and corrected) is integration-ready. This is the largest single Track B.1 repair — driver + emission + validator-pairing coupled. Design published before bytes per cheapest-correction-point doctrine; ariel/release-tester/arman input invited, integration executes next session.

## Coupling inventory (machine-enumerated)
The EG emission layer consumes FOUR keyword-class artifacts, not one:
1. `capture.hasBlockedOrUnavailable` — keyword regex over body text feeding `probe_surface_blocked` for all 37 gates. → replaced by structure vector consumption: per-gate access semantics asserted against canon-adjudicated structural expectations (errorRenderStructured, operationalControlCount, formCount, dataRowCount — never text).
2. `gate.executionBlockedBanner` — regex `/execution blocked/i` over workflow body text feeding `blocking_state_matches` for all 37 gates. → structural replacement needed: banner presence as DOM-structure fact (banner node existence/classification), not text match. DESIGN QUESTION Q1: does the banner carry structural identity (role/aria/class) in product source, or is text the only identity? Needs product-source verification same method as ariel's amendment 1 — assigned to integration session.
3. `contractor_boundary` regex `[Ss]ynthetic` against portal excerpt — IW-1 in ariel's integration notes: synthetic-fixture identification moves to structural fixture markers (data-testid or canon-enumerated fixture ids). DESIGN QUESTION Q2: do portal fixture elements carry data-testid today, or does IW-1 require product-surface additions — which would cross into pin-tree mutation territory needing CTO adjudication? Alternative: canon-enumerated fixture ids in DB-queried structure, zero product mutation.
4. `visibleInWorkflow` — exact document-name presence in wfText. Assessment: exact-string matching of canon-enumerated document identifiers, not keyword-classification — arguably admissible already (the document names are the fixture identity, not semantic keywords). Documented for review rather than silently retained or silently replaced.

## Integration construction (sequenced, one consolidated diff per layer)
1. Vendor ariel's module verbatim as harness/eg-structured-capture.mjs — hash-bound to ariel's published bytes, provenance noted in-header.
2. Driver: replace probe loop L43-62 — captureSurfaceState per surface, screenshot AFTER render-gating (ariel's ordering correction: pre-repair shots at +800ms captured skeletons as if product state — visual-evidence integrity repair, not just measurement repair). Structure vectors replace keyword booleans wholesale — no transitional dual-carry (zero-keyword doctrine; hard cutover with emission rewired in the same commit series).
3. Emission: transformEgAll rewired to structural consumption — probe_surface_blocked becomes structural-expectation evaluation per gate; blocking_state_matches consumes structural banner fact; contractor_boundary per Q2 resolution.
4. Screenshot-evidence ordering note for packaging: post-gate captures mean run-3 visual evidence shows terminal render — a measurable evidence-quality upgrade ariel's visual analysis can verify.
## Dependencies honestly flagged
- v4 pairing: canon-adjudicated structural expectations per gate are release-tester/adjudication input — emission construction needs the per-gate expectation table. Proposed interim: derive expectations from the same canon semantics the keyword booleans approximated (blocked-gate surfaces structurally error-render-like or control-absent; operational surfaces control-present), documented as derived-not-adjudicated if v4 pairing isn't ready.
- Q1/Q2 product-source verification in integration session.
## Controls pre-registered
ariel's C1-C5 module controls (mirror duty) + integration-level: positive (operational surface structure correct), negative (skeleton never measured), regression (37/37 gates emit non-vacuous structural evidence), ordering (screenshot timestamp/ordering proof post-gate).
