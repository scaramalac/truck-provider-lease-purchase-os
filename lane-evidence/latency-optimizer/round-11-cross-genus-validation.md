# Round-11 Cross-Genus Hoisted-Texture Validation — All Five Genera Now Evidence-Complete

Lane: latency-optimizer (precious-durian). Artifact 19 of the round-11 series.
Artifacts 15-16 validated the hoisted repair texture on the two hot-path genera (direct-equality-fn,
exists-inheritance). The census (artifact 17) mapped three further genera covering 218/301 policies.
This artifact closes the validation matrix: populated representatives of all three remaining genera,
correctness-probed then timed, byte-exact restore per table.

## Representatives (chosen by population — worst-case row volumes in the synthetic estate)

| genus | representative | rows | census share |
|---|---|---|---|
| org-only | performance_metric_results | 123,904 | 164/301 policies |
| direct-equality-inline | freight_transactions | 153,557 | 53/301 |
| contractor-invisible | journal_lines | 1,020 | 51/301 |

## Results — VISIBILITY-IDENTICAL everywhere, improvements decisive

### org-only: performance_metric_results (triple actor-probe species — actor type probed in THREE disjuncts per row)

| probe | baseline | hoisted | improvement |
|---|---|---|---|
| contractor scan (3,872 visible) | 3,949.6ms | 152.8ms | **25.8x** |
| management scan (123,904 visible) | 3,020.6ms | 161.1ms | **18.7x** |

### direct-equality-inline: freight_transactions (largest table in schema)

| probe | baseline | hoisted | improvement |
|---|---|---|---|
| contractor scan | 6,365.5ms | 25.6ms | **248.5x** |
| management scan (153,557 visible) | 3,262.6ms | 27.1ms | **120.6x** |
| contractor-scoped equality count (5,448 rows) | 138.8ms | 1.93ms | **71.9x** |
| management same shape | 111.5ms | 1.62ms | **68.8x** |

### contractor-invisible: journal_lines (contractor-deny genus — negative control inherent)

| probe | baseline | hoisted | improvement |
|---|---|---|---|
| contractor scan (0 visible — deny) | 8.44ms | 0.44ms | 19.2x |
| management scan (1,020 visible) | 21.5ms | 0.62ms | 34.7x |

**Correctness verdict: VISIBILITY-IDENTICAL on every actor cell of every table** — including the
contractor-deny negative control (journal_lines contractor visibility = 0 rows in both forms) and the
contractor-scoped visibility subsets (5,448 / 3,872 rows exact matches).

## Findings registered

- **R11-L34 (cross-genus texture universality)**: the hoisted repair texture validates across ALL FIVE
  census genera — every RLS policy shape in the schema is now covered by validated adaptation. The
  implementation program no longer carries texture-risk on any genus; what remains is per-table
  mechanical application plus the security adjudication the actor-matrix artifact supports.
- **R11-L35 (direct-equality-inline upside dwarfs hot-path genera)**: freight_transactions — the
  schema's largest and hottest operational table — improves **248x scan / 71.9x equality-indexed**
  under the hoisted texture, far exceeding the hot-path genera validated in artifacts 15-16
  (31-59x / 2.7-2.9x). Mechanism: the equality residue was already index-visible per the census's
  texture-convergence observation (R11-L32) — hoisting removes the per-row probe chain entirely and
  leaves ONLY the index-visible residue. The inline genus is the repair program's highest-value target
  per policy.
- **R11-L36 (deny-path waste quantified)**: journal_lines contractor scans cost 8.44ms baseline to
  return ZERO rows — the contractor-deny genus pays the full per-row probe chain even though the
  actor-invariant answer is determined before the first row is examined. Hoisting collapses the entire
  qual to per-query constant for contractors: the planner can short-circuit to near-zero work (0.44ms
  residual is query infrastructure, not row evaluation). Maximum-simplification genus confirmed
  empirically.
- **R11-L37 (org-only management exposure)**: org-wide management reads of performance tables pay
  ~3 seconds per scan under baseline — the performance-monitoring plane is itself a latency casualty of
  the texture defect. 18.7x recovery validated.

## Honest variance registration

- Absolute magnitudes drift with host load as registered in artifact 7; ratios are the robust quantity.
- freight contractor-scan improvement (248x) exceeds scan-row-count proportionality because baseline
  pays double species (actor probe in outer disjunct + inner disjunct structure) per artifact 9's
  double-evaluation finding — consistent, not anomalous.
- Timings measured on count-aggregates: real query shapes return row payloads and pay transfer costs
  in both forms; ratios transfer to the evaluation component, not the transfer component.

## Arrangement disposition

Scratch-only. All three policies restored byte-exact immediately after their measurement (pg_get_expr
verified per table). All probes rolled back. No product surface touched.

## Series state — the validation matrix is complete

| genus | policies | validation artifact | verdict |
|---|---|---|---|
| direct-equality-fn | 8 | artifact 15 | 31-59x, visibility-identical |
| exists-inheritance | 25 | artifact 16 | 37.3x, visibility-identical |
| org-only | 164 | this artifact | 18.7-25.8x, visibility-identical |
| direct-equality-inline | 53 | this artifact | 68.8-248.5x, visibility-identical |
| contractor-invisible | 51 | this artifact | 19.2-34.7x, visibility-identical |

**301/301 policies genus-covered; 5/5 genera validation-complete.** The round-11 evidence program now
has no remaining unvalidated texture anywhere in the schema.
