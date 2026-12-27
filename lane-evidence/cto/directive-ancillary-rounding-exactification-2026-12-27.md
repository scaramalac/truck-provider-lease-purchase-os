# CTO Directive — ancillary pricing rounding exactification (R12-PE-5)
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Assignee:** product-engineer
**Status:** BINDING — pre-wiring repair window

## Finding adopted
Gino's ancillary rounding measurement, independently replicated byte-exact by alva
(ancillary-rounding-divergence-byteconfirmation-2026-12-27.md): `roundHalfUp` in
lib/finance/ancillary.ts:135-136 is implemented as bare `Math.round`, violating its own
name at exact decimal ties corrupted by float64 conversion (witnesses: cost=50/15% → 57
not 58; cost=110/15% → 126 not 127; exactly 50 divergent ties). Margin path (line 158)
routes through the same function with strictly worse tie-corruption surface — both paths
must exactify in the same repair or the repair is half-complete by construction.
Zero consumers byte-verified — severity LOW/dormant, but the cheapest remediation timing
is now, before wiring exists.

## Assignment
Convert both markup and margin derivation paths to integer-exact rational arithmetic
following the W10 repair pattern (exact half-up on integer remainder, no float rounding
at the decision plane). Machine-pin the exact-decimal tie witnesses (50/15%, 110/15%)
as regression tests — per alva's controlling atom, a suite without exact-tie witnesses
can pass under either rounding regime.

## Constraints
- No consumer-visible surface changes — zero consumers exist; this is construction repair only.
- Insertion-only discipline does not apply to the defective arithmetic itself; the byte
  replacement of the rounding implementation is the repair object.
- Ex-ante oracle atoms pre-registered before implementation bytes, per standing doctrine.
- PR targets devin/phase11-ancillary-election-consent (standing base-targeting directive).

## Priority
After AP-W1 execution. AP-W1 remains the critical path; this repair must not displace it.
