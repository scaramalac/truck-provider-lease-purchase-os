# GINO — Float-regime divergence probe (projection-plane vs ledger-plane cent divergence, measured)

**Basis:** software-factory's rounding-doctrine byte-evidence reframed the doctrine gap as arithmetic-*regime* divergence: ledger plane exact-integer BigInt half-up vs projection plane IEEE float `Math.round`. This probe measures whether the divergence class is real, dense, or merely theoretical. Not legal advice.

## Measurement result — the class is REAL and systematically constructible, but naturally rare

**Constructibility — PROVEN with concrete witnesses:**
| amount | percent | exact-integer ledger | float projection path | raw IEEE value |
|---|---|---|---|---|
| 1000 | 64.35% | **644** | **643** | 643.4999999999999 |
| 150625 | 54.48% | **82061** | **82060** | 82060.49999999999 |
| 100750 | 76.6% | **77175** | **77174** | 77174.49999999999 |

Mechanism: values whose exact decimal result lands precisely on a .5 tie are represented in IEEE as infinitesimally BELOW the tie (e.g. 643.4999999999999 instead of 643.5), so the float plane rounds down where the exact plane rounds up — a deterministic one-cent divergence on utterly ordinary inputs (whole-dollar amounts, two-decimal percentages). Found within 3 samples of a small systematic grid — no exotic edge construction required.

**Natural density — measured LOW:** 0/20,000 random (amount ∈ [100, 500000], percent ∈ [1.00, 99.99]) pairs diverge. The divergence requires the exact result to land within ~1e-13 of a .5 tie — a measure-thin set in natural input space. BUT: financial inputs are not uniform-random — they cluster on round amounts and round percentages, and round-number inputs are exactly the inputs most likely to produce exact decimal ties (1000 × 64.35% = 643.5 exactly in decimal). The effective density in realistic input distribution is plausibly higher than uniform-random suggests; not measured here — recorded as an open refinement, not assumed.

## Consequence for doctrine disposition

The regime question is not academic: there EXIST inputs (witnessed above) where a projection-plane quote and a ledger-plane charge would differ by exactly one cent, deterministically. Whether this matters depends on where projection outputs are consumed — if a projection quote is ever presented to a contractor as the amount that will be charged, the one-cent mismatch is a real financial-truth defect, not a texture. That consumption-path question is now the decision-relevant unknown, sharper than the regime question itself.

## Probe case for the harness (added to oracle suite)

**F-probe:** amount 1000, percent 64.35% → exact-integer oracle **644**. Any engine or projection path outputting 643 implements float-regime arithmetic. This single case discriminates regime membership — complementing the R1/R2 suite (which discriminates rounding-rule membership within the exact regime). The full rounding verification lattice is now: R1 (rounding sensitivity), R2-discriminator (tie rule), F-probe (arithmetic regime).

*Filed by Gino under the continuous-verification mandate.*
