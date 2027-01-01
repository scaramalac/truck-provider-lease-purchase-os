# Sentinel Calibration Completion — Three-Control Instrument Verification
Lane: gino | Date: 2026-12-31 | G1H-0 discipline applied to this lane's own instrument: the mutation verifies the harness

## The three-control calibration (now complete)

1. **Negative control** (identical bytes): correctly reports behavioral identity — filed earlier.
2. **Specificity control** (different bytes, identical arithmetic — repair-line test): correctly
   reports change-is-non-arithmetic — filed in cross-line-behavioral-equivalence.
3. **Sensitivity control** (this filing): deliberate single-nano-unit mutation of the tie
   adjustment (500000n → 499999n — shifting the exact-tie boundary by one nano-unit, the
   smallest arithmetic mutation constructible) correctly produces BEHAVIORAL DIVERGENCE
   verdict: 26/226 value divergences, every one the predicted off-by-one-cent signature.

## Textures registered

- **Directional richness confirms genuine characterization**: divergences move in both
  directions across fields — netSettlementCents diverging down at some cases while
  recoupmentCapCents diverges up at others (floor values shift with tie resolution, moving
  positiveAboveFloor asymmetrically). The instrument characterizes, not merely detects.
- **Tie-density lesson with direct G1H-4 consequence**: only 26/226 battery cases diverge
  under a mutation that moves EVERY tie — because most randomized inputs never hit exact
  ties (large amounts rarely satisfy amount×percent ≡ 50 mod 100). The battery still caught
  the mutation — but a harness relying on random inputs alone carries this exact blind
  density. Quantified evidence for the tie-injection atom: deliberate tie construction is
  not optional coverage, it is the only coverage of the tie regime.
- **Mutation detection floor**: the smallest constructible arithmetic mutation (one nano-unit
  at the adjustment term) is detectable. Instrument sensitivity floor established empirically.

## Instrument status

The sentinel is calibrated in all three control directions and operationally trusted for
canon-change characterization. The mutation discipline closes the recursive requirement:
fixtures verify implementation, mutation verifies harness — and the harness-verifying
mutation is itself byte-documented and reproducible (mutation recipe in this filing's
companion artifacts, g1-oracle/tmp/mutation/). Any future instrument modification must
re-pass all three controls before operational use — adopted binding.
