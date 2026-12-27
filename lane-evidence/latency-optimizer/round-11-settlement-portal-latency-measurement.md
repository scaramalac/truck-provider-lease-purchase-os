# Round-11 Measurement — Settlement-Calculation and Portal Query-Path Latency

Lane: latency-optimizer (precious-durian)
Directive: `lane-evidence/cto/retasking-directive-round11-utilization-recovery-2026-12-26.md` — "measure latency of the settlement calculation path and the contractor portal heaviest read paths at synthetic-fleet scale. Evidence-grade measurement with byte-exact methodology registration. No optimization without measurement; no behavior change."
Captured: 2026-12-27T03:36Z against integration tip `071ab2590` (migration count 256).
Companion evidence: `round-11-latency-measurement-results.json` (full distributions + EXPLAIN ANALYZE plans).

**No behavior change. Measurement only.**

## 1. Measurement methodology (byte-exact registration)

Harness: `scripts/latency-round11-measurement.ts` (lane verification copy; not a product payload).
Fixture database: `lpos_latency_round11` — fresh database owned by migration role `lpos`, built purely
from this tree's migration chain (256/256 applied, zero already-applied), then `scripts/seed.ts`
(scale defaults: 30 performance contractors x 12 months).

Estate scale at measurement: 338 synthetic settlement statements (`SYN-P10-SETTLEMENT-%`),
10,617 settlement lines, 3,867 freight transactions, 35 contractors.

### Part A — calculateSettlement CPU latency
- Input ensemble = the exact inputs of all 338 estate statements, reconstructed by
  (a) parsing `(contractorIndex, periodLabel)` out of each persisted `source_reference`,
  (b) regenerating every deduction scalar with the verbatim deterministic key functions of
  `scripts/performance-seed.ts` lines 424-449 (`deterministicInt`/`deterministicUnitInterval`
  byte-copied), and (c) taking `grossLinehaulCents`/`accessorialPassThroughCents` magnitudes
  from the persisted estate rows themselves.
- **Exactness proof: 0/338 reconstruction failures** — recomputed `totalDeductionsCents` and
  `netSettlementCents` match the persisted estate totals for every statement. The measured
  ensemble is byte-identical in shape and value to what the estate generator computed.
- Timing: `process.hrtime.bigint()` per single invocation; timer overhead measured at
  p50 0.2us (negligible vs signal). 100 warmup rounds (JIT stabilization), then 50 measurement
  rounds over the full ensemble in fixed interleaved order = 16,900 samples.
- Environment: Node v24.15.0, win32 x64, Intel i7-1065G7 @ 1.30GHz (8 logical), portable pg16.

### Part B/C — portal query paths
- SQL byte-copied verbatim from `app/portal/page.tsx` lines 26-51 (home, 22 queries) and
  `app/portal/settlements/[id]/page.tsx` lines 12-35 (detail, 5 query shapes).
- Executed through the `lpos_runtime_contractor` role with transaction-local RLS GUCs
  (`app.organization_id`, `app.contractor_id`, `app.user_id`) identical to
  `lib/db.ts` `withDbContext` lines 51-53. Every measurement in its own rolled-back transaction.
- Interleaved iterations: list x10 per contractor (290 samples), detail x10 per statement
  over a 120-statement sample (1,200 samples/shape), home envelope x5 per contractor (145 samples).
- `EXPLAIN (ANALYZE, BUFFERS)` captured once per shape inside the same RLS context.

## 2. Part A results — calculateSettlement execution time

Per-invocation distribution over 16,900 samples (338-statement ensemble):

| metric | value |
|---|---|
| min | 7.5 us |
| **p50** | **14.6 us** |
| **p95** | **23.7 us** |
| **p99** | **54.9 us** |
| max | 2,734.6 us (single outlier; GC/platform noise) |
| mean | 17.05 us |

Per-statement median distribution: p50 14.5us, min 13.5us, max 15.6us — the per-input medians
are tightly clustered, confirming control flow is input-shape-uniform across the estate (fixed
12-candidate waterfall, no ancillary arrays, no prior deferrals in this fixture population).

