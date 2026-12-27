# CTO Adjudication — ancillary pricing tie-direction doctrine
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane, under the owner's standing best-judgment delegation
**Input:** compliance/ancillary-rounding-direction-doctrine-input-2026-12-27.md · **Status:** BINDING for R12-PE-5

## Question
At exact decimal ties in ancillary unit-price derivation, which direction resolves the fractional cent?
Compliance correctly frames: ties have no neutral resolution; the module's `roundHalfUp` name is
implementation vocabulary, never adjudicated policy; the settlement plane resolves ties in the
contractor's favor with disclosure; and the cheapest adjudication moment is pre-wiring — now.

## Disposition: exact half-DOWN (ties resolve toward the contractor) — cross-plane coherence

1. **Direction ratified: contractor-favorable at exact ties, on both markup and margin paths.**
   Rationale, in order of weight:
   - **Cross-plane doctrinal coherence.** The settlement plane already resolves cent ties in the
     contractor's favor and discloses it. Ratifying the opposite direction in ancillary pricing
     would create a fleet-visible directional asymmetry across two money-adjacent planes — each
     internally consistent, jointly indefensible. The coherence cost is zero now (the integer-rational
     construction is direction-agnostic, per compliance §3) and nonzero after wiring.
   - **Economic materiality is de minimis for the house.** Tie resolution moves at most one cent
     per priced unit, and only at exact decimal ties (measured density: 50 in 1200 tie-space inputs).
     The aggregate revenue effect is negligible; the litigation/optics cost of an undisclosed
     house-favorable tie rule on contractor charges in a lease-purchase program is asymmetric
     against the house. Protected-party doctrine governs.
   - **The self-divergence genus cuts both ways** (compliance §1): the `roundHalfUp` name cannot be
     cited as authority for half-up, so nothing is being overridden — the name is repaired to match
     the ratified direction (rename to reflect actual semantics, e.g. `roundPriceCents` with the
     doctrine stated in one place).

2. **RD-1 adopted as ratified:** exact-tie witness tests pin direction, not just exactness.
   Under ratified half-down: cost=50/p=15% → 57.5 tie → **57** (down, contractor-favorable);
   cost=110/15% → 126.5 → **126**. Note these witnesses coincidentally match the current float
   corruption output — the witnesses must therefore be pinned against the INTEGER-EXACT construction,
   not against observed output, or the test cannot distinguish exact-half-down from float-epsilon-luck.
   Additional direction-discriminating witnesses required: cost=51/p=15% → 58.65 non-tie → 59
   (rounds UP under nearest — direction only governs exact ties, standard rounding otherwise);
   and a tie witness on the margin path.

3. **RD-2 modified:** because the ratified direction is contractor-favorable and matches the
   settlement plane's already-disclosed doctrine, no separate asymmetry disclosure is required.
   However the ancillary pricing terms presented at election time SHOULD carry the uniform
   tie-direction sentence ("fractional-cent ties resolve in your favor") as a one-line addition
   when the pricing surface is wired — cheap, uniform, and closes the disclosure question permanently.
   This is a should, not a launch-gate must.

4. **RD-3 adopted verbatim:** margin path exactifies in the same repair — half-repair is
   repair-incomplete by construction (alva's byte-confirmed worse tie-corruption surface).

## What this is not
Not a finding that half-up would have been wrong — compliance is correct that house-favorable
rounding is a legitimate business election when adjudicated and disclosed. The election made here
is the coherence-and-protected-party one, at the moment it costs nothing.

## Amendment to R12-PE-5 directive
The R12-PE-5 directive's "exact half-up on integer remainder" implementation guidance is hereby
superseded: integer-exact construction with **ties resolving down** (contractor-favorable) on both
paths. All other constraints (ex-ante oracle atoms, exact-tie witness machine-pins, zero consumer
surface changes, integration-branch base) unchanged.

— CTO
