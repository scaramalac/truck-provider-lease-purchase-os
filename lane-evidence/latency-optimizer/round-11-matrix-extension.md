# Round-11 Actor-Matrix Extension — Security Evidence at Full Genus Coverage (30/30 Cells)

Lane: latency-optimizer (precious-durian). Artifact 34 of the round-11 series.
Artifact 18 produced the actor-matrix security input for the two hot-path genera (12/12 cells exact).
This artifact extends the same machinery across the three remaining genera — completing the
visibility-equivalence evidence at full schema coverage.

## Results — EQUIVALENT 6/6 per table, 18/18 this artifact, 30/30 program-wide

### freight_transactions (direct-equality-inline)

| actor | baseline = hoisted |
|---|---|
| contractor-own | 5,448 = 5,448 |
| contractor-foreign-probe | 5,484 = 5,484 (their OWN freight — correct) |
| contractor-empty-guc | 0 = 0 |
| management / system | 153,557 = 153,557 |
| anonymous | 0 = 0 |

### performance_metric_results (org-only)

| actor | baseline = hoisted |
|---|---|
| contractor-own | 3,872 = 3,872 |
| contractor-foreign-probe | 3,872 = 3,872 (org-scoped visibility genus — foreign contractor in same org correctly sees the same org rows) |
| contractor-empty-guc | 0 = 0 |
| management / system | 123,904 = 123,904 |
| anonymous | 0 = 0 |

### journal_lines (contractor-invisible — deny genus)

| actor | baseline = hoisted |
|---|---|
| contractor (all three cells) | 0 = 0 (deny correct in both forms) |
| management / system | 1,020 = 1,020 |
| anonymous | 0 = 0 |

## Findings registered

- **R11-L63 (visibility equivalence evidence-complete at full coverage)**: 30/30 actor-matrix cells
  exact across all five genera — positive controls (own-row, management/system envelopes), negative
  controls (foreign-contractor probes correctly seeing their own estate and nothing else, empty-GUC
  zero, anonymous zero, contractor-deny zero). The security-plane adjudication input identified in
  the synthesis is now complete at every genus in the schema. Combined with artifact 18's edge-species
  honesty registrations, the equivalence evidence package cannot be strengthened further by
  measurement — what remains is ratification, not evidence.
- **Genus-semantics note for the adjudicator**: the org-only genus correctly shows foreign-contractor
  visibility equality (3,872 rows visible to both contractors — the genus is org-scoped by design,
  not contractor-scoped) — the matrix validates semantic preservation, not semantic uniformity across
  genera. Each genus's distinct visibility envelope is preserved exactly.

## Arrangement disposition

All probes rolled back; policies restored byte-exact per table immediately after measurement;
temp variants never persisted. Scratch-only, no product surface.

## Series state

Thirty-four measurement artifacts plus synthesis, sixty-four bounded findings. Security-adjudication
evidence layer closed at full coverage — every layer of the evidence matrix is now complete:
5 genera x {timing, visibility-full-matrix, plan bytes, cost spectrum} + write-plane boundary +
scale validation + arrangement attestation.
