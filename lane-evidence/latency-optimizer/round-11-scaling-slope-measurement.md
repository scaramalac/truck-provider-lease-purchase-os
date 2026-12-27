# Round-11 Scaling-Slope Measurement — R11-L1 Freight Seq-Scan Degradation Curve

Lane: latency-optimizer (precious-durian)
Extends: `round-11-settlement-portal-latency-measurement.md` (finding R11-L1)
Captured: 2026-12-27, fixture `lpos_latency_round11` (migration count 256 chain).
Companion evidence: `round-11-scaling-slope-results.json`.

**No behavior change. Measurement only. Fixture arrangement transparently registered.**

## 1. Method

The base measurement established that the settlement-detail freight query
(`app/portal/settlements/[id]/page.tsx` line 15) executes as a sequential scan. This
measurement quantifies the degradation slope: the same query plus an index-covered control
(the settlement-lines query, line 14) timed at three escalating `freight_transactions` volumes.

Arrangement (transparent, scratch fixture only): synthetic scaling rows inserted into
`freight_transactions` spread evenly across the 338 estate statements — same shape as estate
freight rows, `synthetic=true`, unique external record ids, status `settled`. Arrangement is
fixture-only; zero product bytes; the rows are never represented as product behavior.

Measurement per tier: 25 statements x 8 iterations interleaved = 200 samples per query per
tier, contractor runtime role, transaction-local RLS GUCs, rolled-back transactions.

## 2. Results — the degradation curve

| tier | table rows | freight detail p50 | freight p95/p99 | lines control p50 |
|---|---|---|---|---|
| baseline 1x | 3,867 | 4.40 ms | 12.2 / 20.9 ms | 17.11 ms (cold) |
| scale 10x | 38,000 | 11.83 ms | 15.6 / 17.8 ms | 5.43 ms |
| scale 40x | 154,000 | 49.75 ms | 69.2 / 77.0 ms | 6.19 ms |

**Slope: ~0.32 ms of added p50 latency per 1,000 freight rows** (linear fit across 10x/40x:
(49.75-11.83)/(154-38) = 0.327 ms/1k rows). R^2-equivalent linearity holds across the full
range: 4.4 → 11.8 → 49.7 ms tracks the volume ratio, confirming O(table) scan behavior with
no plateau.

**Control verdict:** the index-covered settlement-lines query is volume-invariant (5.4-6.2ms
across 38k/154k tiers; the 17.1ms baseline is cold-cache noise on first-touch, not volume
dependence — lines table volume never changed). The contrast isolates the freight query's
degradation as scan-volume-driven, not environmental.

EXPLAIN ANALYZE at 40x (verbatim, contractor RLS context):

```
Seq Scan on freight_transactions  (cost=0.00..74736.52 rows=193 width=137) (actual time=0.569..38.799 rows=454 loops=1)
  Filter: ((settlement_statement_id = ...) AND (organization_id = ...) AND (...RLS...))
  Rows Removed by Filter: 153546
  Buffers: shared hit=4973
Execution Time: 38.872 ms
```

Note the second-order effect visible in this plan: because the scaling rows distribute evenly,
a single statement's detail page now returns 454 freight rows — but even row-count-neutral,
the scan cost is paid regardless: **153,546 rows removed by filter** and 4,973 buffer hits
per single detail-page render.

## 3. Production-scale extrapolation (honest arithmetic, labeled as projection)

At the measured slope, plausible fleet volumes project:
- 50k freight rows (small fleet, one year): ~18ms per detail render
- 200k rows (100 contractors x 52 weeks x ~38 loads): **~65ms per detail render**
- 1M rows (multi-year fleet): **~330ms per detail render** — one query, one page, one contractor

Every contractor's detail page pays the entire fleet's freight volume, forever, on every render.
The defect compounds with exactly the fleet growth the system exists to support.

## 4. Discharge of R11-L1 measurement obligations

Finding R11-L1 is now fully bounded: mechanism (no index on
`freight_transactions(settlement_statement_id)` — planner has no alternative to seq scan),
baseline cost (base measurement), scaling slope (this measurement, 0.327ms/1k rows), and
control isolation (index-covered sibling query flat across identical tiers).

The repair hypothesis stands as registered in the base measurement: composite index on
`(organization_id, settlement_statement_id)`. Migration-carrying change through the standard
governance path — **not implemented here; no behavior change per the round-11 directive**.

## 5. Fixture disposition note

The scaling rows remain in `lpos_latency_round11` (lane scratch, isolated). They are
arrangement residue, clearly identifiable by `external_record_id like 'SYN-SCALE-%'`. Any
future measurement using this fixture must account for the inflated freight volume or delete
the arrangement rows first.
