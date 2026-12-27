# Round-11 Settlement Write-Path Measurement — INSERT Enforcement + Serialized Persist Envelope

Lane: latency-optimizer (precious-durian). Artifact 11 of the round-11 series.
Completes the settlement-calculation path coverage: artifact 1 measured the CPU (calculateSettlement
pure computation), artifacts 2-9 measured read paths and RLS anatomy, artifact 10 specified FK repairs.
This artifact measures the persist leg — what it costs to WRITE a settlement statement.

## The production write shape (byte-cited)

lib/actions/settlements.ts:253 — statement INSERT (returning id); lib/actions/settlements.ts:262 — the
lines loop: **strictly serialized one-row INSERTs, each awaited in sequence**, plus per-line ancillary
ledger links, charge-event updates, deferral inserts. For the estate median statement (~31 lines):
31 sequential round trips minimum, each carrying RLS WITH CHECK enforcement (no separate check
expression — the USING qual applies per catalog inspection) plus FK enforcement triggers plus index
maintenance. Role: `lpos_runtime_management` (withDbContext actorType 'management',
lib/actions/settlements.ts:54/79/394/467 texture).

## Methodology

Exact INSERT shapes byte-copied from the production lines (reduced to constraint-valid minimal columns;
`linehaul_revenue` line type — the check constraints enforce sign/basis rules discovered during
instrumentation, themselves evidence of trigger-enforced per-row validation). Measurement role
`lpos_runtime_management` with byte-identical transaction-local GUCs vs superuser bypass control.
Envelope = 1 statement insert + 31 serialized line inserts — the production loop shape. Every iteration
rolled back: zero fixture mutation. 12 measured iterations after 2 warmup.

## Measurements (p50, ms)

| shape | management+RLS | superuser bypass | enforcement delta |
|---|---|---|---|
| per-statement INSERT | 1.095 | 0.475 | 0.620 |
| per-line INSERT | 0.946 | 0.322 | 0.624 |
| **full envelope (1+31 serialized)** | **33.74** | **11.69** | **22.06** |

## Analysis

1. **Per-insert RLS enforcement cost: ~0.62ms/row** — uniform across both table shapes. Much smaller
   than the read-path per-row genus because enforcement evaluates one row per statement execution, not
   a scan — but it is multiplicative with the serialization loop.
2. **The serialized loop is the structural amplifier**: 31 strictly-sequential inserts × (0.32ms base
   + 0.62ms enforcement) + statement + probe ≈ the full 33.7ms envelope. Enforcement overhead alone
   contributes 22ms (65%) of the write path; serialization contributes the multiplicative structure.
   Same genus as R11-L3's read serialization — but here the fix texture is different: multi-row INSERT
   batching (single statement, 31 rows in one execution) would collapse both the network round trips
   AND pay enforcement/planning once per batch instead of once per row.
3. **Settlement-path closure — the three-leg comparison** (same estate, host-calibrated):
   - CPU calculation (artifact 1): **p50 14.6µs** per statement
   - write-persist envelope (this artifact): **p50 33.7ms** per statement — **2,300x the CPU cost**
   - read-back detail envelope (artifact 1): ~41ms per render
   The settlement-calculation path's latency budget is entirely I/O-plane: computation is noise.
   Any future settlement-generation optimization targeting calculateSettlement CPU is measuring the
   wrong leg by three orders of magnitude.

## Findings registered

- **R11-L19 (write-path enforcement+serialization amplification)**: settlement persist costs ~34ms/statement
  at fixture scale, 65% of which is per-row RLS enforcement amplified by the serialized one-row-insert
  loop texture. The batching hypothesis (measurement-registered only): multi-row INSERT collapses
  per-row overhead to per-batch — upper-bound envelope approaches the bypass floor (~12ms), and further
  below it since bypass itself is serialization-dominated (11.7ms of round trips). Hypothesis NOT
  implemented — write-path semantics (per-line ancillary side effects inside the loop) require care;
  registered for the product lane.
- **R11-L20 (three-leg budget closure)**: settlement-path latency is I/O-bound end to end; CPU is
  three orders of magnitude below the persist leg. Closes the settlement-calculation measurement
  mission with a complete budget map.

## Honest bounds

- Ancillary/deferral side-effect writes inside the production loop are not replicated (estate fixture
  lines carry none) — the measured envelope is a LOWER bound on production write cost.
- The management actor's enforcement cost texture may differ from contractor (different disjunct paths
  through the actor-probe chain); only management measured since settlement generation is a
  management-plane write.
- Absolute ms host-calibrated; deltas are within-run treatment comparisons.

## Series state

Eleven artifacts, twenty bounded findings. Settlement path closed end-to-end (CPU + persist + read).
Remaining registered surface: management-role read textures, batch-insert validation measurement
(quantifying the R11-L19 hypothesis before any implementation), estate-write-path scaling.
