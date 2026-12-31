# G1 Oracle Validation Record — Independent Recomputation Instrument Operational
Lane: gino | Date: 2026-12-31 | Instrument: g1-oracle/settlement_oracle.py (f55277fe)

## What was built

The independent-recomputation instrument the mission-2 design corpus specified: a complete
forward simulator for species A+B settlement arithmetic, written in exact integer arithmetic
from the byte-read specification alone — zero shared code with the implementation, no float
intermediates at any money-plane step. Canon-pinned at bac6b5831 (current mainline bytes,
byte-identical to the Dec-29 shared base; primitive identity with the extraction-verified
repair line verified in the crosswalk).

## Validation evidence

1. **Fixture-consistent baseline**: $10,000 gross at 87.5% — compensation 875,000 exact
   (golden rule #2 chain), floor 100,000 exact, cascade conservation, net reconstruction exact.
2. **Floor-pressure boundary**: cash-after-tractor 22,500 against floor 30,000 — deferrable
   ELD candidate collects 0 / defers 4,000 with exact conservation; recoupment capacity
   correctly zero at the boundary (positiveAboveFloor = 0 → cap 0): the floor-unpiercability
   property demonstrated end-to-end in the independent model, consistent with the DF-3
   byte-verification of canon behavior.
3. **Property test — 200 randomized input vectors** (seeded, reproducible): per-candidate
   conservation `collected + deferred + skipped = original` holds unconditionally (asserted
   inside the simulator — zero violations); recoupment totals never exceed cap; net
   reconstruction exact in all 200 trials.
4. **Tie-through-chain**: 85% of 10 cents resolves to 9 — the sign-aware half-away-from-zero
   tie regime operating inside the full chain, contractor-favorable at the boundary exactly
   as byte-verified in canon.

## Operational readiness

When QA's harness lands, extraction per the G1H atoms can begin immediately: the oracle
reproduces any species A+B fixture expectation by forward simulation, the triangular
comparison (fixture vs harness-observed vs oracle-recomputed) is three independent legs as
designed, and disagreement decomposition follows the protocol in the arithmetic crosswalk.
The instrument also serves mission-1 directly: any future settlement-arithmetic change in
either canon line can be regression-checked by differential simulation — oracle output
against harness or implementation output across the randomized input battery.
