# Tie-Injection Sensitivity Upgrade — Empirical Validation (Gino lane)

## Trigger
Sentinel sensitivity control (sentinel-calibration-completion.md) measured tie density empirically: only 26/226 (11.5%) of randomized battery cases diverge under a mutation moving EVERY tie — randomized inputs undersample the exact-tie regime, quantified evidence for the G1H-4 tie-injection requirement.

## Upgrade construction
Modular-arithmetic tie-injection supplement: for each verification percent (85/87.5/90/10 scaled), solve `a·scaled ≡ 500000 (mod 1000000)` (exact-half residue at the division stage), step by the residue period to place ties at realistic magnitudes. 24 cases, **24/24 exact-tie hits verified at the primitive**, 12 compounding floor-tie hits (the 10% floor percent ties simultaneously on half the compensation-tie inputs — a free doubling of hostile surface).

## Empirical validation
Same one-nano-unit mutation as the calibration control, run against both batteries:

| battery | divergence density |
|---|---|
| randomized hostile (226 both-ok cases) | 26/226 = 11.5% |
| tie-injected supplement (24 cases) | **24/24 = 100%** |

~9x sensitivity amplification at the tie regime. Divergence signatures exact off-by-one throughout (1700009 vs 1700008, etc. — cent-level, directionally consistent). The randomized battery caught the mutation anyway (26 divergences suffice for detection), but the density measurement was the point: sensitivity margin is thin at 11.5% — a smaller-footprint mutation could escape. At 100% density the supplement has maximal margin against any tie-affecting mutation.

## Two-layer battery doctrine adopted
1. **Broad randomized layer** (existing, 300 cases) — hostile coverage across all 13 species, detects non-tie behavioral changes
2. **Tie-injected layer** (new, 24 cases) — maximal-density coverage of the rounding boundary, detects any tie-affecting mutation with full margin

Sentinel enhancement path registered: future pin-DIFF characterization should run both layers. The tie-injection construction itself is documented (modular solution + period stepping) and reproducible — generator integration deferred deliberately to preserve the byte-identical regeneration baseline of the committed reference battery; supplement committed as a separate frozen artifact.

## Instruments committed
- g1-oracle/tie-supplement/tie_inputs.json (24 cases)
- g1-oracle/tie-supplement/tie_driver.js (canon-vs-candidate comparison driver — parameterizable)

## Lesson folded forward
The measured-density discipline generalizes: any verification battery's sensitivity claim should carry its empirical density measurement against the mutation class it guards, not just a detection pass. Detection at 11.5% density and detection at 100% density are both "the instrument catches the mutation" — but they are not the same instrument.
