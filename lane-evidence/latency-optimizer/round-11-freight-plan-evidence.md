# Round-11 Freight Plan-Level Evidence — The Highest-Value Genus in Planner Bytes

Lane: latency-optimizer (precious-durian). Artifact 28 of the round-11 series.
Artifact 19 measured the direct-equality-inline genus as the highest-value repair target
(248.5x scan / 71.9x equality-indexed on freight_transactions). Artifacts 26-27 byte-captured the
plan mechanism for direct-equality-fn and EXISTS genera. This artifact completes the plan-level
layer for the genus that matters most.

## Baseline plan (byte-captured, contractor-scoped equality query)

```
Bitmap Heap Scan on freight_transactions  (cost=87.92..9920.29 rows=5389)
  Recheck Cond: ((organization_id = '1109...') AND (contractor_id = '9f2f...'))
  Filter: ((app_actor_type() = 'system') OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor') OR (contractor_id = app_current_contractor_id()))))
  -> Bitmap Index Scan on freight_transactions_settlement_window  (rows=5415)
       Index Cond: ((organization_id = '1109...') AND (contractor_id = '9f2f...'))
```

The waste in planner bytes: the bitmap index scan already enforces both equalities as scan keys —
yet 5,389 fetched rows each re-evaluate the full opaque probe chain in the Filter. The index does
the visibility work; the policy pays for it again per row. This is the byte-visible form of the
texture-convergence observation (R11-L32): the equality is present but wrapped in opaque function
positions, so it cannot merge with the scan keys.

## Hoisted plan (byte-captured)

```
InitPlan 1-4 (one-time Results: actor type x2, org GUC, contractor GUC)
Bitmap Heap Scan on freight_transactions  (cost=87.92..4505.29 rows=5389)
  Recheck Cond: (same index keys)
  Filter: (($0 = 'system') OR ((organization_id = $1) AND (($2 <> 'contractor') OR (contractor_id = $3))))
```

Zero function invocations survive anywhere in the row loop. The per-row residue is four parameter
comparisons — nanoseconds per row against microseconds of probe chain.

## Findings registered

- **R11-L53 (planner-cost corroboration intermediate for inline genus)**: scan-node cost drops
  9,920 -> 4,505 (2.2x) — corroborating direction but understating magnitude against the measured
  71.9x timing improvement. The cost-model divergence spectrum is now mapped across genera:
  direct-equality-fn strong (4.28x cost vs 2.9x timing), inline intermediate (2.2x cost vs 71.9x
  timing), EXISTS weak (1.05x cost vs 37.3x timing). Generalized rule for implementers: planner
  cost deltas are a LOWER BOUND direction-indicator, never a sizing instrument — the more rows
  examined per query, the larger the cost-model underpricing, because the model prices function
  evaluation as flat per-row cost rather than the probe-chain reality.
- **R11-L54 (the recheck-filter redundancy made byte-visible)**: in the inline genus the index scan
  keys and the policy equality express THE SAME constraint — post-repair, the per-row filter is
  pure parametrized re-verification of what the scan keys already guarantee. This is correct
  behavior (RLS must not trust indexes for security) but explains why the residue is cheap
  parameter comparison rather than elimination: the texture repair captures essentially all
  available benefit in this genus. No further plan-level leverage exists within RLS semantics.

## Arrangement disposition

Policy variant applied on scratch, byte-captured, restored byte-exact (verified count=1).
Plans under contractor runtime role, production GUC texture. No product surface touched.

## Series state — plan-level layer complete across hot genera

| genus | timing validation | plan evidence | cost-model corroboration |
|---|---|---|---|
| direct-equality-fn | 31-59x (artifact 15) | artifact 26 | strong (4.28x) |
| exists-inheritance | 37.3x (artifact 16) | artifact 27 | weak (1.05x) — divergence boundary registered |
| direct-equality-inline | 71.9-248.5x (artifact 19) | this artifact | intermediate (2.2x) |

Twenty-eight measurement artifacts plus synthesis, fifty-five bounded findings. Every evidence
layer — timing, visibility, plan bytes, cost model — now spans every hot genus with divergence
boundaries honestly mapped.
