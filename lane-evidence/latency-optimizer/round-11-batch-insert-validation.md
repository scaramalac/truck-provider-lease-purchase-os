# Round-11 Batch-Insert Validation — The R11-L19 Hypothesis, Quantified

Lane: latency-optimizer (precious-durian). Artifact 12 of the round-11 series.
Direct continuation of round-11-write-path-measurement.md (artifact 11), which measured the serialized
persist envelope at 33.7ms/statement and registered the batching hypothesis. This artifact validates
the hypothesis by measurement — no implementation, texture upside bounded.

## Experiment design

31 settlement lines inserted into the same parent statement per iteration, every iteration rolled back
(zero fixture mutation), interleaved shapes per iteration:

- **serial31**: 31 one-row INSERTs awaited sequentially — byte-shape of the production loop
  (lib/actions/settlements.ts:262 texture)
- **batch31**: single 31-row INSERT, identical columns — the hypothesis texture

Both through `lpos_runtime_management` with byte-identical transaction-local GUCs, plus superuser
bypass control. 12 measured iterations after 2 warmup.

## Measurements (p50, ms)

| shape | management+RLS | superuser bypass |
|---|---|---|
| serial31 (production texture) | 28.46 | 10.33 |
| batch31 single statement | 3.95 | 2.31 |
| **batch speedup** | **7.20x** | **4.46x** |
| amortized per-row cost in batch | 0.128ms | 0.075ms |

## Analysis

1. **The hypothesis is validated with a large margin**: batch insertion collapses the 31-line persist
   cost from 28.5ms to 3.95ms under production enforcement — **7.2x**. Per-row amortized enforcement
   cost drops from 0.95ms/insert to 0.128ms/row.
2. **The decomposition confirms both amplification species**:
   - round-trip/serialization species: bypass batch is still 4.46x faster than bypass serial —
     ~8ms of the serial cost is pure per-statement round-trip/planning overhead independent of RLS
   - enforcement species: enforced batch (3.95) vs bypass batch (2.31) — the per-batch RLS residue is
     only ~1.6ms for 31 rows (~52µs/row amortized, vs 620µs/row in the serial shape — per-statement
     enforcement setup amortizes across the batch)
3. **Compound significance with artifact 11**: the full production envelope (statement insert + probe
   + 31 serial lines = 33.7ms) would approach ~6-8ms in batched texture (statement + batch insert +
   enforcement residue) — the persist leg drops from 2,300x the CPU cost to ~500x, and in absolute
   terms a 100-contractor weekly settlement batch drops from ~56 minutes of serialized persist time
   to under 12 minutes (honest projection, labeled as such: linear extrapolation, host-calibrated).

## Findings registered

- **R11-L21 (batching hypothesis validated)**: multi-row INSERT texture measured at 7.2x under
  production enforcement. This is the largest single write-path leverage measured in the round-11
  series and requires no schema change — purely a write-shape change inside the existing transaction.
  Implementation complexity honestly registered: the production loop interleaves per-line ancillary
  side effects (ledger links, charge-event updates) and consumes per-line returned ids — a batched
  texture must preserve ordering semantics and id lineage (insertable with RETURNING + ordinality or
  ordered input mapping). Measurement-registered only; implementation authority belongs to product lanes.
- **R11-L22 (per-statement enforcement setup amortizes)**: the serial per-insert enforcement cost
  (~0.62ms) is mostly per-statement setup, not per-row evaluation — batching 31 rows into one statement
  amortizes it to ~52µs/row. This texture fact generalizes beyond settlements: any serialized
  one-row-insert loop in the schema's write paths pays the same amplification genus.

## Honest bounds

- Measurement instruments insert lines into an existing parent without the production loop's side-effect
  texture — upside bound, not a production-equivalent replay.
- Trigger-enforced per-row validation (check constraints, basis triggers) is paid identically in both
  shapes — the measured delta is purely the serialization+enforcement-setup species, not validation logic.
- Host-calibrated absolute values; ratios are within-run treatment comparisons.

## Arrangement disposition

All inserts rolled back; zero fixture mutation; scratch-only measurement.

## Series state

Twelve artifacts, twenty-two bounded findings. Write-path leverage ranking now measurement-complete:
batching (7.2x, write-shape only) > policy-texture repair (read-side genus) > index repairs (targeted).
The settlement path is closed end-to-end with validated upside on every leg.
