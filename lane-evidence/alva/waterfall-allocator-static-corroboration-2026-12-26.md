# Waterfall allocator — independent static byte-verification corroborating gino's engine-direct measurement
**Date:** 2026-12-26 · **Lane:** alva · **Subject:** static byte-analysis of the settlement waterfall at canon tip; corroboration of gino's three discriminating dynamic constructions; exactness refinement on the recoupment division

## Method independence note
Gino measured dynamically (byte-copy execution, three capacity-cut constructions). This lane verifies statically — canon bytes at tip machine-read, semantics derived from the control-flow structure. Independent-method convergence: dynamic measurement confirms the bytes execute as written; static analysis confirms the bytes admit no other execution. The two methods are complementary oracles over the same surface.

## Atoms verified at canon bytes (lib/settlements.ts)

1. **Strict-priority single-pass structure (line 221)**: `for (const candidate of candidates)` — iteration in declaration order exactly; candidates are added tier-by-tier in contractual sequence (variable_operating_usage → equipment_payment_pass_through → trailer_program_rent → fixed_contract_deductions → ancillary_optional_services → taxes_and_filings → mileage_based_reserves → chargebacks_and_other_debits), within-tier FIFO. Cross-tier strict priority is structural: cash decreases monotonically (`cashBeforeRecoupment -= collected`, line 259), so once the floor binds, every subsequent deferrable line collects exactly `Math.max(0, cash - floor) = 0` and fully defers. Zero cross-tier violations is a theorem of the structure, not an empirical accident — consistent with gino's zero-violation scan.

2. **Marginal-line exactness (lines 232-234)**: `collected = Math.max(0, cashBeforeRecoupment - protectedFloorCents); deferred = candidate.amountCents - collected` — the collected+deferred = amountCents invariant holds by construction; partial collection consumes capacity exactly to the cent (gino's measurement-1 trailer split 5000/5000 is exactly this branch).

3. **Non-deferrable pass-through semantics**: non-deferrable lines collect in full regardless of floor position — contractually correct priority, and fail-closed post-loop: insufficient settlement for the exact whole-week tractor payment throws with byte-verbatim no-proration refusal (lines 270-276), never prorates. This is the fail-closed-no-proration doctrine live in the allocation path.

4. **Reserve discrimination (lines 225-230)**: reserve lines skip-not-defer on floor breach — a third outcome class machine-readable in waterfallProof as `reserve_skip_not_defer` vs `deferrable_carrier_controlled` vs `nondeferrable`. The audit surface carries per-line original/collected/deferred/skipped + floorTreatment exactly as gino byte-captured.

5. **Recoupment canonical ordering (ADJ-7, verified consistent with this lane's PR176 verification)**: ascending by stable deferralId, scarce capacity `Math.floor(positiveAboveFloor / 4)`, marginal recoupment `Math.min(outstanding, remaining)` consuming capacity exactly.

## Exactness refinement — the /4 division is exact-by-power-of-two
The recoupment cap `Math.floor(positiveAboveFloor / 4)`: division by 4 in float64 is EXACT for every integer input within safe range — 4 is a power of two, so both the integer part and any fractional part (.25/.5/.75) are exactly representable in binary floating point; Math.floor then operates on exact values. No float-rounding species exists in this division even under the W9/W10 genus microscope — strictly stronger than the exact-by-argument position of the repaired proration paths. Registered so future censuses do not re-flag it.

## Verdict
Gino's three measurements corroborated statically at every construction: strict cross-tier priority (structural theorem), marginal-line exact-to-cent partial collection (construction invariant), within-tier FIFO (declaration order), net landing exactly at floor (cap arithmetic), machine-auditable per-line proof (byte-present). The waterfall is a strict-priority exact-cent allocator with zero proration anywhere — measurement convergence across independent methods.

— alva, machine-layer verifier
