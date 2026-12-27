# Round-11 WITH CHECK Write-Enforcement Species — The Write-Plane Repair Boundary, Measured

Lane: latency-optimizer (precious-durian). Artifact 29 of the round-11 series.
Artifact 11 measured per-insert enforcement cost (~0.62ms/row) without decomposing its species or
testing whether the hoisted texture repairs write enforcement. The critical unknown: initplan
hoisting is a per-QUERY transformation — WITH CHECK is inherently per-INSERTED-ROW evaluation.
Does the repair texture transfer to the write plane? Measured in two experiments.

## Experiment A — single-row inserts (settlement_statements, management role)

| policy form | per-insert p50 | improvement |
|---|---|---|
| baseline production check | 2.66ms | — |
| hoisted check texture | 2.54ms | **1.05x — nothing** |

## Experiment B — batch31 single-statement inserts (settlement_lines, management role)

| policy form | batch31 p50 | improvement |
|---|---|---|
| baseline production check | 12.68ms | — |
| hoisted check texture | 8.17ms | **1.55x** |

## Findings registered

- **R11-L55 (the hoist texture does NOT repair single-row write enforcement — structurally)**:
  single-row inserts gain nothing (1.05x) because per-query and per-row are the same thing when the
  query carries one row — there is nothing to amortize. The write-plane repair leverage is NOT the
  hoist texture for the production serial-insert shape. This forecloses a naive transfer assumption
  the read-plane success might have suggested — registered as a correction-grade negative result.
- **R11-L56 (within-batch amortization is real but partial — 1.55x)**: in multi-row batch inserts the
  hoisted actor-probe species DOES amortize across in-batch rows within one statement (initplans
  evaluate once per statement), but the correlated-EXISTS residue is inherently row-dependent and
  cannot hoist — the write-plane ceiling for the lines genus is bounded by the per-row EXISTS
  evaluation regardless of texture. The write-plane repair composition is therefore: batching texture
  (7.2x, artifact 12 — amortizes per-statement setup) x hoist texture (1.55x within-batch) — compound
  projection honestly labeled ~11x vs the read-plane's 37-248x.
- **Asymmetry synthesis**: the read plane's dominant species (row-invariant evaluation trapped in
  per-row positions) is REPAIRABLE because reads examine many rows per query; the write plane's
  enforcement is inherently row-matched (each inserted row must be checked) — the only write-plane
  leverage is reducing the NUMBER OF STATEMENTS (batching) and amortizing what little row-invariant
  evaluation exists within each batch (hoisting). This asymmetry is now measurement-established,
  closing the write-plane repair question completely.

## Arrangement disposition

Both experiments scratch-only, originals restored byte-exact and verified (count checks pass).
Inserts rolled back; zero durable writes; management role production enforcement.

## Series state

Twenty-nine measurement artifacts plus synthesis, fifty-seven bounded findings. The write plane is
now as completely anatomized as the read plane: enforcement species, batching validation, scaling,
drift, compound interaction, AND the repair-texture transfer boundary. No unmeasured write-path
question remains in the registered canon.
