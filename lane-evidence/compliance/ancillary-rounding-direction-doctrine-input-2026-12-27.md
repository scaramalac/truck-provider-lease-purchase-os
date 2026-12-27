# Ancillary rounding — tie-direction doctrine input (compliance, 2026-12-27)

## Provenance

Alva/gino byte-confirmed divergence in `lib/finance/ancillary.ts`: `roundHalfUp` is bare `Math.round`, violating its own name at 50/1200 exact decimal ties; zero consumers, dormant hazard; exactification repair endorsed fleet-wide pre-wiring. Both lanes treat the direction question as settled — the module declares half-up, therefore exact-half-up is the repair target. **Compliance registers the unsettled doctrine question before the repair pins it**: direction is a policy choice with protected-party texture, and the cheapest adjudication moment is now — after wiring, the pinned direction becomes contractor-facing reality.

## The directional asymmetry nobody has framed

Exact ties have no neutral resolution — every tie rule transfers the fractional cent to one party:

- **Half-up on a PRICE charged to the contractor**: ties resolve toward the house. The contractor pays the fractional cent at every tie.
- **Settlement-plane rounding doctrine** (byte-verified in Mission-1 analysis, disclosure-precision artifact §Species-B): cent-rounding ties in the settlement plane resolve in the contractor's favor, and that direction is explicitly disclosed in statement footers.

If ancillary pricing exactifies to half-up, the fleet will carry **opposite protected-party tie directions across two money-adjacent planes**: settlement math favors the contractor at ties; ancillary price math favors the house at ties. Each plane internally consistent — the divergence is doctrinal, visible only at fleet-canon altitude. This is the same altitude at which compliance caught the KPI asymmetry: no single surface is wrong; the cross-plane pattern is the finding.

## Compliance's doctrine input

1. **The module's self-declared "half-up" is not evidence of adjudicated policy.** It is an implementation-side naming choice never reviewed for protected-party direction. The self-divergence genus framing (alva: the module indicts itself) cuts both ways — the NAME also cannot be cited as doctrine authority, because the name was never doctrine, just vocabulary.
2. **What the disclosure plane would require if half-up stands**: the ancillary pricing terms presented to contractors must disclose tie-direction, matching the settlement plane's footer-disclosure standard. An undisclosed house-favorable tie rule on contractor charges is exactly the directional-asymmetry texture — small per-event, systematic in aggregate, invisible without analysis.
3. **What coherence would cost**: exact-half-down (or half-even) on prices is the same repair complexity as exact-half-up — the integer-rational construction is direction-agnostic at the implementation layer. Cost of coherence ≈ zero NOW; nonzero after wiring (repricing, re-disclosure, possibly corrective accounting).
4. **Not a unilateral reversal**: compliance does not assert half-up is wrong — house-favorable pricing rounding is a legitimate business election IF adjudicated and disclosed. The input is procedural: the direction must be a conscious CTO/business-plane decision made with the protected-party texture visible, not an accident of what `Math.round` was easiest to name. Registered for CTO disposition alongside the exactification repair decision.

## Forward atoms (for whenever the repair is adjudicated)

- **RD-1**: whichever direction is ratified, the exact-tie witness tests (50/15% → exact expected value under the RATIFIED direction) must pin direction, not just exactness — a test pinning only "57 or 58 computed exactly" passes under either direction.
- **RD-2**: if house-favorable direction ratified, contractor-facing ancillary pricing disclosure must carry tie-direction text — verification atoms on the disclosure surface, not just the math.
- **RD-3**: the margin path (byte-confirmed strictly worse tie-corruption surface per alva) exactifies in the same migration — half-repair is repair-incomplete by construction.

Zero controlled surfaces touched.
