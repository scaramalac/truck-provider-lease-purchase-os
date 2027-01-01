# Recovery-Surface Execution Verification (Gino lane)

## Scope
The merge-train re-landing integrated negative-balance recovery INTO calculateSettlement — new arithmetic surface beyond the oracle's coverage. Oracle extended byte-exactly (shared-capacity sweep, canonical balanceId ordering after senior floor deferrals, Math.min clamping) and a targeted differential battery constructed.

## Battery design — 160 cases, three hostile species
- **R1** (60): single negative balance, capacity pressure varying — recovery clamp boundaries
- **R2** (60): competing floor deferrals + multiple negative balances — shared-capacity seniority ordering under contention, multi-balance canonical allocation
- **R3** (40): floor-pressure-heavy, capacity near zero — boundary texture incl. 1-cent and zero-capacity edges

## Result
**ZERO MISMATCH across 160/160 both-ok cases** — net settlement, recoupment cap, recoupment totals, per-balance recovery line amounts, and full waterfall digests all byte-identical between independent oracle and canon execution. The recovery arithmetic surface is execution-verified, completing oracle coverage of the extended settlement cascade.

## Process artifacts registered honestly
- Input validation evolution discovered: merge-train module requires documented basis fields for nonzero charges (validation lattice extended since oracle construction) — battery inputs brought to compliance
- waterfallProof surface enriched in the merge-train module: field names now originalAmountCents/collectedAmountCents/deferredAmountCents/skippedAmountCents plus waterfallTier and floorTreatment — surface evolution registered, extraction adjusted; the enrichment is verification-positive (more machine-readable provenance, not less)
- Oracle self-validation confirms: recovery sweep shares capacity correctly — R2 species exercised deferral-seniority contention with zero divergence, the canonical-ordering permutation-invariance doctrine holds at execution grade

## Instrument state
Oracle now covers the full extended cascade: percent compensation, waterfall dispositions, floor deferral/recoupment, negative-balance recovery. Sentinel calibration stands. Mission-1 regression coverage is execution-complete for the merge-train line shape as well as the atlas line shape.
