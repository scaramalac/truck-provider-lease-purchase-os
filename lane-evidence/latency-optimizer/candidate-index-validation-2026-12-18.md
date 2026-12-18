# Candidate-index validation — freight VALIDATED-strong; assignments validated-partial with scale-dependent magnitude and a dominant-cost correction

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product/database surfaces frozen; measurements on disposable clones (all dropped and verified gone); source scratch never mutated
**Depends on:** `settlement-detail-writepath-measurement-2026-12-18.md` (P1 #7), `portal-dashboard-measurement-2026-12-18.md` (P1 #8b), `post-freeze-patch-program-synthesis-2026-12-18.md` (P6)

## 1. Why this measurement existed

The capstone's P6 carried two evidence-supported indexes justified by access-shape logic — but neither candidate had ever been experimentally measured. Lane evidence standards require candidate validation before "evidence-supported" is more than a hypothesis. Both candidates now measured before/after in scaled disposable clones with exact production query texts, runtime actors, interleaved medians, plan capture, and order-insensitive row-equivalence.

**Method:** clone per fixture generation; non-internal triggers dropped inside clones only; freight scaled to **63,017 rows** (59,150 generated across 338 statements); assignments scaled to **53,070 rows** (45,000 generated — required dropping the `no_overlapping_equipment_assignments` exclusion constraint inside the clone, see §4 caveat). Runtime actors via `set session authorization` per the escrow-measurement pitfall canon. Row-equivalence by order-insensitive multiset hash (the freight query's `order by freight_date` is tie-non-total, so ordering-sensitive comparison is invalid — same defect class as compliance/backtest).

## 2. Freight index `(organization_id, settlement_statement_id, freight_date)` — VALIDATED-strong

Exact production query `settlements/[id]/page.tsx:15`, runtime management actor, subject statement carrying 188 rows:

| | plan | median | hits |
|---|---|---:|---:|
| BEFORE | **Seq Scan** freight_transactions | 124–398ms (noisy) | **2,089** |
| AFTER | **Index Scan via candidate** (planner-adopted) | 75.6ms | **558** |

- **Row-equivalence: EXACT-multiset** (hash `b0a890856d9b79e8` both phases, 188 rows).
- Hits reduction 2,089→558 (~3.7×) is deterministic buffer evidence, immune to host timing noise. The residual 558 ≈ 3 hits/row × 188 rows (heap fetch + 2-probe management RLS rate) — cost is now proportional to **rows-per-statement** rather than **total table size**, which is the structural win: scan breadth elimination is scale-independent logic.
- **Write amplification: none measurable.** Vacuum-controlled alternating 5k-row batch inserts: with-index 2,313/3,203/2,033ms vs without 2,571/2,609/1,940ms — fully overlapping noise. The narrow 3-column index costs nothing detectable at batch scale.
- **Verdict: confirmed evidence-supported, strongest index finding in the lane.** Land post-freeze with confidence; production EXPLAIN validation still required per capstone cloud gate but outcome is not in doubt.

## 3. Assignments index `(organization_id, contractor_id, assigned_at desc)` — validated-PARTIAL, with a dominant-cost correction

Exact production query `portal/page.tsx:27`, runtime contractor actor:

| scale | | driving-scan hits | total hits | notes |
|---|---|---:|---:|---|
| 8,070 rows (production-shaped) | BEFORE seq scan | 666 | 687 | scan dominates |
| | AFTER bitmap via candidate | 641 | 670 | **marginal** |
| 53,070 rows (scaled) | BEFORE seq scan | 3,875 | 34,437 | memoize probe dominates |
| | AFTER bitmap via candidate | 3,643 | 22,689 | scan ~flat, probe side improved |

**Row-equivalence: EXACT-multiset in both tests** (`1f33e19a5a8335d4` / `1a410157370d2d0b`). Planner adopts the index in both. But the hits reduction on the driving scan is marginal at fixture scale, for a structural reason: **bitmap heap scans touch every page containing any matching row**, and a contractor's rows are scattered uniformly through the heap (realistic — production insert order interleaves contractors). Page-touch math: at 230 matches in 660 pages, expected distinct pages ≈ 200 — barely better than scanning all 660. The benefit only materializes when the table outgrows the scatter: at production scale (100k+ rows / 8k+ pages), the same 230 rows touch ~230 pages vs ~8,200 — a projected ~30×+ page reduction. **The index pays at scale, but the magnitude is genuinely scale-dependent and could not be demonstrated at fixture scale.**

**The dominant-cost correction (the more important finding):** at scale, the driving scan was never the main cost — the **per-unit `equipment_units` contractor-RLS EXISTS probe** dominates (Memoize subtree 19,046–30,562 of 22,689–34,437 total hits). Each joined unit re-probes `equipment_assignments` through the contractor-policy EXISTS path. The candidate index partially serves those probes (the BitmapAnd in the AFTER plan) — which is where most of its measured benefit actually comes from. This is independent corroboration of the scalar-RLS primacy thesis on yet another surface: even the portal's worst query is RLS-probe-dominated at scale, not scan-dominated.

**Verdict revised:** the assignments index is downgraded from "evidence-supported" to **evidence-supported hypothesis with planner adoption confirmed** — justified on access-shape logic, exactness, and zero observed downside, but benefit magnitude is scale-dependent and partially derivative of RLS-probe service. It remains in the ladder (P6) but strictly behind the freight index, and the production-scale EXPLAIN validation gate is load-bearing for it. If the scalar-RLS pilot lands first, re-measure: the probe-service benefit changes character entirely when per-row policy cost collapses.

## 4. Fixture-generation canon additions

1. **Exclusion constraints are load-bearing for fixture shape.** Overlapping same-unit assignments are physically impossible in production; generating them (required dropping the constraint in-clone) inflates per-unit probe fan-out and distorts scaled measurements. Future assignment-surface fixtures should space non-overlapping windows instead.
2. **Round-robin contractor distribution destroys insertion-order locality** — pessimistic for bitmap-scan measurements (production rows cluster in time windows). Direction of distortion is conservative (understates index benefit), so conclusions drawing positive evidence remain safe.
3. **Ordering-sensitive row-hashes are invalid for tie-non-total orderings** — order-insensitive multiset hashing is mandatory for equivalence evidence on such queries.

## 5. Effect on the capstone ladder

`post-freeze-patch-program-synthesis-2026-12-18.md` P6 is now split by evidence strength:

- **P6a freight (org, statement, freight_date): VALIDATED-strong** — exact-multiset, planner-adopted, deterministic 3.7× hits reduction converting table-size-scaling to rows-per-statement-scaling, no measurable write amplification.
- **P6b assignments (org, contractor, assigned_at desc): validated-partial** — exact-multiset, planner-adopted, scale-dependent magnitude, benefit partially derivative of RLS-probe service; production-scale validation load-bearing; ordering relative to P1 matters.
