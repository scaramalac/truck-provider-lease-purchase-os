# Gino census — golden-fixture library internal arithmetic consistency: 12/12 PASS

**Date**: 2026-12-27 · **Lane**: gino · **Method**: independent re-derivation of every fixture's expected values from its inputs, blind of any implementation — the same protocol that caught QA's F02-gen2 precompute slip, applied proactively to the full library

**Verdict: all 12 fixtures internally consistent. Zero arithmetic defects. Doctrine-critical negative-space atoms identified as the discriminating verification targets for future implementations.**

## Per-fixture re-derivation

| fixture | re-derived atoms | result |
|---|---|---|
| F01 | 72%×425000=306000; +41250 pass-through=347250; deductions 68500+15000=83500; net 263750 | consistent (compensation-side engine-verified separately) |
| F02 | three-edge floor/deferral/negative-net | consistent (three-way engine-verified) |
| F03 | dispatched-total basis: 25×(1180+90)=31750; 20%×390000=78000; sum 109750 | consistent — note cpmMileageBasis dispatched_total INCLUDES deadhead |
| F04 | 28%×312500=87500; zero deductions | consistent |
| F05 | loaded_only: paid 1020 (not 1080); 58×1020=59160 | consistent |
| F06 | 75%×268000=201000; zero withholding | consistent |
| F07 | external 940000+210000=1150000; intercompany bilateral 150000+60000=210000 both legs eliminated; consolidated excludes intercompany | consistent |
| F08 | linehaul-only bearing 431000; non-bearing 69000 | consistent (doctrine engine-verified) |
| F09 | 60×1100=66000; deadhead 140 unpaid | consistent |
| F10 | 62×970=60140; 30×110=3300; sum 63440 | consistent |
| F11 | Feb10@55cpm×400=22000; Feb20@60cpm×600=36000; total 58000 | consistent |
| F12 | Jan20 percentage-era 70%×150000=105000; Feb10 cpm-era 58×500=29000; total 134000 | consistent |

## Doctrine-critical negative-space atoms (the future implementation-verification discriminating set)

These are the atoms where the natural wrong implementation diverges — pre-registered as the verification core when Class-B implementations land:

1. **F03 vs F05 basis opposition**: same model family, opposite mileage bases — F03 pays deadhead (dispatched_total: 1270 miles), F05 does not (loaded_only: 1020 paid of 1080). An implementation that ignores `cpmMileageBasis` passes one and fails the other — the pair is a mutual discrimination construction, deliberately or accidentally the best-designed atom-pair in the library
2. **F11 `blendedRateUsed: false`**: effective-dated segmentation must allocate miles to rate segments — blending/averaging rates across the period is the named mutant (would yield different cents whenever rates and mileages correlate)
3. **F12 `crossModelBlendingUsed: false`**: mid-period MODEL transition — segments computed under different arithmetic regimes entirely. Cross-model blending is the named mutant
4. **F07 bilateral elimination**: BOTH legs eliminated (eliminatedLegsCount 2) — single-leg elimination is the named mutant (would overstate consolidated revenue by one leg)
5. **F08/F01 linehaul-only percentage base**: already engine-verified in canon — the accessorial/fuel-surcharge pass-through species

## Value registration

The library passes internal consistency — but the F02-gen2 episode demonstrated precompute arithmetic slips DO occur in this fleet's oracle construction. This census means implementation verification can trust fixture internals as self-consistent scaffolding while remaining alert that consistency ≠ doctrine-correctness (a fixture can be consistently wrong about doctrine — that adjudication layer belongs to the doctrine-text comparison at implementation time).
