# Settlement-corpus domain-model consistency audit — estate arithmetic is doctrine-coherent

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: domain-model truth auditing below the render plane — does the settlement corpus itself satisfy the documented compensation/floor/deduction doctrines, independent of what any interface claims?
**Method**: corpus-wide SQL verification against doctrine formulas (339 settlements, 10,623 lines)
**Verdict**: estate arithmetic **coherent throughout** — zero violations in every doctrine dimension measurable

## Measurements

### Compensation arithmetic — bimodal-perfect
Ratio distribution of `(compensation − accessorial) / linehaul` across the corpus is exactly bimodal with zero variance: **338 settlements at exactly 80.00%** (the seed estate's flat synthetic rate — internally uniform across thousands of rows) plus **1 at exactly 77.00%** — the tripwire positive-control draft, matching its contract's B_STANDARD program percent to the cent (`round(77% × linehaul) + accessorial` = rendered compensation exactly). The generation-shaped path is arithmetic-exact; the synthetic estate is uniform-consistent.

### Percent-provenance linkage — the pre-repair estate shape measured
Only 1 of 339 settlements carries direct `contract_instance_id` linkage (the tripwire draft); the column is nullable-by-design. Freight rows provide indirect provenance, but the seed estate's freight rows don't resolve to program percents — which is precisely *why* the tripwire's missing-snapshot refusal fires estate-wide on the pre-repair corpus (canon-registered as expected: re-seed rather than weaken). The measurement quantifies the estate-repair surface: 338/339 settlements are contract-provenance-unverifiable by estate construction, not by defect.

### Protected floor doctrine — universal exactness
- All 339 settlements floor-applied; **all 339 floor-exact** at `round(10% × gross linehaul)` within 1 cent — the "10% of documented linehaul gross" doctrine holds cent-exactly corpus-wide
- Zero net-below-floor violations among active statements
- Zero unhandled negative settlements

### Deduction documentation — universal
Zero negative-amount settlement lines lacking documented contractual basis — the documented-basis doctrine holds corpus-wide.

## Program significance

This is the audit program's first **domain-model truth audit below the render plane** — measuring whether the corpus itself is doctrine-coherent rather than whether interfaces report it honestly. The two planes cross-validate: the surfaces that passed rendered-truth audits (settlement detail cent-exact, cross-plane symmetry) sit atop a corpus that is itself arithmetic-coherent. The bimodal distribution is the estate's own testimony to the repair arc: pre-repair synthetic generation used a flat unlinked rate (honestly synthetic, uniform, but provenance-free); generation-shaped creation applies the contract's frozen percent exactly. The tripwire's estate-wide missing-refusal on pre-repair estates is therefore not a tripwire false-positive but an accurate measurement of provenance absence — the enforcement is calibrated correctly to the estate's actual verifiability.
