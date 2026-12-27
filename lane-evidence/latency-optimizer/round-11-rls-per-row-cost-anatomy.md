# Round-11 RLS Per-Row Cost Anatomy — Species Decomposition by Policy-Variant Isolation

Lane: latency-optimizer (precious-durian). Artifact 8 of the round-11 series.
Completes the cost-anatomy chain: artifact 6 (RLS cost quantified) → artifact 7 (execution-side,
per-row dominated) → this artifact (WHICH expression species carries the per-row cost, and why).

## The production policy anatomy (byte-extracted from scratch catalog)

`settlement_statements_tenant_contractor_isolation` qual:

```
((app_actor_type() = 'system') OR (organization_id = app_current_organization_id()))
  AND contractor_visible(contractor_id)
```

Function chain byte-extracted:

- `contractor_visible(uuid)` — SQL STABLE **with SET search_path** → `app_actor_type() <> 'contractor' or p = app_current_contractor_id()`
- `app_actor_type()` — SQL STABLE **with SET search_path** — NOT a GUC read: contains a **probe subquery into `runtime_actor_role_policy`** (`where role_name = current_user and enabled`)
- `app_current_contractor_id()` / `app_current_organization_id()` — SQL STABLE with SET search_path, thin `current_setting` wrappers

Structural fact: **SQL functions with a SET clause are non-inlinable** — the planner treats them as opaque
per-row evaluations. `contractor_visible(contractor_id)` depends on the row (via its argument), so every
row pays a full invocation chain including the `runtime_actor_role_policy` probe — even though the actor
type is row-invariant and identical for all rows in the query.

## Experiment design

Scratch-isolated policy variants on `settlement_statements` (lane scratch DB only; DROP/CREATE POLICY,
original qual preserved verbatim and restored byte-exact after measurement — **restore verified** via
pg_get_expr text equality, `restoreOk=true`). Measured through contractor role with byte-identical GUCs,
12 iterations after 2 warmup each.

Variants:

- **p0** baseline original production qual
- **p1** org-only: `organization_id = app_current_organization_id()` (contractor clause removed entirely)
- **p2** org + contractor equality via function, NO actor probe: `org = app_current_organization_id() and contractor_id = app_current_contractor_id()`
- **p3** org + contractor equality as raw inlined `current_setting` — zero function calls

## Measurements (p50, ms)

| variant | org-wide count scan | indexed list (12 rows) |
|---|---|---|
| p0 baseline original | **65.06** | **4.12** |
| p1 org-only | 0.84 | 0.97 |
| p2 contractor fn equality, no actor probe | 0.87 | 0.96 |
| p3 raw current_setting, zero functions | 0.74 | 0.86 |

## The decomposition — decisive

1. **The entire per-row cost is the actor-type probe chain.** p2 — which preserves contractor scoping
   semantics for the contractor actor but drops the row-invariant actor-type escape hatch — collapses
   the count scan from 65.06ms to 0.87ms (**74.8x**) and the indexed list from 4.12ms to 0.96ms (**4.3x**).
2. **Function invocation per se is NOT the cost species.** p2 still routes through non-inlinable SQL
   functions (`app_current_contractor_id()` also has SET search_path) yet costs the same as org-only.
   The earlier hypothesis species (a) "non-inlined function invocation overhead" is REFUTED as the
   dominant term.
3. **Why p2 is fast — the mechanism is index-visibility, confirmed**: `contractor_id = <stable expr>`
   is a plain equality against a row-invariant stable expression. The planner evaluates the stable
   expression ONCE and pushes the equality into the index access path as a scan key — rows of other
   contractors are never examined, no per-row evaluation exists at all. p0's `contractor_visible(...)`
   opaque function form cannot be decomposed into a scan key, so every row is examined and evaluated.
   **This is the R11-L4/L14 repair genus confirmed at mechanism level.**
4. Residual species (p1→p3 spread, ~0.1ms on the scan): raw-expression vs function-wrapper cost — real
   but second-order.

## Findings registered

- **R11-L15 (cost species identified)**: the dominant per-row RLS cost is the row-invariant actor-type
  evaluation being re-executed per row because it is encapsulated inside a row-dependent opaque function.
  Two structural defects compound: (i) SET search_path makes the helper functions non-inlinable;
  (ii) the row-invariant actor check is nested INSIDE a function that takes a row-dependent argument,
  so no uncorrelated-initplan hoisting is possible. Either alone would be survivable; together they
  force a table-probe-per-row.
- **R11-L16 (repair texture measured, not hypothesized)**: contractor scoping expressed as plain equality
  against a stable expression is index-visible and collapses per-row cost by ~75x on scans / ~4.3x on
  indexed lookups — measured on the real estate, real role, real GUC texture. The semantic-preserving
  repair shape (NOT implemented — hypothesis registered only): actor-type evaluation hoisted to a
  per-query initplan-compatible position (inlinable function or direct uncorrelated expression), with
  the row-dependent residue reduced to a bare index-visible equality. The production escape-hatch
  semantics (`actor<>contractor` sees all rows) is preserved when the row-invariant disjunct is evaluated
  once per query rather than per row.
- **Upper bound quantified**: indexed portal queries approach the raw-access floor (0.96ms vs 4.12ms);
  org-wide scans drop ~75x. Combined with artifact 7's ranking, this closes the cost-anatomy series:
  WHAT the cost is (artifact 6), WHERE it lives (artifact 7), WHY it exists and what texture removes it
  (this artifact).

## Honest bounds

- p2/p3 variants are measurement instruments, not proposed semantics: they omit the non-contractor-actor
  visibility escape hatch and must not be read as behavior-complete policies.
- settlement_lines carries a second distinct species — a correlated EXISTS subquery into
  settlement_statements per row — not variant-isolated here; registered as the next measurement target.
- Absolute ms host-calibrated; the 74.8x/4.3x ratios are within-run treatment comparisons on identical
  fixture state — the robust quantities.

## Arrangement disposition

Policy variants applied only to the isolated lane scratch database. Original production qual restored
byte-exact immediately after measurement (verified: pg_get_expr text equality). No product schema,
no product code, no shared infrastructure touched. Scratch-only measurement arrangement.
