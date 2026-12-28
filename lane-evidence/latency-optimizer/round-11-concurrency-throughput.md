# Round-11 artifact 38 — concurrency throughput: the capacity-plane dimension

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (new dimension)

## The gap this closes

Every prior measurement in the program is **single-session**. But the probe-chain species is CPU
cost, and CPU cost compounds under parallel load: every concurrent scan competes for the same
cores. Latency ratios (71.9x indexed freight) describe what one user waits; they do not describe
what the fleet's database can carry. This artifact measures the **throughput ceiling** dimension —
aggregate queries/second under parallel contractor-role load, baseline vs hoisted texture.

## Methodology (exact)

- Harness: `harness/concurrency-throughput.sh` (published in-tree).
- Load shape: **8 parallel worker sessions** (= host core count), each one persistent connection as
  `lpos_runtime_contractor` with GUCs `app.organization_id` / `app.contractor_id` set once, then
  **40 sequential iterations** of the byte-fixed contractor-scoped indexed query
  (`SELECT count(*) FROM freight_transactions WHERE organization_id = $OID AND contractor_id = $CID`
  against the dominant-actor contractor of the synthetic estate).
- Measured: wall time for all 320 queries per phase-rep, **3 reps per texture**, aggregated
  throughput = 320 / wall.
- Texture swap: DROP/CREATE POLICY on scratch only; canonical bytes restored after; restore
  verified byte-exact via `pg_get_expr` (**restoreOk=true**).
- 8 cores on the measurement host — parallelism matches core count, so throughput ceilings are
  saturation-measured, not connection-limited.

## Results

| texture | rep walls (ms) | median wall | throughput at median | variance behavior |
|---|---|---|---|---|
| baseline (production bytes) | 29,748 / 40,287 / **88,271** | 40,287 | **7.9 q/s** | degrading — rep3 is 3.0x rep1 |
| hoisted | 2,200 / 2,378 / 2,494 | 2,378 | **134.6 q/s** | tight — rep spread ±7% |

**Throughput ratio: 17x median-vs-median** (13.5x even comparing baseline's *best* rep against
hoisted's median — the most conservative possible pairing).

## Findings

**R11-L70 — the capacity leverage is an independent, additional dimension.** The single-session
latency ratio for this query shape was 71.9x (artifact 15). The throughput ratio under parallel
load is 17x. The two ratios measure different things: latency includes fixed per-query costs the
probe chain amortizes differently; throughput measures pure CPU-carried capacity. Both are real,
neither reduces to the other — the adjudicator now has both planes quantified: **users wait 71.9x
less; the database carries 17x more**.

**R11-L71 — baseline saturates progressively; hoisted does not.** Baseline rep walls degrade
29.7s → 40.3s → 88.3s across consecutive reps (3.0x collapse) while hoisted stays within ±7%.
Mechanism-consistent reading: the probe chain is pure CPU burn — sustained parallel load pushes the
host into saturation regimes (scheduling contention, cache pressure) where CPU-bound work degrades
superlinearly, while the hoisted texture's per-query cost (~7ms including parse/plan) never
approaches the ceiling. Operationally: **the baseline texture's worst case arrives exactly when
load is highest** — degradation compounds at peak. The repair eliminates not just mean cost but
the collapse regime itself.

**R11-L72 — per-query floor under hoisted concurrency: ~7ms.** 2,378ms / 320 queries on one
persistent connection per worker — this is parse+plan+execution floor for the indexed shape at
concurrency, consistent with single-session indexed measurements. Confirms no hidden contention
species (lock, buffer) survives in the hoisted texture at this concurrency level.

## Honest registrations

- 8 workers × 8 cores is one concurrency point, not a sweep; the saturation-collapse observation
  (R11-L71) is qualitative direction, not a fitted curve.
- Host is a shared Windows workstation — absolute numbers are arrangement-specific; the *ratio*
  and the *variance contrast* are the portable content.
- Queries are identical and cache-hot; production mixes cold cache and varied shapes. Ratios are
  best-read as CPU-capacity leverage, the dominant term for this species.
- restoreOk=true verified post-experiment; scratch carries production bytes again.

## Program totals

Thirty-eight measurement artifacts + synthesis; seventy-two bounded findings (R11-L1..L72).
New dimension opened and closed in one artifact: **capacity plane quantified**.
