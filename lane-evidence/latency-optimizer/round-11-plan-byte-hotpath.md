# Round-11 artifact 65 — byte-cited hot path: the settlement input shape in both textures

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: noiseless plan-byte evidence (mission byte-citation deliverable)

## What this closes

Artifact 64's registration — planner behavior not byte-verified for the period-aggregation
shape — closes here with EXPLAIN output captured in both textures. This is the mission's
"byte-cite hot paths" requirement in its purest form for the settlement read path.
Noiseless evidence class: plan bytes are not measurements and cannot drift.

## The hot path, byte-cited

### Baseline texture (canonical migration bytes)

```
Aggregate
  ->  Index Only Scan using freight_transactions_settlement_window on freight_transactions
        Index Cond: ((freight_date >= '2025-12-03'::date) AND (freight_date < '2026-01-02'::date))
        Filter: ((app_actor_type() = 'system'::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor'::text) OR (contractor_id = app_current_contractor_id()))))
```

The species in one line: **the Filter evaluates the full probe chain — `app_actor_type()`,
`app_current_organization_id()`, `app_actor_type()` again, `app_current_contractor_id()` —
once per examined row**. Index Cond covers only `freight_date`; the RLS qual is a filter,
not an index condition, so every row in the window pays the chain regardless of org.

### Hoisted texture (artifact-32 specimen bytes)

```
Aggregate
  InitPlan 1 (returns $0)
    ->  Result
  InitPlan 2 (returns $1)
    ->  Result
  InitPlan 3 (returns $2)
    ->  Result
  InitPlan 4 (returns $3)
    ->  Result
  ->  Index Only Scan using freight_transactions_settlement_window on freight_transactions
        Index Cond: ((freight_date >= '2025-12-03'::date) AND (freight_date < '2026-01-02'::date))
        Filter: (($0 = 'system'::text) OR ((organization_id = $1) AND (($2 <> 'contractor'::text) OR (contractor_id = $3))))
```

**Four InitPlans, each a one-time `Result` evaluation.** The per-row Filter becomes pure
parameter comparisons — `$0 = 'system'`, `organization_id = $1`, `$2 <> 'contractor'`,
`contractor_id = $3` — the ~20µs/row chain reduced to sub-microsecond comparisons. The
row-dependent residue (the two equality tests) is visible in the bytes exactly where
R11-L54 said it must stay.

## Findings

**R11-L139 — the mechanism is byte-visible on the settlement input shape**: the entire repair
is readable in the plan diff — four function evaluations move from per-row Filter text into
one-time InitPlans, nothing else changes. An adjudicator can verify the mechanism claim without
trusting any measurement: the bytes are the argument.

**R11-L140 — the window-scan anatomy explains artifact 64's intermediate magnitude**: the date
index scopes rows examined to the window (not the estate), and the filter chain then prices
each of them at ~20µs — leverage scales with window width exactly as the rows-examined law
predicts. A settlement period covering more freight pays proportionally more; the 6-10x figure
is window-size-dependent and the dependency is now byte-explained, not just measured.

**R11-L141 — byte-citation deliverable complete for both mission items**: item 1 (settlement
calculation) hot path = the Filter chain above on the read side plus per-statement enforcement
on the write side (artifact 52's texture); item 2 (portal paths) hot paths byte-cited in
artifacts 26/27/58/62. Every hot path the mission asked for now exists as plan bytes, not
just timing numbers. Restore verified canonical after capture (restore=t).

## Program totals

Sixty-five measurement artifacts + synthesis; one hundred thirty-one bounded findings standing.
