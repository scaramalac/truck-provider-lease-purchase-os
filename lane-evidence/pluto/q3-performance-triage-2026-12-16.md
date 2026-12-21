# Pluto Q3 performance triage — Angel `4bf348e`

**Author:** pluto | **Date:** 2026-12-16 | **Scope:** static evidence/criteria review only. No app execution and no database access.
**Inputs reviewed:** `lane-evidence/angel/queue3-performance-sanity.md`, `docs/PERFORMANCE.md`, `docs/phase12-rc-validation-plan.md`, `scripts/frontend-performance-audit.ts`, and the current route implementations.

## Decision

The remaining **5/12 >3s wall-clock results are not automatically release-blocking** under committed RC doctrine. RC-G22 requires only that frontend performance evidence be produced and parseable; it explicitly says **“No absolute latency claim may be made without a separately approved performance budget.”** No committed 3s budget or exact metric definition was found. PERF-001 also remains a disclosed scalability warning, not a closed fleet-scale performance claim.

However, `/settlements` is a **release-relevant adjudication/optimization item**, not mere noise: both measurements are far over the nominal bar and `DOMContentLoaded`/`load` nearly equal wall clock, so the cost is server response/render work rather than network-idle tail.

## Per-route classification

| Route/viewports | Angel tip2 result | Classification | Rationale |
|---|---:|---|---|
| `/settlements` 1440 + 390 | 8.681s / 7.347s wall; DCL 8.172s / 6.839s | **real sustained hotspot; decision required** | Both viewports are consistently slow and most of the time occurs before DOM/load. Cannot be explained as first-hit compile or client network idle. Not formally blocking only because no approved latency budget exists. |
| `/profitability` 1440 + 390 | 3.845s / 3.810s wall; DCL 1.876s / 1.512s | **mostly measurement-definition artifact + post-freeze optimization candidate** | Wall clock includes `networkidle`; the document is already loaded well under 3s. If the intended metric is interactive/document readiness, it may already pass. If the intended metric is full network idle, it marginally fails an unapproved budget. |
| `/dashboard` 1440 first hit | 11.025s wall; DCL 10.501s | **cold-start polluted** | Angel identifies this as first navigation with server cold-start/chunk compile. It cannot be used as steady-state evidence. |
| `/dashboard` 390 repeat | 3.254s wall; DCL 2.734s / load 2.784s | **marginal/uncertain, not blocker** | Same-page repeat is near the nominal bar and document-ready timing is under 3s. Needs warm-repeat distribution, not a single wall-clock sample. |
| `/equipment-financing`, `/legal-documents`, `/portal` | all <2.4s | **closed for current evidence purpose** | No remaining performance decision from this run. |

## Static implementation signal

This is not proof without runtime query evidence, but it explains why `/settlements` deserves targeted triage:

- `app/(authenticated)/settlements/page.tsx` serially composes multiple independent queries, then runs two ancillary correction/classification candidate queries with correlated `approval_events` subqueries keyed by formatted `source_reference`.
- The committed database smoke covers a settlement index list, not the full `/settlements` page composition and not those correction/classification queries.
- `/dashboard` serially composes many aggregate queries, but its steady-state document-ready timing is much lower than the first-hit wall-clock outlier.
- `/profitability` only performs two obvious page queries before rendering `ProfitabilityDashboard`; if network-idle cost is real there, component serialization/render/hydration is a likelier target than SQL.

## Required evidence to close the item without a waiver

A closure claim needs all of the following committed as machine-readable evidence at the exact evaluated commit:

1. an approved performance budget naming the metric (`responseEnd`, `DOMContentLoaded`, `load`, or wall-clock-to-networkidle), threshold, route set, viewport set, and pass statistic;
2. production-build measurement on a warm server with at least 5 repeated navigations per route/viewport after one explicit warm-up, reporting median and p95 rather than one sample;
3. exact commit/build ID, database identity, migration tip, seed/fixture scale manifest, host/runtime description, and whether measurements are cold or warm;
4. route-level timing decomposition for `/settlements`: total SSR time, per-query timings, row counts, and query plans or equivalent evidence for the correction/classification candidate queries;
5. a repeat measurement after any optimization showing the same fixture and statistic now satisfies the approved budget; and
6. a scanner/CI artifact check that the evidence file exists, parses, is exact-commit pinned, and contains non-vacuous repeated measurements.

## Required evidence to waive instead

A waiver must be a named-authority written decision record that:

1. states RC-G22 is evidence-only and no 3s budget is presently binding;
2. scopes the waiver precisely to `/settlements` and any other accepted route/metric residual;
3. preserves PERF-001 as disclosed rather than claiming fleet-scale scalability;
4. states pilot usability risk and expiry/review trigger; and
5. requires production-like load/volume evidence before real pilot reliance, including the 15/50/100/250/500/1000-truck matrix already contemplated by the RC plan.

## Bottom-line recommendation

Do **not** block RC freeze on the raw 5/12 count. Do require a CTO/product decision before treating Q3 as closed: either adopt an exact frontend performance budget and collect the warm repeated evidence above, or formally waive the residual as a post-freeze/pre-pilot optimization item. `/settlements` is the only result that currently looks like a real sustained route defect rather than noise or measurement semantics.
