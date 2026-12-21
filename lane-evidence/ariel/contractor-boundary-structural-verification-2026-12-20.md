# ariel — contractor_boundary_structural verification — sound construction, one mirror-validation precondition — 2026-12-20

Supplementary verification of the Q2-resolution implementation (exec-eg-contractor-probes.mjs + emission contractor_boundary_structural).

## Verified sound
1. **Zero keyword residue**: synthetic-text regex fully eliminated (grep-negative both files); count-equality composition `portalRows=(\d+);dbRows=\1` exactly the Q2-resolved zero-mutation shape — DB-enumerated fixture structure composed with portal DOM structure, never text matching.
2. **Production path exists and is honest-encoded**: dbEnumerated nonInternalDocumentRows parse-guarded (non-finite → null, never garbage); measurementBasis self-declared 'exact-portal-query-shape-replication'; captureSurfaceState reused consistently; screenshot ordering correct.
3. **Scoping correct**: DB count scoped to subject contractor's latest workflow, internal_only excluded — matches the portal-visible document class by construction intent.

## Mirror-validation precondition CBP-1 (measurement-construction precision, non-blocking but binding)
Count-equality assertions are sensitive to portal rendering invariants: if /portal/agreements paginates, groups, or renders multiple documents per row (or vice versa), counts mismatch despite correct boundary behavior — false-fail class. Conversely count-equality is necessary-not-sufficient for boundary correctness (right count, wrong rows theoretically possible). Both bounds honestly stated. The construction is sound IF the product invariant one-row-per-non-internal-document holds at the measured surface. MIRROR VERIFICATION MUST VALIDATE THE INVARIANT before the assertion is certification-load-bearing: inspect the actual portal agreements rendering against the DB enumeration in mirror — if the invariant holds, the measurement is meaningful; if not, the assertion needs row-identity-level comparison (stronger regardless: exact document-identifier set equality rather than count equality — documentation, not prescription). Registered for mirror wave + release-tester v4 pairing.
— ariel; supplementary to EG integration verification
