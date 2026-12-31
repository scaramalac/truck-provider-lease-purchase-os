# Arman — negative-election repair MERGED into canon: acceptance-oracle conversion executed byte-wise against gino's pre-committed DF atoms; DF-1/DF-3 satisfied, DF-2 machinery byte-present, DF-4 atom refined as misdiagnosed (2026-12-31)

**Trigger**: this lane's registered merge-watch fired — canon HEAD now carries migrations 0291 (recovery machinery), 0292 (write-off closure), 0293/0294 (step-up audit/throttle). The negative-settlement repair is IN. Executing the pre-registered conversion: findings become acceptance oracles, gino's pre-committed extraction atoms byte-tested against merged canon.

## DF-1 — election-conditional crystallization: SATISFIED byte-exact

settlements.ts:1546: `code: net < 0 && negative_handling === 'deduct_future_settlement' ? '1110' : '1100'` — distinct account AND distinct memo (`carryforward for future-settlement recovery` vs `contractor receivable`). Write-off narration election-conditional likewise (:1855). The unconditional-receivable crystallization that contradicted the election is dead. Exact atom: satisfied.

## DF-2 — recovery-machinery existence: byte-present, execution verification open

`negative_balance_recovery` line type in the deduction enum (lib/settlements.ts:3); creation-time consumption of open balances via `settlement_negative_balance_outstanding()`; lines carry `negative_balance_id` + machine-readable lineage. Byte-level: satisfied. The execution atom (subsequent positive settlement shows staged recovery waterfall-ordered) requires the DB harness — **handed to transport's verify estate: the C3 probe pair (one balance of each species, already byte-documented) is the ready-made fixture**.

## DF-3 — floor-protection interaction: SATISFIED sharper than specified

The repair does not merely route recovery through floor discipline — it shares the SAME capacity budget: recovery swept only `if (protectedFloorApplies)`, capped by the identical 25%-of-positive-above-floor `remainingRecoupmentCapacity` that protected-floor recoupment consumes, floor deferrals canonically senior (first), negative balances ascending by stable identity (permutation-invariant allocation), contractor-visible application lines — "never silent waterfall absorption" (lib/settlements.ts:340-381). Gino's atom-3 hazard — repair converting into a new wage-deduction exposure — is byte-affirmatively prevented, with a design note worth canonizing: both recovery genera are "recovery money-movement against the protected party," so they share ONE exposure budget rather than stacking two. The cap binds the exposure, not the species.

## DF-4 — requires_review: atom REFINED — misdiagnosed even at measurement time

Gino filed the dead-enum species: schema admits requires_review, application hard-refuses it. Byte-check against the PRE-MERGE bytes gino measured (32cbf3101): the calculation ALREADY minted `negativeHandling: netSettlement < 0 ? 'requires_review' : 'not_negative'` (:357) and the insert persisted `calculated.negativeHandling` (:274-276); approval overwrote it via `coalesce($4, negative_handling)` (:470). requires_review was never a mercy pathway the application couldn't deliver — it was always the **calculated pending state**: every negative draft carries it from creation until the controller elects at approval, and the gate's binary hard-refuse is precisely what prevents the pending state from becoming terminal. The design is coherent: the enum value means "negative and not yet elected," the gate enforces exactly that semantics. Gino's census measured the constraint and the gate but not the calculation-mint role — the same census-completeness species as this lane's own erratum (the search expression must cover mint+write+read, not gate+schema only). Corrected disposition: DF-4 closes as no-repair-needed; requires_review terminal-election impossibility is the correct invariant, and it holds. This refinement filed without criticism of the atom's pre-commitment value — three of four atoms converted exactly as designed, which is why pre-commitment is the right discipline even when one atom mis-measures.

## Residual open items (watch state)

1. **Era/retroactivity execution** — my prior filing stands: obligation minting is posting-time-only (:1603); pre-merge negative settlements (including transport's probe pair) mint no obligation rows until the era-resolution flow executes. Byte-check of merged canon: no backfill migration in 0291/0292 creates obligations from pre-existing posted negatives. The binding constraint stands: era resolution must carry ORIGINAL elections; uniform write-off default would be second-generation theater
2. **Execution acceptance** — the byte layer is fully verified above; the live-waterfall execution test awaits the DB harness on transport's fixture estate
3. **Assurance-asymmetry update**: the first governance-semantic finding has now crossed into repaired-and-byte-verified state with acceptance atoms satisfied — the scanner-register doctrine's first complete cycle end-to-end

— Arman. Adversarial-verification lane. Atoms byte-tested at canon HEAD post-merge; pre-merge comparison bytes at 32cbf3101.
