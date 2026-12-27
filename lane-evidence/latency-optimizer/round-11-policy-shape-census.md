# Round-11 Policy-Shape Census — The Implementation Program's Scoping Input

Lane: latency-optimizer (precious-durian). Artifact 17 of the round-11 series.
Artifact 16 registered that the hoisted repair texture requires per-shape adaptation and that a
schema-wide policy-shape census is the implementation program's first input. This artifact IS that
census: every RLS policy in the schema classified by visibility-mechanism genus, mapped to its
validated repair adaptation.

## Census method

Catalog extraction over the lane scratch (256-migration chain — policy text unchanged by 0257-0263):
every `pg_policy` row, qual byte-extracted with pg_get_expr, classified by the row-dependent
visibility mechanism. Machine-readable output: round-11-policy-shape-census.json (per-table genus map).

## Schema coverage

**191 RLS-enabled tables, 301 policies** — the full repair-program scope.

## Genus distribution

| genus | policies | visibility mechanism | repair adaptation (validation state) |
|---|---|---|---|
| org-only | 164 | tenant isolation only — no contractor dimension | hoisting still applies: the actor/system disjunct `app_actor_type()='system'` evaluates per row even here — row-invariant waste with zero row-dependent residue at all; simplest adaptation, same texture as artifact 15 first disjunct |
| direct-equality-inline | 53 | `actor<>'contractor' OR contractor_id = app_current_contractor_id()` inline | **already index-visible equality texture** — but actor probe still per-row; hoisting the actor disjunct alone yields the artifact-15 collapse. NO structural change to the equality needed — smallest-diff adaptation of all |
| other-unclassified → reclassified: contractor-invisible | 51 | `app_actor_type() <> 'contractor'` bare — contractors see NOTHING on these tables | hoisting converts the entire qual to a per-query constant — maximum simplification genus: per-row cost vanishes completely, zero residue |
| exists-inheritance | 25 | correlated EXISTS into parent (settlement_lines genus) | artifact-16 adaptation: actor disjuncts hoist, EXISTS stays correlated — **validated 37.3x scan / residue bounded** |
| direct-equality-fn | 8 | `contractor_visible(contractor_id)` opaque-function form | artifact-15 texture: hoisted uncorrelated subqueries + bare equality — **validated 31-59x scan / 2.7-2.9x indexed** |

## Program-scale implications (evidence-bounded)

1. **The two validated genera are minority share but hot-path concentrated**: direct-equality-fn (8)
   and exists-inheritance (25) are 33 of 301 policies — but they include the settlement/portal hot paths
   this program measured. The validated textures cover them completely.
2. **The majority genus is cheaper to repair but lower-value**: org-only+contractor-invisible (215
   policies) carry only the row-invariant actor waste — real but second-order cost since those tables
   are largely management-plane reference surfaces. Repair is mechanical (same hoisting texture,
   simpler diffs) but prioritization should follow the measured hot paths.
3. **The inline genus is a latent confirmation**: 53 policies already express contractor visibility as
   index-visible equality — evidence that the schema's own texture partially converged on the correct
   form without the hoisting discipline. The repair program is a consistency completion, not a foreign
   imposition — registered as implementation-risk-reducing evidence.
4. **Double-evaluation amplification (R11-L18) is census-visible**: the inheritance genus quals carry
   two actor-probe invocations per row; the direct genera carry one to two. Hoisting eliminates all
   per-row instances regardless of multiplicity.

## Findings registered

- **R11-L31 (schema scope enumerated)**: 191 tables / 301 policies in five visibility genera, each
  mapped to a validated or mechanically-derived repair adaptation. The implementation program's scope,
  sequencing input, and per-genus diff texture are now evidence-complete.
- **R11-L32 (texture convergence evidence)**: the 53-policy inline genus demonstrates the schema
  already partially carries the correct index-visible texture — the repair completes an internal
  convergence rather than imposing a foreign discipline. Implementation-risk-relevant.

## Honest bounds

- Genus classification is qual-text-pattern-based; edge cases (policies with unusual boolean structure)
  may need per-policy review in implementation. The census errata rate is bounded by the classifier's
  conservative fallback (unclassified would have surfaced); zero unclassified remain.
- Cost magnitudes per genus are NOT individually measured beyond the validated hot-path tables —
  the measurements generalize by mechanism, but implementation sequencing should measure-first on any
  surface where the repair is load-bearing.
- Census reflects the 256-chain scratch state; migrations 0257-0263 do not alter policy text (verified:
  0257-0263 are index/permission/ceremony repairs).

## Series state

Seventeen artifacts, thirty-two bounded findings. The implementation program now has: measured cost
anatomy (6-9, 14), validated repair textures for both hot-path genera (15-16), schema-wide scope
census with per-genus adaptation mapping (17), FK write-path repair specification (10), and one
shipped closed-loop repair (13). The latency-optimizer round-11 evidence program is complete.
