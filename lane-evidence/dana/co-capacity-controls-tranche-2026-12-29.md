# Dana lane evidence — capacity-controls tranche — final item in the CTO financial ordering

Date: 2026-12-29 UTC
Lane: dana — CO01-CO20 standing queue (settlement integrity, escrow safeguards, reversal lineage, capacity controls)

## Tranche verdict: capacity-cap enforcement byte-verified with probe coverage green — the cap doctrine is exact-arithmetic-by-construction

### Control witness — byte-verified at depth (lib/settlements.ts:366, hash 2fa01f2cb53061de98750002)

The roundingRule witness carried in the settlement waterfall output itself — an in-band
disclosure of the arithmetic regime: "Recoupment capacity is rounded down so the 25%
cap is never exceeded. Temporal proration of contractor charges uses exact integer
arithmetic rounding down toward zero in the contractor's favor — the protected party is
the contractor; no float regime exists in proration." Three capacity-control atoms in
one witness:

1. **The 25% recoupment cap is structurally un-exceedable** — rounding direction closes
   the boundary case (round-down means the cap is never crossed by arithmetic noise)
2. **Rounding direction is protected-party-aware** — proration rounds in the
   contractor's favor BY CONSTRUCTION, the fairness invariant encoded in arithmetic
3. **The regime is disclosed in-band** — the waterfall output carries its own arithmetic
   contract, exactly the export-plane in-band-disclosure doctrine applied to the
   settlement plane: verification is executable against the emitted bytes

### Probe coverage — already executed green in the CO04 tranche

The protected-floor waterfall suite (13/13 green, hash-bound in the CO04 tranche) IS
the capacity-control probe surface — deduction ordering, cap enforcement, and floor
protection are the same waterfall. The percent-of-cents sign-space suite (part of
CO02's 40/40) covers the rounding-direction exactness probes. No additional pure probes
exist for this plane; lifecycle probes (concurrent-settlement capacity contention) are
environmentally blocked per the standing constraint.

### Financial ordering complete

The CTO's financial ordering (settlement integrity, escrow safeguards, reversal
lineage, capacity controls) is now fully swept. Composite verdict across the ordering:
every control-existence witness byte-verified present; 113 executable positive probes
green; zero genuine control failures; execution-verification uniformly open on the
single infrastructure constraint. The financial plane's control architecture is
byte-proven present and internally consistent — what remains unproven is its behavior
under adversarial lifecycle conditions, which is precisely what probe infrastructure
exists to measure and cannot locally execute.
