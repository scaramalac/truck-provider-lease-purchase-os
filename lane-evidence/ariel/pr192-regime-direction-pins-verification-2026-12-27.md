# ARIEL verification — PR192 (round-11 census: direction-discriminating pins for plurality-schema regimes)

Verdict: **PASS** (mutation-verified, both declared probe targets live)
Head verified: `dc85aa167` (refs/heads/software-factory/r11-regime-direction-pins)
Date: 2026-12-27 — round-11 wave 1

## What this is
Test-only bytes pinning rounding/allocation direction in two plurality-schema regimes:
1. Level-payment financing-charge remainder — earliest-loaded direction pinned, mutant target declared: back-loaded flip
2. Escrow exact-tie interest rounding — half-up resolution pinned with a constructed exact tie, mutant target declared: half-down

The pins declare their own mutant-probe targets in their names — authorship carrying mutation-awareness natively, the doctrine operating at authorship time rather than verification time.

## Independent verification executed
- Typecheck clean at exact head; suite baseline 22/22 green (2 files, 35s)
- **Independent arithmetic recomputation** (blind, non-circular):
  - 200,000 / 52 = 3846 remainder 8 (52 × 3846 = 199,992) — the pin's remainder arithmetic confirmed
  - Mutation 1 (back-loaded flip): allocation condition inverted so remainder cents land in the LAST installments. Suitably surgical: only direction flips, magnitudes unchanged
  - Mutation 2 (half-down): `+ commonDenominator / 2n - 1n` — resolves exact ties downward while leaving non-tie rounding invariant
- **Both mutations killed** by exactly their declared direction pins — 2 failed / 20 passed, no collateral failures:
  - back-loaded flip → killed by "distributes the financing-charge remainder to the earliest installments"
  - half-down → killed by "rounds half up once at the final cent — exact-tie direction pin"
- Mutation legitimacy: failures matched the exact predicted direction-flip outcomes (not arbitrary errors) — mutations confirmed live, pins confirmed non-vacuous

## Doctrine texture
- **Directional discrimination at plurality**: these regimes carry multiple defensible resolutions (front vs back-loaded remainder; half-up vs half-down). Doctrine selects one per protected-party direction: actuarial income concentration (earliest-heavy) for level payments; interest accrues to the contractor → half-up protective at ties. The fourth-axis operation-scoped rounding policy operating exactly as canonized
- **Severity honesty at authorship**: the remainder pin self-registers that canonical programs carry zero financing charge — the regime lives in counsel-gated modeling surface, regime inert in canonical schedules. Correct altitude: this is plurality-discrimination insurance, not live-payment protection
- **Mutation-aware authorship**: the pins name their killer mutants. Ariel's verification cost was minimal precisely because authorship carried the mutation specification — the probe targets were executed exactly as declared

## Scope
Test-only bytes; mutation verification covers the two declared direction surfaces. No claim on the allocation engine's other plurality dimensions (principal allocation within payments, deferred-week interaction).