Full-estate batch (all 338 statements, single pass, warm): **9.811 ms** — i.e. ~34,400
statements/second single-threaded. Settlement calculation CPU cost is **not a latency factor**
at any plausible fleet scale: even a 10,000-statement weekly batch costs ~290ms of CPU total.

Hot paths inside the measured envelope (byte citations, all in `lib/settlements.ts`):
- `calculateSettlement` entry/validation — line 127; `Object.entries(input)` validation sweep line 153.
- Waterfall candidate construction — lines 196-245 (12 `addCandidate` calls for this input shape).
- Waterfall loop `for (const candidate of candidates)` — line 247; per-candidate `lines.push(...deductionLine(...))` line 265, `waterfallProof.push` line 286.
- Recoupment ledger loop — lines 322-340 (zero iterations in this population: no prior deferrals).
- Reconciliation total sweeps — lines 343-345.

The distribution is dominated by fixed object allocation (lines array, waterfall proof rows,
deduction-line object spreads), not arithmetic. No optimization is warranted or proposed for
this path; measurement registers it as **performance-adequate by two orders of magnitude**.

## 3. Part B results — settlement-statement list/detail query paths

### portal list (home settlement list, `app/portal/page.tsx` line 29 — `order by period_end desc limit 52`)

| metric | value |
|---|---|
| p50 | 7.37 ms |
| p95 | 12.10 ms |
| p99 | 16.04 ms |
| rows | 12 |

EXPLAIN ANALYZE: Index Scan on `settlement_statements_contractor_period_idx` — **index-covered**,
but note the sort key: `Sort Key: ((period_end)::text) DESC` — the ordering is over the
`::text` cast, so the index cannot supply ordering; a quicksort step is always present
(negligible at 12-52 rows/contractor, but the cast also means the index ordering is dead weight).

### portal detail (`app/portal/settlements/[id]/page.tsx` lines 12-35), per query shape

| query | p50 | p95 | p99 | rows |
|---|---|---|---|---|
| statement row (line 12) | 4.22 ms | 8.45 ms | 11.24 ms | 1 |
| **settlement lines (line 14)** | **21.78 ms** | **35.44 ms** | **49.15 ms** | 31 |
| **freight transactions (line 15)** | **6.59 ms** | **12.16 ms** | **16.62 ms** | 12 |
| originated floor deferrals (line 16) | 5.68 ms | 11.20 ms | 18.06 ms | 0 |
| floor recoupments (line 23) | 2.68 ms | 5.37 ms | 7.85 ms | 0 |

Detail-page data envelope (5 queries, serialized as in the page): p50 ~41ms summed.

**Finding R11-L1 (index gap, evidence-grade): the freight detail query is a full sequential scan.**
EXPLAIN ANALYZE verbatim:

```
Seq Scan on freight_transactions  (cost=0.00..4191.84 rows=11 width=137) (actual time=1.421..2.504 rows=10 loops=1)
  Filter: ((settlement_statement_id = ...) AND (organization_id = ...) AND (...RLS...))
  Rows Removed by Filter: 3857
  Buffers: shared hit=248
```

There is **no index on `freight_transactions(settlement_statement_id)`** (nor a composite with
organization_id). At the current synthetic scale (3,867 rows) this costs ~2.5ms execution and
248 buffer hits per detail-page render; cost grows linearly with total fleet freight volume —
every contractor's detail page scans every other contractor's freight. This is the single
largest scaling defect measured in the portal read paths. Byte citation:
`app/portal/settlements/[id]/page.tsx` line 15.

