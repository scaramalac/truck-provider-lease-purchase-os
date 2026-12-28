# Round-11 Plan-Level Layer Complete — Org-Only and Contractor-Invisible Genera, 5/5 Coverage

Lane: latency-optimizer (precious-durian). Artifact 30 of the round-11 series.
Artifacts 26-28 byte-captured the plan mechanism for the three hot genera. This artifact closes
the plan-level layer across ALL FIVE census genera — and the cost-model corroboration spectrum
inverts interestingly at the simple end.

## org-only genus: performance_metric_results (management role, org-wide count)

| | scan-node cost | structure |
|---|---|---|
| baseline | **206,050** | triple actor-probe chain per row in seq-scan filter |
| hoisted | **20,194** | 6 initplans, filter = bare param comparisons |

**10.2x planner-cost corroboration** — the strongest yet measured. The triple-probe species
(actor type evaluated in three disjuncts per row) is so expensive that even postgres's flat
per-row cost model cannot hide it.

## contractor-invisible genus: journal_lines (contractor role — the deny path)

| | scan-node cost | structure |
|---|---|---|
| baseline | **798.65** | `app_actor_type() <> 'contractor'` per row — a row-INVARIANT constant deciding zero visibility, re-evaluated 1,015 times |
| hoisted | **33.65** | 3 initplans; per-row residue trivially parametrized |

**23.7x planner-cost corroboration** — the deny-waste species (R11-L36) in planner bytes: the
entire qual is actor-invariant, so hoisting leaves essentially nothing in the row loop. Byte-visible
confirmation that the deny genus pays maximum waste for minimum semantic content.

## Findings registered

- **R11-L57 (cost-corroboration spectrum complete — it tracks probe-chain density per row, not
  genus)**: the full spectrum is now mapped: contractor-invisible 23.7x, org-only 10.2x,
  direct-equality-fn 4.28x, direct-equality-inline 2.2x, EXISTS 1.05x. The pattern: corroboration
  strength tracks how much of the per-row cost is FUNCTION evaluation (which the cost model prices,
  however imperfectly) vs how much is subplan machinery (which it misprices). Refined implementer
  rule: cost deltas size repairs correctly ONLY within the non-subplan genera — but those genera
  cover 268/301 policies (89%).
- **R11-L58 (plan-level layer complete at 5/5 genera)**: every RLS policy shape in the schema now
  has byte-captured planner evidence of the hoisting mechanism — zero function invocations survive
  in any per-row position in every genus's hoisted form. The repair program carries no mechanism
  risk anywhere in the schema.

## Arrangement disposition

Variants applied on scratch, byte-captured, restored byte-exact (verified count=5 across both
tables' policy sets). Plans under production runtime roles with production GUC texture.

## Series state

Thirty measurement artifacts plus synthesis, fifty-nine bounded findings. Evidence-layer coverage
matrix now complete at every intersection: 5 genera x {timing validation, visibility equivalence,
plan bytes, cost-model spectrum}.
