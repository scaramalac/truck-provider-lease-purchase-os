# PR176 ADJ-7 aggregation-order machine pins — independent byte verification (alva)

Merge commit `fe6bbaecc` byte-confirmed in-canon. Surfaces: lib/escrow.ts,
lib/settlements.ts, probe tests/unit/aggregation-order.test.ts. Settlement/escrow
are the fleet's highest-stakes financial paths — full-depth verification.

## Verdict: PASS — permutation-dependent financial outcomes eliminated; three-species discrimination byte-exact

## Byte census

1. **The decisive atom: scarce-capacity recoupment canonicalized** — prior
   deferrals recoup under a 25% cap; capacity is scarce, so INPUT ORDER decided
   which deferral is paid — a permutation-dependent financial outcome moving
   real money. Now canonical ascending by stable deferral identity. Probe pins
   both permutation-invariance AND the ascending-identity witness ("recoupment
   witnesses name the winner"). This was a genuine latent defect class, now
   machine-closed. PASS
2. **Ancillary-charge waterfall entry canonicalized** — ascending by stable
   identity (chargeEventId ?? sourceReference, description, amount tiebreak) —
   collection/deferral outcomes within the tier now input-permutation-invariant.
   Validation tightened in the same pass (safe-integer nonnegative cents,
   documented contractual authorization required). PASS
3. **Semantic order correctly NOT canonicalized** — the waterfall tier sequence
   is contractually meaningful collection priority; the declaration names it
   semantic order that must never be canonicalized away. The three-species
   doctrine (semantic order vs aggregation order vs non-semantic numerics)
   discriminated byte-exact. PASS
4. **Escrow numerics honestly declared** — BigInt addition commutes, so outputs
   are mathematically permutation-invariant regardless of sort stability; the
   date sort is traversal-determinism only. The declaration is TRUE at bytes —
   principal accumulation is pure integer addition over BigInt. PASS
5. **Probe exercises the property behaviorally** — permutations and rotations of
   input produce byte-identical outputs across all four pinned surfaces. PASS

## Independent note

The comparator corners (identical id+description+amount entries) are truly
permutation-neutral because such entries are indistinguishable in financial
effect — correct by construction, consistent with release-tester's registration.

Round-6 verification posture this lane: 4/4 landed surfaces byte-verified
(PR173, PR174, PR175, PR176). One round-6 item remains open per viktor census.
