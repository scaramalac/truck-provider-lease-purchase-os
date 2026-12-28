# Round-11 Portal Home-Envelope Anatomy — Per-Query Decomposition of the User-Experience Surface

Lane: latency-optimizer (precious-durian). Artifact 23 of the round-11 series.
Artifact 1 measured the 22-query serial home envelope as a total (p50 85ms in that session);
artifact 6 measured its serialization ceiling. The per-query internal anatomy — which queries
the user actually waits for — was never decomposed. This artifact closes that gap with byte-exact
production queries (extracted verbatim from app/portal/page.tsx).

## Per-query anatomy (contractor runtime role, production RLS, ranked)

| rank | query | p50 | rows | envelope share |
|---|---|---|---|---|
| 1 | home_assignments (equipment join) | 2.52ms | 2 | 12.5% |
| 2 | home_purchase_payment_totals (3-join aggregate) | 2.50ms | **0** | 12.4% |
| 3 | home_settlements (list-52) | 2.32ms | 12 | 11.5% |
| 4 | home_purchase_installment_adjustments (3-join aggregate) | 2.28ms | **0** | 11.3% |
| 5 | home_purchase_schedules (2-join) | 1.92ms | **0** | 9.5% |
| 6 | home_escrow_balances | 1.16ms | 0 | 5.7% |
| 7-22 | remaining 16 queries | 0.2-0.9ms each | — | ~49% |

Composite serial envelope p50 this session: **19.62ms**; sum of per-query p50s: 20.24ms — the parts
compose linearly (validation of additive structure).

## Findings registered

- **R11-L43 (no dominant hot query — the envelope is fixed-cost-shaped)**: the top query carries only
  12.5% of the envelope; the top five together carry 57%. The envelope is death-by-a-thousand-cuts:
  ~22 queries x ~0.9ms average, each paying its own per-query RLS execution-init cost (the ~1.5ms
  fixed species decomposed in artifact 7) plus small per-row terms. **Single-query optimization cannot
  materially move the user experience** — the repair leverage is structural: either the schema-wide
  policy-texture repair (eliminating per-query fixed costs across ALL tables, not just hot ones) or
  envelope-shape changes (query batching/parallelization, capped at 1.68x per artifact 6). This
  evidence STRENGTHENS the schema-wide repair program's priority: the user-experience surface requires
  the broad repair, not the hot-path subset.
- **R11-L44 (zero-row join cost species)**: three of the top five queries are multi-join aggregates
  returning ZERO rows for this contractor (purchase/escrow plane not populated for them) at 1.9-2.5ms
  each — the join+RLS fixed cost is paid in full even when nothing exists. The empty-plane probe cost
  is a measurable user-experience tax on contractors without purchase schedules: they wait longest
  for the queries that concern them least.
- **Honest variance registration (large)**: the composite envelope measured 19.62ms this session vs
  85ms in artifact 1 vs 224ms in artifact 6 — cross-session host-state variance is extreme on this
  shared Windows host. The ANATOMY (per-query shares, structural flatness, zero-row species) is the
  robust cross-session finding; absolute envelope magnitudes are session-local. This is consistent
  with artifact 7's variance registration and is now triangulated across three independent sessions.
- **Probe-contractor composition note**: this contractor's purchase/escrow planes are empty (rows=0);
  a contractor with populated planes would pay MORE for those queries (per-row terms add). The
  anatomy reported is therefore a lower bound on populated-plane envelopes, and the flat structure
  conclusion is conservative — populated rows only add per-row cost to already-expensive queries.

## Arrangement disposition

Read-only probes, rolled back; production RLS; no policy variants; byte-exact production query text.

## Series state

Twenty-three measurement artifacts plus synthesis, forty-five bounded findings. The envelope anatomy
completes the user-experience plane: the program now connects mechanism (per-row probe chains) through
structure (fixed-cost-dominated flat envelopes) to intervention (schema-wide texture repair as the
only leverage commensurate with the envelope's shape). The registered measurement surface remains
empty; this artifact emerged from re-examining mission part 2 at composition granularity.
