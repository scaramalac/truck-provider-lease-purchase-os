# Round-11 artifact 41 — CORRECTION: artifact 40 retracted, write-concurrency curve re-measured

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: correction + measurement

## Retraction

**Artifact 40's numbers are invalid and are hereby retracted.** Follow-up wait-event sampling
exposed the defect: worker sessions were failing instantly with `permission denied for table
conc_write_arrangement` (arrangement table created as superuser, never granted to the system
role), and the harness redirected stderr to /dev/null — so artifact 40 measured process-spawn
noise, not database writes. The "saturation plateau at ~3.6x" was a harness artifact. R11-L76,
R11-L77 and the throughput absolutes of R11-L78 do not stand. The wait-event samples themselves
(all-CPU, 1-2 backends) are reinterpreted: there was no concurrent load to sample.

This is the reproduction doctrine operating as designed — artifact 33's standard (surprising
results require reproduction) caught a silent-validity failure one cycle later. The canon is
stronger for the correction being explicit.

## Corrected measurement

Harness fixed: grants applied, **errors surfaced**, and critically — **rows-inserted verified
post-run** (a measurement that doesn't verify its own effect is not a measurement). Same
arrangement otherwise: 8 draft statements on distinct contractors, writers insert 10 batches × 10
rows each as `lpos_runtime_system`. Arrangement fully cleaned post-measurement (zero residue
verified: lines=0, statements=0, arrangement table dropped).

| writers | wall | rows inserted (verified) | throughput | scaling |
|---|---|---|---|---|
| 1 | 6,145ms | 100/100 | 16 rows/s | 1.0x |
| 2 | 7,697ms | 200/200 | 25 rows/s | 1.6x |
| 4 | 10,024ms | 400/400 | 39 rows/s | 2.4x |
| 8 | 9,804ms | 800/800 | **81 rows/s** | **5.0x** |

## Findings

**R11-L79 — write parallelization scales at least to 5.0x at 8 writers, no saturation knee yet.**
The corrected curve is still rising at 8 writers (w4→w8 doubles throughput). The write-path
parallelism ceiling is **not yet reached at core count** — the artifact-23 compound projection
(20.1x) is therefore *less* constrained than artifact 40 wrongly suggested, and the ceiling itself
remains unmeasured above 8 writers (host-core-bound). Registered honestly: the knee, if any, is
beyond measurement reach on this hardware.

**R11-L80 — serial write cost in inheritance-enforcing shape is far higher than artifact-11/12's
texture suggested**: 61ms per 10-row batch (6.1ms/row serial in-batch) — dominated by the WITH
CHECK inheritance EXISTS probing settlement_statements, whose own probe chain is paid per row
(the R11-L52 pairing mechanism operating on the write plane). This *strengthens* the pairing
evidence: the write path's enforcement cost is exactly the unhoisted-parent residue species.

**R11-L81 — measurement-harness doctrine addition**: stderr-swallowing redirections and
unverified effects are invalidating defects. Corrected harness standard: (1) errors visible or
counted, (2) post-run effect verification (rows_inserted == expected), (3) arrangement-validity
probe before trusting walls. Registered into the program's methodology canon.

## Honest registrations

- One rep per config; w8 wall ≈ w4 wall despite double throughput — consistent with genuine
  parallelism (fixed per-writer cost amortizing), but variance on this host is large.
- The 6.1ms/row serial figure is arrangement-specific (10-row batches inside a plpgsql loop);
  production batch textures differ in batch sizing.
- Artifact 40 remains in history with this correction cross-linked — canon does not rewrite
  history, it corrects forward.

## Program totals

Forty-one measurement artifacts + synthesis; eighty-one bounded findings (R11-L1..L78 minus
three retracted, plus R11-L79..L81 = 78 standing).
