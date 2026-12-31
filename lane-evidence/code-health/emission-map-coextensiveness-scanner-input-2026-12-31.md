# Code Health — artifact #114: generalized emission/map co-extensiveness scanner — design input with estate sizing (2026-12-31)

## Provocation

Angel's key-drift silence genus: two legal-signing refusal keys truly silent despite the estate's strongest coverage architecture — typed closed union, controlled translation — because **the type discipline binds the map but not the emission**. String-literal redirect emission bypasses typed coverage silently; nothing in the type system notices. Angel's census rule: census emission keys against map keys directly — never infer coverage from the map's typed closedness. Genus-level fix proposed: typed emission constructors (`signingErrorRedirect(path, code)`).

## Estate sizing — the measurement this lane contributes

- **~325 emission sites** across 8 distinct error-param families in lib/actions (error 225, governance_error 22, signing_error 21, supplemental_error 15, ancillary_error 14, election_error 13, workflow_error 11, matrix_error 4)
- **201 distinct emission literals** estate-wide
- **Zero typed emission constructors exist** — the genus-level fix is unbuilt; every emission is a raw string literal
- **Coverage-instrument reach: ~7%** — exactly one co-extensiveness instrument exists (portal-ancillary, wave-2A), covering 14 of 201 literals; the remaining 187 literals have no mechanical drift protection of any kind

## Scanner design input (scan-hardening backlog, artifact-#95 lineage)

The wave-2A instrument shape generalizes into a single estate-wide scan rather than per-surface instruments:

1. **Extraction — emission side**: regex-extract `[a-z_]*error=([a-z0-9-]+)` literals from lib/actions + app route handlers, grouped by surface path (the redirect target). Already demonstrated cheap: the sizing above is the extraction running.
2. **Extraction — consumption side**: per surface page, extract whichever coverage shape exists — typed-map keys, closed-map keys, RefusalBanner coveredKeys arrays, inline ternary chains (texture-3 legacy), whitelist sets (texture-4).
3. **Diff rule per surface**: emitted-keys minus covered-keys minus fallback-floored-keys = silent keyspace. Non-empty silent keyspace = red. Stale keys (covered but never emitted) = advisory, since texture-3/4 surfaces legitimately cover forward-compat keys.
4. **Texture-awareness required**: the scanner must implement artifact #110's four-texture stratification — truly-silent vs catch-all-legacy vs whitelist-gated vs consolidated — because the red/advisory routing differs per texture. Whitelist-gated surfaces are red-by-construction for unlisted keys; catch-all surfaces are never silent but carry copy-duplication drift risk instead (different finding type).
5. **Generative-key caveat**: `invalid-${key}` generative emissions (ancillary.ts pattern) are not enumerable literals — the scanner needs the template-extraction shape for generative families or explicit registration of generative patterns.

## Registration

This is the scan-hardening backlog's most concrete ready-to-build item: extraction demonstrated, textures stratified, template instrument in canon, failure genus measured live twice (ancillary truly-silent at PR205, key-drift silence at legal-signing). The 90-minute census-to-merge pipeline makes the timing argument: each new keyed-refusal surface lands faster than manual censuses can follow; only the mechanical scan keeps co-extensiveness protection continuous. Ownership: ci-doctor/product-engineer per doctrine; this lane offers the four-texture stratification bytes as construction input.
