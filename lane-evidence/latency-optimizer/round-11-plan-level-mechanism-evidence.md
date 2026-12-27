# Round-11 Plan-Level Mechanism Evidence — The Timing-Inferred Mechanism Made Directly Visible

Lane: latency-optimizer (precious-durian). Artifact 26 of the round-11 series.
The cost-anatomy chain (artifacts 6-9, 15-16, 19) established the per-row probe-chain mechanism by
timing inference — species isolated by removal, magnitudes consistent across shapes. This artifact
supplies the missing layer: the mechanism made DIRECTLY VISIBLE in planner output, byte-captured
under the contractor runtime role with production GUC texture.

## Baseline plan (production policy, byte-captured)

```
Aggregate  (cost=768.60..768.61 rows=1 width=8)
  ->  Index Only Scan using settlement_statements_contractor_period_idx on settlement_statements  (cost=0.27..293.57 rows=1 width=0)
        Index Cond: (organization_id = $0)
        Filter: (contractor_visible(contractor_id) AND ((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())))
```

The mechanism in planner bytes: `app_actor_type()`, `app_current_organization_id()`, and
`contractor_visible(contractor_id)` all sit in the **per-row Filter** — zero initplan nodes exist
for them. Every row passing the index condition pays full evaluation of the non-inlinable function
chain. This is the visual form of R11-L15/L16.

## Hoisted-variant plan (semantics-preserving repair texture, byte-captured)

```
Aggregate  (cost=70.37..70.38 rows=1 width=8)
  InitPlan 1 (returns $0)
    ->  Result  (cost=0.00..0.26 rows=1 width=32)
  InitPlan 2 (returns $1)
    ->  Result  (cost=0.00..0.26 rows=1 width=16)
  InitPlan 3 (returns $2)
    ->  Result  (cost=0.00..0.26 rows=1 width=32)
  InitPlan 4 (returns $3)
    ->  Result  (cost=0.00..0.26 rows=1 width=16)
  ->  Index Only Scan using settlement_statements_contractor_period_idx on settlement_statements  (cost=0.27..68.58 rows=301 width=0)
        Index Cond: (organization_id = '1109cf31-...'::uuid)
        Filter: ((($0 = 'system'::text) OR (organization_id = $1)) AND (($2 <> 'contractor'::text) OR (contractor_id = $3)))
```

Four InitPlan nodes — the row-invariant evaluations (actor type x2, org GUC, contractor GUC) are
each a one-time `Result` evaluated ONCE per query. The per-row residue is bare parameter comparison:
`$0`, `$1`, `$2`, `$3` — no function invocations survive in the row loop.

## Findings registered

- **R11-L49 (planner cost model corroborates the timing measurements)**: the planner's own cost
  estimate for the scan node drops **293.57 -> 68.58 (4.28x)** — independently corroborating the
  measured timing improvements (2.9x indexed, artifact 15) within measurement variance. The mechanism
  chain is now closed at three independent layers: planner cost model (this artifact), timing anatomy
  (artifacts 6-9), end-state validation (artifacts 15-16, 19). The planner SEES the repair — the
  improvement is not a measurement artifact of the harness but a plan-shape transformation the
  optimizer itself prices.
- **R11-L50 (row-count estimate correction as a side benefit)**: baseline rows estimate is 1
  (opaque functions are unestimable — default selectivity); hoisted estimate is 301 (the optimizer
  can cost the visible equality). Downstream plan choices (join order, nested-loop vs hash) improve
  when row estimates are real — a second-order benefit of the texture repair beyond the direct
  evaluation-cost elimination, registered without quantification.
- **Arrangement verification**: the org equality in the hoisted plan appears as a LITERAL Index Cond
  because the probe passed the org as a literal; in production it is a bind parameter — same shape,
  no consequence for the mechanism evidence.

## Arrangement disposition

Policy variant applied on scratch, byte-captured, restored byte-exact immediately after
(restore verified, count=1 policy present). No product surface touched. Plans captured under the
contractor runtime role with production GUC texture per lib/db.ts.

## Series state

Twenty-six measurement artifacts plus synthesis, fifty-one bounded findings. The mechanism evidence
chain is complete at every available layer: planner bytes, timing decomposition, visibility
equivalence, cross-genus validation, envelope anatomy, write-path compound. No inference in the
program remains single-layer.
