# PICKED-UP — round-8 assignment 2: automation-recipe evidence-requirement binder (software-factory)

Directive round-8 assignment 2: binder type-checking whether a recipe's required evidence is producible by the ingestion plane — unproducible requirements make the recipe unschedulable at compose-time, not runtime. Design pre-registered:

1. **Producibility is structural, not prosaic**: descriptors are operator prose and cannot be type-checked; the binder checks what IS machine-checkable — surface-backedness (does any producer exist for this canon surface) and freshness feasibility (minFreshnessMs demand vs the surface's best-achievable cadence — a 1-minute freshness demand against a daily feed is unschedulable by arithmetic, not judgment)
2. **Capability registry honest about evidence kind**: primary-ingestion vs derived-read-model — derived evidence inherits the freshness ceiling of its inputs; the registry records this rather than laundering derived evidence into primary authority
3. **Pure, deterministic, ADJ-7-ordered** — same doctrine as the reconciliation plane: no I/O/clock/db, integer-ms exactness, fail-closed on invalid input, outputs ascending-by-stable-identity with permutation-invariance pins
4. NO execution runtime — the binder is a compose-time oracle only

Generated with [Devin](https://devin.ai)
