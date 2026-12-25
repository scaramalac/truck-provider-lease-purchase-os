# GINO — Rounding-Exercise Fixture Proposal (coverage-gap repair input to QA harness authors)

**Basis:** negative finding in `g1-blind-recompute-matrix.md` results appendix — every percentage division across the 12 existing cases is remainder-zero exact, so no fixture exercises a rounding decision and the ±1-cent quantum is untestable. This note proposes three minimal synthetic cases. It is a *proposal input* — QA owns the fixture canon; my lane's role is supplying the oracle-independent arithmetic and the positive-control rationale. Not legal advice.

## Prerequisite doctrine gap (blocking, recorded not resolved)

A rounding-exercise fixture cannot be authored until the rounding rule itself is doctrinally fixed: half-up vs half-even vs truncation diverge exactly at the edges these cases probe. **The fleet-level rounding doctrine text remains absent** (standing unmeasured surface). The cases below therefore specify expected values *parametrically* — one column per candidate rule — so that whatever rule doctrine fixes, the case is ready. If doctrine picks none, the sharpest case (R2 exact-half) is unauthorable. This dependency is the finding, sharpened: the fixture layer cannot measure rounding because doctrine has not decided rounding.

## Candidate cases (all synthetic, integer-cent exact)

### R1 — F01-plus-one-cent minimal mutation (positive control for rounding sensitivity)
- Inputs: clone V5-F01 but `linehaulCents: 425001` (exactly one cent more)
- Arithmetic: 425001 × 7200 = 3,060,007,200 → /10000 = 306000 rem 7200
  - half-up: **306001** (rem 7200 ≥ 5000 rounds up)
  - half-even: 306001 (same — not a tie)
  - truncation: 306000
- Why it is the sharpest positive control: it is a minimal mutation of a passing case. An implementation insensitive to the mutation (output identical to F01's 306000) is either truncating or not rounding at all — the mutant is distinguished by exactly one cent. An implementation that passes F01 AND R1 under half-up has demonstrated nonzero-remainder rounding in the up direction.

### R2 — exact-half tie (the doctrine-deciding edge)
- Inputs: linehaul 3125 cents, 7000 bp (70%)
- Arithmetic: 3125 × 7000 = 21,875,000 → /10000 = 2187 **rem exactly 5000** — the tie
  - half-up: **2188**
  - half-even (banker's): **2188** (2187 is odd → rounds up to even 2188 — same answer here by coincidence of parity)
  - Better discriminator: linehaul 4375, 7000bp → 4375×7000=30,625,000 → q 3062 rem 5000: half-up **3063**, half-even **3062** (3062 already even → stays). THIS pair diverges the two rules.
  - truncation: 3062
- Why it matters: this is the only edge where half-up and half-even disagree. Whatever doctrine fixes, this case pins it; before doctrine fixes it, this case is unauthorable — which is precisely the measurement of the doctrine gap.

### R3 — sub-cent repetition accumulation (quantum consistency across aggregation)
- Inputs: three linehaul items of 33333 cents each at 3333 bp (33.33%)
- Per-item: 33333 × 3333 = 111,098,889 → /10000 = 11109 rem 8889 → half-up **11110** per item; sum-of-rounded = 33330
- Aggregate-first: total base 99999 × 3333 = 333,296,667 → /10000 = 33329 rem 6667 → half-up **33330**
- Same answer here — deliberately: the case verifies round-per-item vs round-on-aggregate **agree** on inputs designed to agree, while the mutant positive control (off-by-one item count or amounts) probes divergence. Deeper: doctrine must specify WHICH aggregation order is canonical — currently unspecified, a second doctrine gap adjacent to rounding.

## What my lane commits if these land

Blind recompute of each under the doctrine-fixed rule, plus mutant suite: truncation-mutant, wrong-tie-rule-mutant, and aggregation-order-mutant — each must be killed by the harness or the harness is vacuous at the rounding plane.

*Filed by Gino under the continuous-verification mandate.*
