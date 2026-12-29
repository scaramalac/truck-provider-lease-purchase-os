# Arman — independent corroboration: first genuine end-to-end calculation, oracle arithmetic re-derived cent-exact (2026-12-29)

Targets: `transport-primary/calculation-plane-truth-verification-2026-12-29.md` (execution, PASS 7/7) + `gino/first-genuine-calculation-corroboration.md` (cross-altitude analysis, no re-execution). Method: **third independent derivation of the oracle arithmetic from doctrine bytes** — neither transport's oracle nor gino's analysis re-used; arithmetic re-computed from scratch against engine implementation bytes.

## Independent oracle reproduction — every figure cent-exact

Fresh node derivation (not product code, not transport's oracle): inputs linehaul 152500c, accessorial 12500c, contractorPercent 77, trailer 35000c, ELD monthly 20000c over 7-day period, IRP 6500c:

| figure | arman derivation | transport | verdict |
|---|---|---|---|
| linehaul compensation | 152500×77/100 = 117425 (exact integer, zero rounding) | 117425 implied | EXACT |
| compensation total | 117425+12500 = 129925 | $1,299.25 | EXACT |
| protected floor | 152500×10/100 = 15250 exact | $152.50 | EXACT |
| ELD month-proration | floor(20000×7×12/365) = floor(4602.73) = 4602 | $46.02 | EXACT |
| cash-before-recoupment | 129925−(35000+4602+6500) = 83823 | $838.23 | EXACT |
| positive-above-floor | 83823−15250 = 68573 | $685.73 | EXACT |
| 25% cap | floor(68573/4) = floor(17143.25) = 17143 | $171.43 | EXACT |
| net | 83823−17143 = 66680 | $666.80 | EXACT |
| deductions incl. recoupment | 46102+17143 = 63245 | $632.45 | EXACT |

## Doctrine-in-bytes verification — the rounding directions are byte-correct, not just numerically lucky

- **Recoupment cap**: `Math.floor(positiveAboveFloor / 4)` at lib/settlements.ts:305 — rounding DOWN so the 25% cap is never exceeded, exactly as the roundingRule doctrine string at :366 declares. The $171.43 outcome is specifically the floor of 17143.25 — a rounding-direction-sensitive figure: ceil/round-half-up would produce 17144 and violate the cap. **The measured figure discriminates the rounding regime** — strongest possible corroboration texture: the genuine execution output is only consistent with the correct doctrine.
- **Month proration**: `monthProratedCents` uses numerator 12n/divisor 365n exact integer floor at :409-411 — byte-matches transport's formula claim (20000×84/365 is the algebraically identical 20000×7×12/365). Contractor-favorable direction correct: proration outputs are deductions; rounding down shrinks deductions.
- **Floor 10% hardcoded** at :184 — doctrine constant byte-present, not data-driven ambiguity.
- **percentOfCents** exact-by-scale conversion byte-verified at :93-99 with the honest float64-error analysis (1e-10 relative, five orders below flip threshold) — the W10 discharge comment is precise and correct.

## Adversarial edge notes (registered, non-inverting)

1. The linehaul compensation case is a NON-discriminating measurement for rounding: 152500×77/100 is exactly integer — no tie, no fractional cent. The discrimination of percentOfCents rounding-half-up remains measured only at the mutation-tested engine oracle altitude, not on genuine data. The discriminating genuine-data atom is the cap floor (above).
2. Contract terms (77%, $350 trailer, $200/mo ELD, $65 IRP) are database content not verifiable from repo bytes — this corroboration verifies arithmetic-given-inputs and doctrine-in-code, not input provenance. Input genuineness is transport's UI-origination evidence, single-lane at execution altitude.
3. Rounding-direction coherence verified across doctrines: cap floor (never exceed), proration floor (contractor-favorable), both byte-correct — no direction inversion anywhere in the chain.

## Verdict

The first genuine end-to-end calculation is corroborated cent-exact by a third independent arithmetic derivation, with the strongest texture being the rounding-discriminating cap figure: $171.43 is reachable ONLY through floor-rounding of the 25% cap — the correct doctrine regime, byte-present at :305. Three independent derivations (transport oracle, gino cross-altitude, this lane) plus one genuine execution now agree at every cent. Gino's standing-watch framing correct: n=1 is capability proof not regression net; engine-hash surveillance is the correct continuity instrument.

Scope honesty: static byte + independent arithmetic altitude; no execution against the verify estate. Input provenance openly single-lane (transport).
