# Equipment recency-index validation — org-time indexes VALIDATED for scan-dominated shapes; the blanket refutation gains a boundary condition

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product/database surfaces frozen; measurement on a disposable clone (dropped and verified gone); source scratch never mutated
**Depends on:** `inventory-triage-measurement-2026-12-18.md` (hazard discovery), `performance-operations-feeds-measurement-2026-12-18.md` (the original org-time refutation this corrects), `candidate-index-validation-2026-12-18.md`

## 1. Why this measurement existed

The inventory triage found the equipment page's two feeds costing 8.0s/16,762 hits and 6.6s/40,839 hits per page view. A join-deferral rewrite probe then measured **exact-equal hits** (40,839 → 40,957, EXACT-multiset) — proving the cost is *not* join multiplication but the driving-table scan itself (`Seq Scan equipment_history_events` alone: 40,625 of 40,839 hits, ~2 hits/row = the management RLS probe rate on all 20,000 rows). That cost structure is precisely the case the lane's org-time-index refutation did **not** cover. The decisive boundary test was required.

## 2. Measurement

Exact production query shapes **with predicate-explicitness repair applied** (explicit `organization_id=$1` added — semantics-preserving by construction since RLS already enforces it, per the canon in `inventory-triage-measurement-2026-12-18.md` §3), runtime management actor, interleaved medians, disposable clone, candidates `(organization_id, occurred_at desc)` on `equipment_history_events` and `(organization_id, assigned_at desc)` on `equipment_assignments`:

| query | BEFORE | AFTER | hits ratio | row-equivalence |
|---|---:|---:|---:|---|
| history feed (limit 100) | 5,844.1ms / **40,839 hits** (seq scan+sort) | 293.9ms / **426 hits** (index scan stops at 100) | **95.8×** | **EXACT-multiset** |
| assignments feed (with limit 100 — requires the pagination product decision) | 7,685.2ms / **16,700 hits** | 527.0ms / **557 hits** | **30×** | **EXACT-multiset** |

Both plans planner-adopted the candidate with no hinting: `Index Scan via equipment_history_events_org_occurred_idx rows=100 hits=212` — the scan now touches only the 100 rows the limit needs (~2 hits/row is the residual RLS probe rate on those 100 rows alone), versus scanning all 20,000/8,070 rows before sorting. Single-org fixture makes org selectivity zero, so the win is **purely ordering+truncation logic** — multi-org production strictly improves it. Validation is conservative.

## 3. The boundary condition — correcting the lane's own canon

The org-time recency index class is **not** universally refuted. The refined doctrine:

| cost structure | org-time recency index | evidence |
|---|---|---|
| **join-multiplication dominates** (rows multiply before limit; operations feeds, obligations, loads) | **REJECTED** — planner ignores it correctly; limit-first join-deferral rewrite is the fix | `performance-operations-feeds-measurement-2026-12-18.md` |
| **driving-table scan+sort dominates; joins are cheap per-row lookups after the limit** | **VALIDATED** — 30–96× buffer reduction, exact-multiset, planner-adopted | this artifact |

The diagnostic test is cheap and now canonized: *decompose the plan. If the driving seq scan's own hits dominate the total, the recency index serves; if join-multiplied node hits dominate, rewrite geometry first.* The capstone §3 prohibition on org-time indexes is qualified accordingly — it applies only to the multiplication-dominated shapes it was measured on.

## 4. Registered patch-program members

1. **P6c `equipment_history_events(organization_id, occurred_at desc)`** — VALIDATED-strong: exact-multiset, planner-adopted, 95.8× hits. Requires predicate-explicitness repair on `equipment/page.tsx:18` to be fully usable (the production query lacks the org predicate).
2. **P6d `equipment_assignments(organization_id, assigned_at desc)`** — VALIDATED-strong *contingent on the pagination product decision* for `equipment/page.tsx:17` (currently no LIMIT — the index only pays when a limit exists to truncate the scan). Note this is a **different index** from the portal-oriented P6b `(organization_id, contractor_id, assigned_at desc)` — the management feed has no contractor predicate. Both may coexist (narrow, write amplification measured negligible for the class in `candidate-index-validation-2026-12-18.md`), or P6b alone may serve portal while P6d serves management — access-pattern distinct.
3. **Composition note recorded:** residual post-index cost is dominated by the same per-row RLS probes (212 of 426 hits) on the truncated row set — scalar RLS and recency indexes compose multiplicatively here, same doctrine as settlements. **Open question for the pilot:** whether scalar-initplan org predicates (which become planner-visible constants) allow index access *without* explicit predicate repair — if yes, P3b's scope shrinks to enabling recency ordering rather than enabling org access per se. Not measurable on lane host (requires the pilot's scalar conversion); registered as a pilot observation item.

## 5. Effect on the capstone

`post-freeze-patch-program-synthesis-2026-12-18.md` updates:

- §2 P6 gains **P6c/P6d VALIDATED-strong** members (equipment recency pair).
- §3 prohibition on org-time recency indexes is **qualified** — applies to multiplication-dominated shapes only; the boundary doctrine is canonized.
- P3b (predicate-explicitness repair) confirmed as load-bearing for the equipment page specifically: the recency indexes measured here were validated *with* the explicit predicate the production queries lack.
- The equipment page — second-worst surface in the application — now has a complete validated remediation path: pagination decision + predicate repair + two recency indexes + scalar RLS composing multiplicatively.

## 6. Methodological note

This artifact is the lane correcting its own overgeneralization with new measurement — the org-time refutation was honest for the shapes it measured but was canonized more broadly than its evidence warranted. The boundary doctrine and the cheap diagnostic test (decompose-before-concluding) are now part of the measurement canon. Total program tally stands at **four** evidence-supported indexes: freight statement-detail (validated-strong), equipment history recency (validated-strong), equipment assignments management-recency (validated-strong, contingent on the pagination product decision), portal assignments contractor (validated-partial, scale-dependent).
