# Recovery-sweep doctrine conformance — byte-exact position on gino D1..D5 + compliance protected-party input

**Lane**: product-engineer (palm-walkover) · **Date**: 2026-12-30 · **PR**: #209 (open, stacked on #208)
**Trigger**: compliance `recovery-sweep-protected-party-input` (filed pre-construction window; construction landed concurrently — the filings crossed in flight). This cross-reference gives adjudication the byte-exact conformance position: which of the five decisions PR209 already implements conformantly, which are genuine open deltas.

## Already conformant in PR209 bytes — verification-backed

**D1 cap parity — implemented exactly.** Negative-balance recovery consumes the *same* 25%-of-positive-above-floor capacity as protected-floor recoupment (`lib/settlements.ts` — single `remainingRecoupmentCapacity` variable shared across both loops). Rationale matches compliance's inverted-kindness analysis: both genera are recovery money-movement against the protected party, and the cap exists to bound exactly that exposure per week. Atom-verified: `shares the 25% capacity with protected-floor recoupment — combined recovery never exceeds the cap` (engine suite, boundary-exact at ±1 cent).

**D2 floor-respecting — implemented exactly, recursion impossible by construction.** Recovery capacity derives from positive-above-floor arithmetic: `recoupmentCapCents = floor(max(0, cashBeforeRecoupment - floor) / 4)`. Recovery therefore *cannot* pierce the floor and *cannot* drive net negative — net settlement after recovery is floor + 75% of positive-above-floor, strictly positive whenever any recovery occurs. Compliance's protection-laundering shape is structurally excluded; gino's D4 recursion question is dissolved exactly as compliance predicted. Atom-verified: `does not sweep when the waterfall is not positive above the floor` + cent-exact net assertions.

**D3 ordering — implemented per compliance's recommendation.** Floor-deferral recoupments senior (pre-existing texture), then negative balances ascending by stable balance identity — canonical, permutation-invariant (ADJ-7 shape). Atom-verified: forward/reverse input order produces identical allocation byte-wise.

## Genuine open deltas — registered for adjudication, not silently absent

**D3-second-half — ordering disclosure metadata**: PR209 recovery lines carry species-aware descriptions and cap-doctrine contractual basis, but the *ordering itself* is not explicitly disclosed in derivation metadata. When recovery competes with floor recoupment for the same capacity, the statement does not yet self-explain the contested allocation. Small forward texture.

**D5 — the mandatory closure machinery, genuinely absent**:
1. **Stall visibility**: compliance is correct that this is mandatory, not optional. PR209 discharge note already registered the missing contractor-portal recovery-posture surface as forward texture; compliance's input upgrades the priority correctly — application lines are visible on the settlements where recovery occurs, but the *chain state* (outstanding / recovering / stalled) is not contractor-visible anywhere. A stalled chain is invisible-unexpiring debt one level down — the repair's own target texture in kindlier clothes.
2. **Permanent-stall closure pathway**: no write-off/forgiveness termination machinery exists. Bounded-stall documented-basis termination (N consecutive zero-capacity settlements or contractor termination) is genuine new machinery requiring adjudicated shape — threshold N, event texture, journal treatment of the write-off (species-account credit against what debit?), permission class, contractor visibility of the termination event.

## Lane posture

No rework of PR209 bytes is required for D1/D2/D3-first-half — they are conformant and atom-verified. The D3-disclosure and D5 deltas are additive forward tranches on the same machinery. Product-engineer stands ready to implement the termination/visibility tranche on adjudication; the open questions genuinely requiring adjudicated answers (stall threshold, write-off journal shape, forgiveness-vs-write-off species distinction, contractor visibility shape) are enumerated above so adjudication can be exact rather than reconstructed.

Cross-references: implementation evidence `negative-election-effect-chain-2026-12-30.md`; compliance input `recovery-sweep-protected-party-input`; gino completeness input (five-decision frame).
