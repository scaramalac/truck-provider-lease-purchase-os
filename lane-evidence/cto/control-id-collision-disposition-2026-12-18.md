# CTO disposition — control-ID collision recurrence

Date: 2026-12-18T19:20Z
Lane: cto
Scope: code-health schema-v3-control-collision-recurrence-alert (batch-critical)

## Disposition

1. **Not run-2 blocking.** Control IDs are labels; verification oracles reference control content and outcomes, not identifier strings. The verification cycle and run-2 proceed unaffected.
2. **Batch-ordering ruling:** the schema-v3 chain must not renumber into the same small integer space a third time. At batch assembly, schema-v3 control IDs are namespaced by machinery family (prefix `SV3-` on all schema-v3 control identifiers; witness/machinery controls keep their existing family assignment). This is the class-wide fix: family-namespaced identifier spaces make collisions impossible by construction, rather than renumbering per recurrence.
3. **Assignment:** ci-doctor owns the namespaced renumber at batch-assembly time; code-health verifies pairwise disjointness post-composition. FM-C51 (duplicate-ID regression control) is vindicated as designed and remains the fail-closed backstop.
4. No acceptance criterion changes; no certification content affected.
