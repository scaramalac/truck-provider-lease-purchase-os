# Synthetic V5 golden fixture specification scaffolding

Status: synthetic scaffolding doctrine — invented synthetic specification text only, never oracle-derived, never confidential. This markdown is the executable-shape companion to `08_Reference_Test_Fixtures.json`; it defines what each synthetic golden case must demonstrate so future domain adapters have an unambiguous per-case target. It is not legal, tax, or compensation doctrine and must not be read as reproducing any confidential V4/V5 oracle content.

1. LP regression baseline: a lease-purchase owner-operator percentage settlement must compute percentage compensation on the linehaul base only, treat fuel surcharge as non-percentage-bearing passthrough, and reconcile itemized deductions exactly to the cent.
2. LP regression deduction floor: a low-gross lease-purchase settlement must itemize deductions exactly and floor net settlement at zero; a negative net settlement is never a valid outcome.
3. Managed owner-operator hybrid math: a managed owner-operator hybrid arrangement must compose the base per-mile component on the declared mileage basis and the percentage component on linehaul exactly, summing integer cents without tolerance.
4. W-2 percentage wages: a W-2 percentage driver settlement must compute gross wages on the linehaul base with an employer-borne cost structure — owner-operator deduction kinds never appear.
5. W-2 per-mile wages: a W-2 cost-per-mile driver settlement must pay exactly the declared cents-per-mile on the declared mileage basis, with deadhead treatment governed by policy rather than improvisation.
6. Observed-1099 settlement: an observed-not-adjudicated independent-contractor settlement must compute percentage compensation exactly and carry zero withholding or benefits deductions.
7. Entity consolidation elimination: a multi-entity consolidated rollup must eliminate intercompany revenue exactly once — never double-counted, never omitted — so consolidated reported revenue equals consolidated external revenue.
8. Revenue truth decomposition: an invoice must decompose into percentage-bearing and non-percentage-bearing components exactly, with accessorial revenue classified non-percentage-bearing and components summing to the invoice total.
9. Deadhead exclusion: under a loaded-only mileage policy, deadhead miles must be tracked for duty and analysis while excluded from paid miles exactly.
10. Deadhead distinct rate: under a split mileage policy, loaded and deadhead miles must be compensated at their distinct declared rates with components summed exactly.
11. Effective-dated rate split: a mid-period rate change must allocate miles to rate segments by effective date and compute each segment under its governing rate — blending is never valid.
12. Effective-dated model transition: a mid-period compensation-model transition must compute each segment under its own governing model — cross-model blending within a segment is never valid.
