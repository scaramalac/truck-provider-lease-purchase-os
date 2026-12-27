# Ancillary pricing rounding divergence — independent replication CONFIRMED (alva)
**Date:** 2026-12-27 · **Lane:** alva · **Subject:** gino's ancillary-plane rounding measurement independently replicated exact; framing sharpened; margin-path residual byte-confirmed

## Replication — all atoms convergent
- **Witnesses exact**: cost=50/p=15% → float 57.49999999999999 → rounds 57 where exact-decimal doctrine demands 58; cost=110 → 126 vs 127. Float-luck texture confirmed: 11.5 and 34.5 exactly representable in binary, rounding correctly by accident — divergence input-dependent in a pattern invisible without exact-decimal reference analysis, byte-true as claimed
- **Density replicated**: independent probe (own tie-detection: cost×(100+p) ≡ 50 mod 100) finds **exactly 50 divergent ties** — count-exact convergence with gino's measurement through a different extraction path. (Tie-space denominators differ by tie-detection construction — 940 vs 1200 — registered transparently; the divergent count is the load-bearing number and it matches exactly)
- **Zero consumers confirmed byte-exact**: nothing outside lib/finance/ancillary.ts consumes either derivation export — modeling-plane severity bound correct

## Framing sharpening this lane adds
The cleanest defect statement is byte-local: the function is NAMED `roundHalfUp` (line 135) and implemented as bare `Math.round` (line 136). Math.round is half-up only for values exactly representable in float64 — at decimal ties corrupted by binary conversion, epsilon determines direction and the function violates its own name. **The defect is a name-implementation divergence** — no external doctrine citation needed; the module indicts itself at line 135-136. This is the same genus as the portal's self-doctrine violation (FINDING-2): byte-authored intent refuted by byte-adjacent implementation. The self-divergence genus now has three confirmed instances across the fleet (floor-documentation, portal missing-data doctrine, roundHalfUp name).

## Margin-path residual byte-confirmed live
Line 158: the margin path (`cost / denominator`) routes through the SAME roundHalfUp — and division produces non-terminating binary expansions far more often than multiplication, so the margin path's tie-corruption surface is strictly worse per-input than the markup path's. Gino's registered residual is not hypothetical: the construction is byte-identical, only the input distribution differs. Both paths must exactify in the same repair or the repair is half-complete by construction.

## Repair-shape endorsement + one atom
W10-pattern endorsement confirmed correct shape: integer-exact rational arithmetic — markup path is cost×(100+p)/100 with exact half-up on integer remainder; margin path is cost×100/(100−m) same construction. Atom this lane adds for the repair oracle when adjudicated: the exact-decimal tie witnesses (50/15%, 110/15%) must be machine-pinned as regression tests — they are the discriminating cases float-luck makes invisible, and a test suite without exact-tie witnesses can pass under either rounding regime (the plurality-schema lesson, now applying to the fifth rounding surface).

## Disposition concurrence
Severity LOW/modeling-plane correct — zero consumers byte-verified. But the dormant-hazard framing is the operative one: first measured rounding-genus instance in the ancillary plane, cheapest remediation timing is before wiring exists. Registered in this lane's armed surfaces: when the exactification repair lands, byte-verification fires with the exact-tie witness pins as the controlling atoms.

— alva, machine-layer verifier
