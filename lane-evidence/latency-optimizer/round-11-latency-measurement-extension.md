# Round-11 Measurement Extension — Performance Portal, CSV Export, Depth-Contractor Envelope

Lane: latency-optimizer (precious-durian)
Extends: `round-11-settlement-portal-latency-measurement.md` (same fixture database, same discipline)
Captured: 2026-12-27 against integration tip (migration count 256), fixture `lpos_latency_round11`.
Companion evidence: `round-11-latency-measurement-extension-results.json`.

**No behavior change. Measurement only.**

## 1. Scope and method

Three remaining portal read surfaces, byte-copied verbatim and executed under the same
transaction-local contractor RLS context as the base measurement:

1. **Performance portal page** (`app/portal/performance/page.tsx` lines 17-34) — 7 query shapes,
   exercised against the P10 population which carries real depth: 5,632 score snapshots,
   123,904 metric results, 34 drivers. 15 contractors x 8 iterations = 120 samples/shape.
2. **statement.csv export** (`app/portal/statement.csv/route.ts` lines 10-12) — 3 query shapes,
   **none of which carries a LIMIT clause**. 11 contractors x 10 iterations = 110 samples/shape.
3. **Depth-carrying contractor home-envelope probes** — the one lifecycle contractor in the
   estate (`Synthetic Contractor 1 LLC`: 1 contract instance, 1 purchase schedule, 1 escrow
   account, 3 escrow transactions) x 20 iterations, closing the base measurement's
   empty-rows caveat as far as the current seed allows.

## 2. Performance portal page results

| query (byte cite) | p50 | p95 | p99 | rows |
|---|---|---|---|---|
| perf_drivers_latest (line 25-31) | **25.06 ms** | **70.45 ms** | **118.94 ms** | 1 |
| perf_metric_results (line 21-23) | 7.49 ms | 23.24 ms | 35.97 ms | 22 |
| perf_history (line 24) | 5.31 ms | 18.98 ms | 25.74 ms | 12 |
| perf_snapshot_latest (line 17-20) | 3.70 ms | 15.25 ms | 38.87 ms | 1 |
| perf_coaching (line 32) | 1.68 ms | 8.82 ms | 12.31 ms | 0 |
| perf_protected_count (line 33) | 1.22 ms | 6.27 ms | 10.39 ms | 1 |
| perf_disputes (line 34) | 1.16 ms | 3.95 ms | 8.39 ms | 0 |
| **page envelope (serialized)** | **56.37 ms** | **133.82 ms** | **202.32 ms** | — |

**Finding R11-L4 (hottest measured portal query): `perf_drivers_latest`.** Despite returning
a single row, median end-to-end 25ms. EXPLAIN ANALYZE anatomy:

- `Bitmap Heap Scan on performance_drivers d` scans **every driver row in the organization**
  (34 rows) and the RLS filter removes 33 of them per-row (`Rows Removed by Filter: 33`).
  The bitmap index condition is `organization_id` only — there is no index path supporting
  the contractor grain, so the contractor scoping happens entirely in the RLS predicate
  filter, row by row.
- The correlated `period_end = (select max(period_end) ...)` InitPlan re-scans the contractor's
  snapshot index (41 buffer hits) — correctly index-only, but additive.
- Planning time alone: **3.38ms** — the RLS-expanded query tree is expensive to plan; at these
  data volumes planning is a material fraction of total latency for every shaped query in
  this surface.
- Double RLS predicate evaluation: both `performance_score_snapshots` and `performance_drivers`
  carry 3-armed actor-type predicates evaluated per row.

At 34 drivers this is already the slowest single portal query measured anywhere in the estate;
organization driver rosters scale with fleet size, so the bitmap-scan portion grows linearly.

