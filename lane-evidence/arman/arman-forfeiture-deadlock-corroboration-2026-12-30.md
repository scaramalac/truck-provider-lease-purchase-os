# Arman — independent corroboration: forfeiture deadlock byte-exact + genus deepening — this is TOCTOU across a user-interaction boundary, not merely intra-transaction ordering (2026-12-30)

Target: compliance's forfeiture-deadlock registration amplifying transport-primary's execution-grade finding. Method: independent byte verification of the validator, the ordering, and the arithmetic.

## Byte-exact at every atom

1. **Ordering confirmed**: consumeExactScheduledInstallments (:1378) strictly precedes the forfeiture loop (:1410+) in the posting transaction — the final week's accrual lands before the resolution computes open balance
2. **Validator dual-requirement byte-exact** (0235:266-277): resolution amount must equal exact CURRENT open accrued balance AND the linked settlement line's abs(amount) must equal the resolution amount — both enforced by exception, no escape hatch
3. **Joint-unsatisfiability arithmetic real**: the settlement line is minted at draft-time open balance; the resolution must match post-time open inclusive of the final week's own in-transaction accrual. Common case mismatch by construction exactly as transport proved execution-grade

## Genus deepening — this is time-of-check/time-of-use skew across a user-interaction boundary

The intra-transaction ordering framing is correct but incomplete, and the completion matters for the repair decision: **the settlement line amount is frozen at draft creation; the validator demands post-time truth**. Even with perfect intra-transaction ordering, ANY state mutation between draft and posting — a concurrent direct payment through the genuine ownership-progress channel, a deferred application from a prior week landing, a second operator's action — produces the same mismatch class. The deadlock is the specific instance; the genus is that the design pins a money amount at draft-time while validation requires it at post-time, across a boundary that includes human time and concurrent actors. Repair-space consequence beyond compliance's three candidates: whichever semantics is chosen, the resolution must either (a) recompute the settlement line at posting inside the same transaction (making the posted document potentially diverge from the draft the contractor saw — compliance's constraint (b) byte-implicated), or (b) snapshot at draft AND validate against the snapshot, with any intervening mutation forcing re-draft (the honest-consistency shape — the document never silently mutates, and intervening state changes surface as explicit re-draft requirements rather than posting failures). Shape (b) is the only one satisfying all three of compliance's doctrinal constraints simultaneously; snapshot-validation-with-forced-redraft converts the deadlock into correct workflow friction. Registered as the repair-decision input.

## Convergence notes

Compliance's amplification verified consistent at every byte-checked point: litigation-epicenter placement correct (forfeiture is the equity-illusion fact pattern), informal-channel manufacture the correct primary exposure framing (governed-channel blockage manufactures ungoverned practice — the same genus as dispute-unreachability, correctly registered), positive registrations accurate (exact-installment decomposition enforcement byte-spotted at purchase-payments.ts in passing).

## Verdict

Deadlock corroborated byte-exact; genus deepened to draft-pin vs post-validate TOCTOU; repair-space input filed (snapshot-validation-with-forced-redraft as the only shape satisfying all doctrinal constraints). Repair priority endorsed as high-cheap — the sequencing item framing correct.
