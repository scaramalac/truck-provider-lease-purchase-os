# Round-11 Structural Ceilings: RLS Cost Isolation + Serialization Amplification Ceiling

Lane: latency-optimizer (precious-durian). Artifact 6 of the round-11 series.
Predecessors: base measurement, extension, scaling slope, repair validation/write-path findings, FK census.

## Why this measurement exists

R11-L2 (RLS predicate cost floor) and R11-L3 (serialization amplification) were registered as bounded
qualitative findings. Both hypotheses about optimization leverage depend on their quantification:
- if RLS cost is small, index repair dominates the leverage ranking
- if serialization amplification is latency-bound (i.e. queries wait on I/O), parallelization is high-leverage;
  if CPU-bound, parallelization is structurally capped and the leverage inverts toward CPU-cost reduction

Both experiments run on the lane scratch estate (256-migration chain + SYN-SCALE scaling fixture rows —
absolute values inflated vs the base measurement by design; treatment deltas on identical fixture state
are the internally valid measurements).

## Experiment A — RLS cost isolation (superuser control)

Methodology: identical SQL through `lpos_runtime_contractor` with byte-identical transaction-local GUCs
vs `postgres` superuser (`rolbypassrls=true` — zero predicate evaluation). FORCE ROW LEVEL SECURITY
verified on all target tables, so superuser is the only zero-RLS execution shape. 15 measured iterations
after 3 warmup, treatments interleaved per iteration.

| query shape | rows | RLS p50 | bypass p50 | delta |
|---|---|---|---|---|
| detail_lines indexed (~30 rows) | 30 | 24.1ms | 1.9ms | **22.2ms** |
| list_statements indexed (12 rows) | 12 | 12.9ms | 1.7ms | **11.2ms** |
| org-wide settlement_lines count scan | 10,617 scanned | 2065.2ms | 4.6ms | **2060.5ms (445x)** |
| org-wide freight count scan | 153,557 scanned | 23,685.6ms | 351.0ms | **23,334.6ms (67x)** |

### Decomposition (derived, honestly labeled)

- **Per-row RLS predicate evaluation cost: ~150-200µs/row** at this host calibration
  (2060ms/10.6k rows = 194µs; 23,335ms/153.5k rows = 152µs — consistent across two independent row scales).
  This REVISES the R11-L2 bound upward: the earlier ~60-70µs/row estimate was understated ~2-3x.
- **Fixed per-query RLS overhead: ~10ms** — visible in the small indexed queries where row counts are
  trivial: the 12-row query still pays an 11.2ms delta. Composition hypothesis (not separately isolated):
  RLS-expanded re-planning per simple-protocol query + hashed-subplan initiation. No prepared statements
  exist in the portal path, so this cost is paid in full on every render.
- Consequence: **RLS overhead dominates small-query latency by an order of magnitude** (24.1ms vs 1.9ms
  for the same 30-row indexed result) — the indexed-access path is already near-optimal; the latency is
  almost entirely policy evaluation.

## Experiment B — serialization amplification ceiling

The 22-query portal home envelope (byte-copied SQL, production render order), measured in three shapes,
interleaved per iteration over 8 iterations × 8 contractors:

| shape | p50 | p95 | vs serial |
|---|---|---|---|
| serial (production shape — strict await, single connection) | 224.2ms | 486.4ms | 1.0x |
| parallel-22 (every query on its own connection, fully concurrent) | 133.8ms | 314.3ms | **1.68x** |
| bounded-4 (batches of 4 concurrent connections) | 237.5ms | 439.0ms | **0.94x — no gain** |

### The structural inversion

Naive serialization analysis predicts parallelization leverage approaching the query count (22x) for
latency-bound workloads. The measured ceiling is **1.68x at full unbounded parallelism and ZERO at
bounded-4 parallelism**. This is the signature of a CPU-bound workload: 22 concurrent backends saturate
server CPU because per-query cost is dominated by RLS predicate evaluation and re-planning — computation,
not I/O wait. Parallelizing CPU-bound work across connections cannot create CPU.

**R11-L3 is therefore inverted in priority**: parallelization of the portal home queries is LOW-leverage.
The envelope cannot be meaningfully reduced by concurrency; it can only be reduced by reducing per-query
CPU cost — which Experiment A attributes overwhelmingly to RLS policy evaluation (~10ms fixed + ~150-200µs/row).

## Findings registered

- **R11-L11 (RLS cost quantified)**: per-row RLS predicate cost ~150-200µs/row; fixed per-query RLS
  overhead ~10ms at this host calibration. The RLS evaluation plane — not index coverage — is the dominant
  latency term of every contractor-portal query measured. Org-wide scans under contractor RLS are
  operationally infeasible (23.7s for a count over the 153k-row fixture table).
- **R11-L12 (parallelization ceiling measured)**: serialization amplification is real but CPU-bound;
  parallelization ceiling 1.68x unbounded, ~1.0x at realistic pool sizes. R11-L3 hypothesis DEPRIORITIZED
  by measurement. The leverage ranking across all round-11 findings is now measurement-ordered:
  1. RLS policy-evaluation cost reduction (R11-L11 — dominant everywhere)
  2. freight detail seq-scan index repair (R11-L1 — 30.7x validated, but only on that path)
  3. planning-cost reduction (prepared statements / plan caching — hypothesis, unmeasured isolation)
  4. parallelization (R11-L3 — measured ceiling 1.68x, structurally capped)
- **Honest bounds**: absolute values host-calibrated and inflated by the scaling fixture; the per-row
  slope and fixed overhead are fixture-state-independent treatment deltas. The 445x count-scan
  amplification is a contractor-scoped worst case (few visible rows in a large scanned set) — management
  role policies would differ; not measured here.

## Hypotheses (measurement-registered only — no behavior change per directive)

- The dominant repair shape for R11-L11 is policy-texture: whether `contractor_visible()` (SQL-stable,
  non-inlined, hashed-subplan) can be restructured so the contractor scoping becomes index-visible —
  the same structural defect measured as R11-L4 in the performance portal. One repair genus covers both.
- Planning-cost isolation (prepared-statement control) is the natural next measurement: it would split
  the ~10ms fixed overhead into planning vs execution-init components, sizing the plan-caching hypothesis
  that this measurement cannot yet rank precisely.
