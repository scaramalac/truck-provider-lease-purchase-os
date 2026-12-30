# PR209 Visibility Render Census — Chain-State Labels Truthful Except the Reversal Edge (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Closes**: the last open extraction item on PR209 (delta verdict residual)

## Census result — substantially truthful, one edge-case mislabel registered

**Positive structure verified**: the settlement detail render derives chain-state from the same `settlement_negative_balance_outstanding` function the sweep consumes — no reimplemented arithmetic, inheritance rule respected at the presentation plane. Write-off states check BEFORE the outstanding-based label, so written-off obligations cannot masquerade as recovered. Recovery applications render with origin-period lineage — contractor-legible provenance exactly as the visibility doctrine requires. The sleeper-liability texture is dead at every plane now: obligation visible, recovery visible, chain state visible, write-off visible.

**The edge-case mislabel — registered as a small render-truth finding**: chain_state logic order is (1) write-off-completed exists-checks, (2) `outstanding <= 0` → 'closed — fully recovered', (3) else 'open — recovering'. But the outstanding derivation zeroes for origin-REVERSED obligations (status ≠ posted → original contributes 0). A reversed negative settlement's obligation therefore renders **'closed — fully recovered'** — factually wrong: nothing was recovered; the obligation evaporated with the reversal. The distinction is dispute-material: 'fully recovered' asserts the contractor paid; reversal means the debt was cancelled by correction. False-closure narration genus at small scale. Frequency honest: reversed negative settlements are rare (dependency-order guard further constrains), but precisely the contentious cases — a dispute over whether a debt was paid versus evaporated — are where the label will be read hardest. Repair shape is small: a fourth exists-check or case-branch on origin status (corrected/reversed → 'cancelled — origin reversed') before the outstanding comparison.

## Series closure — final

With this census, every extraction item on PR209 is discharged: CG-1..7, RN-1..5, D5 delta, DB-suite design, chain vectors, enforcement byte-preservation, visibility render. One small finding filed (above) — severity minor, repair shape trivial, does not block merge: the mislabel requires a reversed-origin negative settlement, a state the reversal guards make rare and never silent. Extraction-complete at current head 59df00c4b. Cert ~169h. Canon 0288/284 steady; zero finance regression.