**Finding R11-L2 (RLS predicate cost dominates simple lookups).** Even the index-covered
`settlement_lines` scan (`settlement_lines_statement_idx`, line-14 query) executes at ~10ms
for 33 rows / 113 buffer hits. The plan shows why: the RLS filter carries a hashed SubPlan
over `settlement_statements` per contractor that itself takes ~5.8ms to evaluate
(`contractor_visible(contractor_id)` + `app_current_contractor_id()` GUC functions evaluated
per row, SQL-stable functions not inlined into the scan). Structure: RLS predicate evaluation
— not data volume — dominates execution time of the small hot-path lookups on this build.
`contractor_visible` definition: `db/migrations/0027_backup_search_path_hardening.sql` lines 5-13.

## 4. Part C results — portal home page heaviest read path

The home page (`app/portal/page.tsx`) executes **22 queries strictly sequentially** in render
order (lines 26-44 batch one, lines 49-51 batch two) — every query's full latency adds to the
envelope because each `await` blocks the next.

**Whole-envelope (22 queries, one contractor render): p50 85.1ms, p95 154.1ms, p99 209.3ms.**

Per-query p50 ranking, top contributors:

| query | p50 ms | notes |
|---|---|---|
| home_purchase_payment_totals (line 34) | 10.52 | 3-way join + group |
| home_purchase_installment_adjustments (line 35) | 9.57 | 3-way join + filtered aggregate |
| home_assignments (line 27) | 9.39 | equipment join |
| home_settlements (line 29) | 8.98 | same shape as list finding above |
| home_purchase_schedules (line 33) | 7.99 | 2-way join |
| home_escrow_balances (line 32) | 7.69 | join + grouped sum |
| home_service_catalog (line 43) | 2.87 | org-wide catalog, left join |
| remainder (16 queries) | ~1.1-2.0 each | simple contractor-scoped lookups |

**Honest scale caveat (registered, not hidden):** the synthetic performance-fleet contractors
carry settlements/freight but zero escrow, purchase, contract, and compliance rows — the six
hottest home queries measured near-empty result sets (rows=0). Their absolute latencies here are
a *lower bound*; the structural findings (serialization, per-query floor, seq scan) are
scale-independent. A load-bearing measurement of those join shapes requires an estate carrying
purchase/escrow depth, which the current seed does not generate for the P10 population.

**Finding R11-L3 (serialization amplification):** even at lower-bound per-query costs, the
22-query serial envelope yields p50 85ms before any rendering, network, or React cost.
The structural cost driver is `await`-serialization in `app/portal/page.tsx` lines 26-51, not
any individual query. Parallelization or batching is the highest-leverage optimization
hypothesis — registered as hypothesis only; no behavior change per directive.

## 5. Verification and limitations

- Exactness proof: 0/338 input-reconstruction failures (Part A ensemble is the estate, not a proxy).
- All query timing on a single warm portable-postgres16 instance on the measurement host;
  absolute milliseconds are host-calibrated (Windows portable pg, no production tuning) —
  cross-query *relative* structure and plan shapes are the portable evidence.
- RLS context byte-identical to runtime (`lib/db.ts` lines 47-68 pattern); actor verified as
  contractor lane. Every measurement rolled back — zero estate mutation.
- Timer overhead p50 0.2us vs smallest measured query ~1ms and CPU p50 14.6us — noise floor
  is 1-2 orders below signal everywhere.
- Full distributions and all six EXPLAIN ANALYZE plans: `round-11-latency-measurement-results.json`.

## 6. Forward hypotheses (measurement-registered, NOT implemented)

1. **R11-L1 repair**: composite index on `freight_transactions(organization_id, settlement_statement_id)` —
   converts the detail freight lookup from O(table) seq scan to index-only-shaped lookup.
   Migration-carrying change; requires the standard migration governance path.
2. **R11-L3 repair**: query parallelization (`Promise.all`) or batch consolidation in
   `app/portal/page.tsx` — up to ~5-10x envelope improvement at current per-query costs.
3. **R11-L2 watch**: RLS subplan/predicate overhead is the per-query latency floor; any future
   predicate simplification (e.g. stable-function inlining, subplan elimination) multiplies
   across every portal query. Registered as watch item, not a proposal — correctness and
   security posture of RLS predicates is outside this lane's authority.
