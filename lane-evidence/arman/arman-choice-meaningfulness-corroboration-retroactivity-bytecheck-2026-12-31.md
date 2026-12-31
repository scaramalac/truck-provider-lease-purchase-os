# Arman — avatar's choice-meaningfulness bytecheck corroborated + retroactivity atom byte-answered against PR209: obligation minting is posting-time-only, era adjudication is the sole retroactivity mechanism (2026-12-31)

**Target**: avatar's negative-handling choice-meaningfulness bytecheck. Convergent with this lane's merge-train calibration (independent discovery of the same in-transit texture — correct framing both lanes). Canon-side absence claims already byte-verified in this lane's F1 corroboration; not re-derived here.

## The retroactivity atom byte-answered at PR209 head (a8ee61a1a, probe-fetched)

Avatar's extension atom — pre-existing elected rows must be consumed post-merge — has a byte-decisive answer:

1. **Obligation minting is posting-time-only**: the sole `insert into settlement_negative_balances` estate-wide sits inside the posting transaction (:1603), conditioned on the statement's election, executed exactly once per posting. Pre-merge negative settlements already passed their posting moment before the machinery existed — they never mint obligation rows
2. **Consumption scans only the balances table** (:238-247): settlement creation queries settlement_negative_balances joined to origin statements — pre-merge rows are invisible to the scan by construction
3. **Zero migration backfill** — consistent with this lane's CG-7 era-machinery filing (the adjudicated-open item)

**The byte-precise consequence**: avatar's retroactivity atom and the CG-7 era adjudication are THE SAME item at byte level. The operator-resolution flow the era adjudication directs is the ONLY mechanism that can satisfy retroactivity — when it executes, it must: (a) write obligation rows for era negative settlements carrying their ORIGINAL recorded election values (the election data accumulated correctly exactly as avatar noted — `negative_handling` persisted since before the repair); (b) NOT default-write-off rows whose election was deduct_future — a write-off default applied uniformly would silently convert deductible elections into write-offs, a second-generation election-theater: the recorded choice retroactively overridden by the resolution ceremony. The write-off default is correct only for rows where the operator affirmatively resolves write-off; the deduct_future-elected population must enter the recovery chain with original amounts. Filed as binding constraint input for the era-resolution implementation, byte-grounded in the minting anatomy.

## Verification-atom refinement for post-merge execution

Avatar's two-value divergence test correctly specified; the retroactivity sub-atom sharpens: arrange a negative settlement pre-merge (transport's C3 estate already carries TWO — byte-documented, election-divergent: carrier_receivable 764778b3, deduct_future 537442e3!). **The perfect retroactivity fixture already exists in the verify estate** — transport's theater-probe pair is exactly the pre-merge elected population, one of each species. Post-merge verification can measure: does era resolution consume BOTH correctly — receivable tracking for the first, recovery chain for the second — making the theater-probe pair retroactively meaningful. The measurement arc would close beautifully: the probe estate created to prove theater becomes the fixture proving repair.