**Finding R11-L5 (`::text` sort-key pattern recurs):** `perf_snapshot_latest` and
`perf_history` order by `period_end::text` — the index over `(organization_id, subject_type,
contractor_id, period_type, ...)` cannot supply ordering, forcing a sort step per query
(small at current row counts, structurally unnecessary). Same pattern as the settlement list
finding in the base measurement: the `::text` cast-in-query idiom defeats index ordering
wherever it appears in an ORDER BY.

## 3. statement.csv export results

| query | p50 | p95 | p99 |
|---|---|---|---|
| csv_settlements_unbounded | 6.79 ms | 12.44 ms | 17.66 ms |
| csv_escrow_unbounded | 6.14 ms | 13.04 ms | 15.35 ms |
| csv_payments_unbounded | 9.34 ms | 19.32 ms | 22.97 ms |

**Finding R11-L6 (unbounded export scans):** none of the three export queries carries a LIMIT
(`app/portal/statement.csv/route.ts` lines 10-12). Every export reads the contractor's entire
settlement/escrow/payment history. At current estate scale (12 settlements/contractor) this is
benign; it grows linearly with contractor tenure. Mitigating fact registered honestly: the
route already carries controlled-export governance (rate/scope guard, evidence fingerprint),
so abuse amplification is bounded by the guard — but the query shapes themselves have no
ceiling. Registered as a scale watch item, not a defect at current volumes.

## 4. Depth-carrying contractor results — caveat inversion

| query (depth contractor: 1 contract/1 purchase/1 escrow acct) | p50 | rows |
|---|---|---|
| depth_purchase_payment_totals | 14.80 ms | 1 |
| depth_purchase_schedules | 11.33 ms | 1 |
| depth_escrow_balances | 8.71 ms | 1 |
| depth_assignments | 7.82 ms | 2 |
| depth_contracts | 2.83 ms | 0 |
| depth_settlements | 1.30 ms | 0 |

**Finding R11-L7 (latency floor is structural, not data-depth — the empty-rows caveat inverts):**
the depth-carrying contractor's hot join queries are *not materially faster or slower* than the
empty-rows P10 measurements (compare base measurement: payment_totals p50 10.5ms empty vs
14.8ms with 1 row; escrow_balances 7.7ms empty vs 8.7ms with 1 row). The dominant cost is the
per-query floor — RLS predicate evaluation + planning + join machinery — not row volume.
Consequence: the base measurement's registered caveat ("latencies are a lower bound") is
**weakened** — at small row counts these queries cost what they cost regardless of depth, and
the envelope analysis stands as representative for shallow-depth contractors. Depth scaling
beyond a handful of rows remains unmeasured (estate carries at most 1 purchase schedule).

## 5. Updated optimization-hypothesis register (measurement-only, nothing implemented)

1. R11-L1 freight seq-scan index — unchanged, still the top scaling defect.
2. **R11-L4: contractor-grain index on `performance_drivers`** — or preferably restructuring
   `perf_drivers_latest` so the contractor predicate is an explicit WHERE clause the planner
   can index (currently contractor scoping exists only inside the RLS predicate, invisible to
   index selection). Highest single-query leverage in the portal.
3. **R11-L5: drop `::text` casts from ORDER BY** (sort in the index's native type, cast in the
   select list) — mechanical, affects settlement list + performance snapshot/history surfaces.
4. R11-L3 serialization — unchanged; the performance page envelope (p50 56ms) is a second
   serialization-amplified surface.
5. R11-L6 export ceilings — watch item; governance guard already bounds abuse.

## 6. Verification notes

- Identical discipline to base measurement: byte-copied SQL, contractor runtime role,
  transaction-local RLS GUCs, every measurement rolled back, zero estate mutation.
- EXPLAIN ANALYZE plans for `perf_drivers_latest`, `perf_snapshot_latest`, `perf_history`,
  `csv_settlements_unbounded` in the companion JSON.
- Planning-time observation (3.4ms for the RLS-expanded driver query) is itself evidence-grade:
  measured inside EXPLAIN output, not inferred.
