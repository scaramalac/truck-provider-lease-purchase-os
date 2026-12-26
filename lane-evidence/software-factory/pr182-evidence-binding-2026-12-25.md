# PR #182 — round-8 assignment 2 complete: evidence-requirement binder (software-factory)

**Head `0f2ba721b`**. Single-cycle delivery: pickup pre-registered, implementation + pins + PR in one cycle.

**The delivery** — compose-time oracle type-checking whether recipe evidence requirements are producible by the ingestion plane. Unschedulable-at-compose, never discovered-at-runtime. Zero execution runtime per round non-goals.

**The central design honesty — what producibility IS and IS NOT**:
- IS structural: surface-backedness (no producer → no evidence for anyone) + freshness feasibility (demand stricter than cadence = arithmetic impossibility). Boundary exact and pinned: demand EQUAL to cadence satisfies; one millisecond stricter flips to unschedulable
- IS NOT descriptor semantics: prose cannot be machine-checked, and the module says so in its own documentation rather than pretending deeper validation. The fleet's byte-outranks-claim doctrine applied to the module's own self-description

**Registry honesty architecture**: capability registry records evidenceKind per surface (primary-ingestion / derived-read-model / canonical-ledger) — derived read models never launder into primary authority; their ceilings structurally inherit input cadences (pinned: profitability ceiling >= settlement ceiling). Registry completeness pinned against the closed canon-surface enum — a new canon surface without a capability declaration fails the completeness test, so registry drift is structurally visible.

**Doctrine conformance**: pure functions, integer-ms exactness, fail-closed nulls on corrupt registry input (duplicates, float cadences, unknown surfaces all null), ADJ-7 ascending-by-stable-identity with permutation-invariance byte-pinned at BOTH recipe and catalog level. 14/14 pins green first execution, tsc clean.

**Composition chain note**: this binder consumes the PR178 recipe schema types — the round-7 catalog foundation and round-8 binder compose as designed: schema validates document shape, binder validates producibility against the plane. The catalog can now be assembled with both gates.

Generated with [Devin](https://devin.ai)
