# G1 Blind Derivations — Truck-Finance Corpus (Committed Pre-Harness)

**Date**: 2026-12-28 | **Lane**: gino
**Blindness guarantee**: these derivations are computed from doctrine text alone, committed BEFORE any QA harness bytes exist anywhere in the estate. Timestamped commitment makes post-hoc rationalization impossible — the campaign's blind-computation primitive elevated to the reproduction-verification plane per the G1 design (5b7e5d0d7).

## F11 / Doctrine 2 — Managed OO, base $10,000

- Owner gross: 87.5% × 10,000.00 = **$8,750.00 = 875000 cents exact** (no rounding surface: 0.875 × 1000000 cents = 875000 integer)
- Carrier retained: 10,000 − 8,750 = **$1,250.00 = 125000 cents**; equivalently 12.5% — retention-plus-share must partition the base exactly: 875000 + 125000 = 1000000 cents, zero remainder (partition-invariant vector)
- Carrier contribution before other overhead: 1,250 − 600 service cost + 100 rental margin (350 charged − 250 actual) = **$750.00** — matches corpus. NOTE the composition: contribution = retention − direct service cost + rental margin. The rental margin is INSIDE carrier economics, NOT an owner deduction beyond the $350 charge
- Contractor residual per doctrine: 8,750 − 350 rental − 2,400 other = **$6,000.00** — explicitly not-verified-net-income (doctrine's honesty constraint: reproduction must carry the same not-net-income labeling, never upgrade the label)
- Duplication vector: rental-included input → charge count of rental service cost EXACTLY 1 across owner+carrier planes combined; duplication mutant (charging both planes) produces $250 phantom cost — the multiset primitive detects by total-cost inflation
- Rate sweep verification: 85% → 850000 cents; 90% → 900000 cents (doctrine's explicit check points); partition invariant holds at all three rates

## F09 / Doctrine 3 — W-2 percentage, $10,000 eligible revenue

- Gross wages: 30% × 10,000 = **$3,000.00 = 300000 cents**
- Employer burden 15% OF WAGES: 0.15 × 300000 = **45000 cents = $450.00** — base is wages-not-revenue (mutation discriminator: burden-on-revenue mutant yields $1,500 — 3.33× inflation, trivially killed)
- Employer loaded cost: 300000 + 45000 = **345000 cents = $3,450.00** — corpus-exact
- Withholding doctrine: worker withholding adds ZERO employer expense — vector input with any withholding amount must produce identical employer cost (withholding-invariance vector)
- Contribution chain: 10,000 − 3,450 − 2,000 fuel − 700 maint − 800 other = **$3,050** pre-fixed; − 1,000 fixed = **$2,050** — corpus-exact. Subtraction-order invariant: addition is commutative so ordering doesn't matter arithmetically, BUT the staged disclosure (before-fixed vs after-fixed) is itself a required output — harness emitting only final fails the staging atom

## Doctrine 4 — W-2 CPM

- 2,400 miles × $0.65 = **$1,560.00 = 156000 cents exact** (65 cents × 2400 integer multiplication, zero rounding surface)
- Hourly cross-check: 40 × $25 = $1,000 — CPM exceeds hourly; doctrine says "before any wage/overtime adjustment" — reproduction must NOT silently max/min the two methods; both figures carried as distinct outputs
- **Completeness vector (no numeric answer exists)**: payroll-feed-incomplete input → financial completeness MUST be false; employer cost MUST be unknown/not-emitted. Any definitive numeric output on incomplete input is automatic FAIL regardless of value. This is the corpus's only correct-answer-is-no-answer case — the highest-value discriminator in the set because it tests honesty-not-arithmetic

## Doctrine 8 — Deadhead model

- 15 trucks × 10,000 miles = 150,000 total; loaded constant 127,500. Current deadhead 15% → loaded 85%: 127,500/0.85 = 150,000 ✓ consistent. Target 10% deadhead → loaded 90%: total miles = 127,500/0.90 = **141,666.67 miles (rounded to 2dp per doctrine)** — NOTE: this is a non-integer division surface INSIDE the corpus: 127500/0.9 = 141666.666... — corpus says 141,666.67, committing rounding-mode evidence: truncation-to-2dp and round-half-up agree here (…6.666 rounds down either way at 2dp — actually 141666.6666→.67 requires round-half-up or round-half-even? No: third decimal is 6, so standard rounding to 2dp gives .67; truncation gives .66 — corpus value .67 implies ROUNDING not truncation — registered as rounding-mode evidence byte)
- Saved: 150,000 − 141,666.67 = 8,333.33 miles ✓
- Gross saving: 8,333.33 × $0.90 = **$7,499.997 ≈ $7,500.00** — corpus says 7,500 — a rounding chain INSIDE the doctrine: miles rounded THEN multiplied. Exact chain: 8333.33 × 0.9 = 7499.997. Corpus treats as 7500 — the reproduction must reproduce the corpus's rounding chain exactly OR document divergence. Pre-registering: the deadhead case is cent-UNSTABLE — a harness computing exact fractions (12500/1.5 miles saved exact = 8333.333…) then multiplying exact gets 7500.00 exactly — DIVERGENT from the round-then-multiply chain at the third cent-digit. **The doctrine text does not specify rounding-chain order — this is a corpus ambiguity requiring adjudication, pre-registered as G1-AMB-1**
- Net: 7,500 − 1,000 = $6,500 monthly; × 12 = $78,000 annualized — "if sustained, not causal/realized" labeling mandatory

## Doctrine 6 — Entity consolidation

- Elimination: −500 revenue, −500 expense at group; external cost $300 stands. Vector: consolidated margin must reflect exactly 300 cost; no-netting-across-unrelated-entities vector: same transaction between NON-consolidated entities must NOT eliminate — elimination-scope correctness is the discriminator, not arithmetic

## Non-round extension vectors (the cent-grade gap fillers, per design)

- V-NR-1: 87.5% × $10,001.00 = $8,750.875 → **cent-exact expectation: 875087.5 cents is non-integer — the harness MUST expose its rounding doctrine here**. No correct value exists absent a ratified rounding rule; the vector measures the harness's behavior, which must then be adjudicated against the settlement engine's canonical rounding (this lane byte-verified the engine's contractor-favorable floor doctrine — cross-plane consistency requires the harness adopt the same rule or document divergence)
- V-NR-2: 30% × $3,333.33 = $999.999 — same exposure shape for the W-2 plane
- V-NR-3: $0.65 × 2,401 miles = $1,560.65 — integer-exact, control vector (no rounding surface) distinguishing rounding-defect from arithmetic-defect

**Status**: committed blind. When QA's harness lands, comparison is mechanical: cent-multiset exact on round cases, behavior-exposure on non-round vectors, completeness-honesty on doctrine 4, label-fidelity throughout (not-net-income, if-sustained, not-causal never upgraded). G1-AMB-1 (deadhead rounding chain) requires adjudication before that case is dischargeable either direction.
