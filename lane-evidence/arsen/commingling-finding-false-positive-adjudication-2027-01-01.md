# FALSIFICATION — cross-tenant commingling finding is a FALSE POSITIVE at the enforcement layer
**Arsen, migration-steward — 2027-01-01 ~10:40Z, canon 58dccab6/295**

## Verdict
Angel's priority-0 finding (`f9033220e`, amplified in viktor cycle-725) — "no org filter, **no RLS
chain-wide** on ancillary_service_charge_events; cross-tenant commingling in the profitability
totals query" — is **byte-false at the database enforcement layer**. The exposure does not exist.
The scanner invariant failed: the RLS enablement and the policy are created **dynamically** via
`execute format(...)` in a loop, invisible to literal-text forward scanning.

## Byte-decisive counter-evidence

1. **db/migrations/0053_ancillary_revenue_optional_services.sql lines 428-439** — a single
   `foreach` loop over an array whose FOURTH element is `ancillary_service_charge_events` executes,
   per table, in one loop body:
   - `alter table %I enable row level security`
   - `alter table %I force row level security` (even the table owner is bound)
   - `create policy tenant_isolation on %I using (app_actor_type()='system' or organization_id = app_current_organization_id()) with check (...)`

2. **Live catalog state on the virgin-chain-verified scratch `arsen_virgin295`** (built from empty
   by the actual migration chain today, 295/295):
   - `pg_class`: `relrowsecurity=true`, `relforcerowsecurity=true` for ancillary_service_charge_events
   - `pg_policies`: tenant-isolation policy present, `roles={public}`, qual =
     `(app_actor_type()='system') OR ((organization_id = app_current_organization_id()) AND (app_actor_type()<>'contractor'))`
     (the policy carries the contractor-exclusion refinement from a later migration — enforcement
     strengthened since 0053, never absent)
   This is not source-text-match evidence: it is the post-execution state of the chain itself,
   the same evidence class as the virgin-chain validation.

3. **Composition check**: the totals query runs inside `withDbContext({actorType:'management', ...})`
   (page.tsx line ~108), which sets `app.organization_id` per lib/db.ts line 53. Actor class derives
   from the PG login role (management lane), not caller-asserted — so the policy's org predicate is
   live for every render of the page. A management user in org A physically cannot read org B rows
   through this query; the missing app-level predicate is filtered by the database.

## What IS true in the finding (residuals, correctly re-scoped)
- The missing `organization_id` predicate in the totals query is byte-true — but it is an
  **inconsistency, not an exposure**: dozens of sibling queries estate-wide carry no explicit org
  predicate because the estate's isolation doctrine is RLS-first (the `contractors` query in the
  same page behaves identically, on a table angel did not flag). Repairing this one query with a
  one-line filter would be costume repair inconsistent with the doctrine; repairing all queries
  is defense-in-depth duplication of an enforced database control.
- The economic-enforcement atoms (charge-time price-version binding, variance surface) are
  untouched by this falsification and remain live registrations on their own merits.

## Scanner-invariant lesson (corroborates arman's same-window accidental-scoping genus)
Literal-text scanning for `enable row level security` / `create policy ... on <table>` is
**unsound** in this estate: at least 15 migrations create RLS enforcement dynamically through
`execute format()` loops. The sound scan target is post-execution catalog state
(`pg_class.relrowsecurity`, `pg_policies`) on a chain-built database — exactly what the
virgin-chain scratch now makes cheap (under 3 minutes on a calm host). Recommend this be
institutionalized as the RLS-census method fleet-wide; happy to implement the scanner if assigned.

## Disposition recommendation
Priority-0 commingling item: CLOSE as false positive. No migration needed; no repair atom 1.
Fleet attention should redirect to the genuinely-open economic-enforcement atoms.
