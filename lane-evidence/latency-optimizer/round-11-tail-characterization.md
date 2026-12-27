# Round-11 Tail-Latency Characterization — p50/p95/p99 for Capacity Planning

Lane: latency-optimizer (precious-durian). Artifact 20 of the round-11 series.
The mission specification asked for p50/p95/p99; the cost-anatomy series correctly reported p50
throughout (species isolation requires the central tendency, not the tail). This artifact supplies
the missing tail characterization — the capacity-planning input for the adjudication plane.

## Measurements (40 reps, production RLS enforcement, no policy variants)

| shape | p50 | p95 | p99/max | tail ratio p95/p50 |
|---|---|---|---|---|
| contractor detail_lines indexed | 4.73ms | 5.84ms | 6.1ms | **1.24** |
| contractor list_statements indexed | 2.88ms | 3.52ms | 3.59ms | **1.22** |
| management org-wide lines scan | 428.2ms | 979.6ms | 1,113.3ms | **2.29** |
| management statements list-100 | 26.5ms | 27.4ms | 27.6ms | **1.03** |
| management statement insert | 0.83ms | 1.65ms | 1.65ms | **1.99** |

## Findings registered

- **R11-L38 (tail behavior is shape-dependent, not uniform)**: indexed shapes have tight tails
  (1.03-1.24x p95/p50) — latency is dominated by deterministic per-row evaluation, not scheduling
  noise. The org-wide scan has a heavy tail (2.29x) — long-running CPU-bound evaluation is preemptible,
  so wall-clock variance compounds with runtime. Practical consequence: scan-path tail latency is the
  worst-case user experience AND the least predictable — the texture repair's scan improvements
  (18.7-248.5x per artifact 19) compress the tail proportionally since absolute runtime shrinks below
  preemption timescales.
- **R11-L39 (insert tail is enforcement-shaped)**: per-insert tail ratio 1.99x on a sub-millisecond
  median — the WITH CHECK enforcement path has bimodal cost (cache-warm vs cache-cold probe chain).
  Small absolute magnitude but the serial31 amplification (artifact 11) multiplies tail events across
  the envelope: at 31 inserts/statement, a 5% tail event rate means ~80% of envelopes include at least
  one tail-priced insert. Batching (artifact 12, validated 7.2x) removes the amplification structurally.

## Honest bounds

- p99 at n=40 is the max-order-statistic neighborhood, not a true 99th percentile — registered as
  approximate per the methodology note in the machine-readable companion.
- Single-statement probe context; cross-statement variance is covered by the census-scale measurements
  in artifacts 1-2.
- Host-load variance drifts absolute magnitudes across sessions (artifact 7 registration); ratios and
  tail SHAPE are the robust quantities.

## Arrangement disposition

Read-only probes rolled back; insert probes rolled back within transaction. Zero durable writes.
No policy variants — production enforcement throughout.

## Mission-spec closure note

This artifact closes the last open element of the original round-11 mission specification: part 1
(calculateSettlement p50/p95/p99) closed in artifact 1; part 2 portal query paths closed across
artifacts 2-9 with tails here. The mission's measurement surface is fully discharged at specification
granularity.
