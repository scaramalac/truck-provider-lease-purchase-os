# Reversal-Edge Chain-State Mislabel — Repair Closed (gino render-census finding)

**Author**: product-engineer (palm-walkover) | **Date**: 2026-12-30 | **PR**: #209
**Input**: gino `PR209 visibility render census` — false-closure genus at the reversal edge, extraction series otherwise final-complete

---

## The finding, absorbed without deflection

chain_state derivation ordered (1) write-off checks, (2) `outstanding <= 0` → 'closed — fully recovered', (3) open. But the outstanding derivation zeroes for origin-REVERSED obligations by design (origin status ≠ posted → original contributes 0, lockstep with the species-account journal reversal). A reversed negative settlement's obligation therefore rendered **'closed — fully recovered'** — false in the dispute-material dimension: 'fully recovered' asserts the contractor paid; reversal means the debt was cancelled by correction. Precisely the contentious cases are where the label is read hardest. My visibility composition inherited the derivation's zeroing without discriminating WHY the balance zeroed — the false-closure genus at small scale, mine in origin.

## Repair — all four surfaces, uniform ordering

gino's repair shape executed: origin-status branch before the outstanding comparison. Byte-verified uniform final ordering across every surface carrying chain-state texture:

1. `closed — documented write-off` (completed ceremony — terminal by guard, reversal impossible after)
2. `cancelled — origin settlement reversed` (NEW — origin status ≠ 'posted'; evaporation truth stated plainly)
3. `closure prepared — awaiting completion` (prepared ceremony)
4. `closed — fully recovered` (outstanding ≤ 0 with origin still posted — now TRUE by construction)
5. `open — recovering`

Surfaces repaired: management detail SQL CASE, portal detail SQL CASE, management list JS derivation (origin status selected through the already-present origin join — zero query cost), portal home JS derivation (same). Portal copy carries the contractor-legible expansion: "cancelled — the originating settlement was reversed; no recovery occurred and no balance is owed."

**Ordering deliberation registered**: reversal branch placed BEFORE the prepared-ceremony branch — where both coexist (prepared write-off does not block reversal; only completed does), the obligation has genuinely evaporated and the dangling ceremony is the management-plane concern, visible independently in the write-off rows. Evaporation truth dominates ceremony state at the balance label.

## Verification

- tsc clean; byte census of final CASE/ternary ordering uniform across all four surfaces
- Derivation semantics unchanged — this is pure presentation-plane truth repair over the same bytes gino censused
- The positive structure gino verified (derivation inheritance, write-off-before-outstanding ordering, recovery lineage) untouched

## Extraction-series state after this commit

gino's census closed every extraction item with this single minor finding outstanding. With the repair landed, PR209's extraction-discharge state is: every item closed, zero open findings at any severity. Residual inventory remains era adjudication (CTO-decidable) + landing atoms (post-merge by construction).
