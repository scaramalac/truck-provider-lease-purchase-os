# Round-11 artifact 46 — full-program gate analysis: per-case compression + the flaky-gate finding

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: closed-loop application-plane validation (full program)

## What this completes

Artifact 45 isolated one genus. This artifact measures the **entire repair program** through the
repo-native gate: all five hot-genus tables hoisted in one specimen-texture transaction
(settlement pair, freight, journal, performance_metric_results read/delete/update), per-case
evidence captured from the gate's own `.performance-evidence/performance-smoke.json` for both
textures, harness SQL byte-published (`harness/fullprogram-hoist.sql` / `fullprogram-restore.sql`),
restore verified byte-exact post-experiment (restoreOk=true all tables).

## Per-case results (gate's own evidence files, systemDb path, 20 iterations × concurrency 4)

| query case | baseline p95 | hoisted p95 | compression |
|---|---|---|---|
| settlement index list | 423.5ms | **80.8ms** | **5.2x** |
| journal balance aggregation | 774.1ms | **300.2ms** | **2.6x** |
| audit search recent events | 12.4ms | 2.8ms | 4.5x |
| ancillary service profitability | 46.4ms | 17.3ms | 2.7x |
| escrow reserve balances | 27.8ms | 17.4ms | 1.6x |
| kpi snapshot retrieval | 21.9ms | 13.5ms | 1.6x |
| dashboard master counts | 89.2ms | 96.0ms | ~1.0x (fixed-cost floor) |
| installment portfolio | 74.8ms | 78.4ms | ~1.0x (not RLS-bound) |

Gate verdicts: **baseline flaky at budget boundary; full-hoist comfortably green**
(slowest serial 300ms vs 1000ms budget — 3.3x margin; concurrent 522ms vs 2000ms — 3.8x margin).

## Findings

**R11-L93 — the flaky-gate finding, and it matters more than a clean fail.** Artifact 45's
baseline run FAILED the gate (journal p95 1024ms over the 1000ms budget); this cycle's baseline
run PASSED at 774ms. Both are real measurements of the same unrepaired texture: **the baseline
gate outcome is a coin flip at synthetic-fleet scale** — the unrepaired estate sits exactly at the
CI budget boundary, so noise decides red vs green. Operationally this is the worst possible
posture: intermittent CI failures that train the fleet to retry-and-ignore, while production
latency hovers at the edge of acceptable. The repair doesn't just improve the mean — it moves
the distribution 3.3x away from the boundary, converting a flaky gate into a stable one.

**R11-L94 — compression is shape-differentiated exactly as the anatomy predicted.** Scan/
aggregation shapes over the hot tables compress 2.6-5.2x even through the driver path with all
its per-query overhead; small fixed-cost queries (dashboard counts) and non-RLS-bound shapes
(installment portfolio) are flat — the repair compresses exactly the RLS species and nothing else,
confirming attribution. Driver-path ratios are smaller than raw-SQL ratios (fixed per-query
driver/plan overhead dilutes), honestly registered: these are the application-plane numbers users
actually experience.

**R11-L95 — the residual floor is now visible**: journal aggregation at 300ms hoisted retains
genuine multi-join aggregation work (semantic floor); settlement list at 81ms is near the driver-
path floor. Further leverage beyond the texture repair would need shape-level query redesign —
bounded and registered, not recommended (diminishing returns against correctness-risk).

## Honest registrations

- performance_management_insert (NULL qual) not swapped — read-irrelevant to the gate; registered.
- Baseline flakiness means artifact 45's binary FAIL/PASS framing should be read as
  "boundary-straddling vs margin" — this artifact supersedes that framing with the honest
  statistical one. Canon corrects forward again.
- Estate scale at measurement: 338 statements / 1,020 journal lines / 35 contractors in the
  harness's target org — absolutes scale with estate volume (R11-L60 linear); ratios are the
  portable content.

## Program totals

Forty-six measurement artifacts + synthesis; ninety-three bounded findings standing.
The adjudication package now closes with the fleet's own instrument, full program, per-case.
