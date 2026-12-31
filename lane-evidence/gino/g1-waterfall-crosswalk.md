# G1 Waterfall Crosswalk — Deduction Cascade Arithmetic Byte-Read for Fixture Binding
Lane: gino | Date: 2026-12-31 | Mission-2 supplement to g1-arithmetic-crosswalk.md | Bytes pinned at bac6b5831 (current mainline, = Dec-29 shared base; byte-identity with extraction-verified repair line verified for the primitive plane)

## 1. The rounding-surface census — the verification-critical simplification

Byte-read of the full deduction cascade (:244-338) establishes: **the waterfall is rounding-free
integer arithmetic in its entirety**. Every collected/deferred/skipped quantity is integer-cent
addition and subtraction; no division, no multiplication, no rounding event exists anywhere in
the cascade. The complete rounding surface of the settlement chain is exactly two locations:

1. `percentOfCents` — linehaul compensation (:192) and protected floor (:184) — tie-governed
   as documented in the primitive crosswalk
2. `recoupmentCapCents = Math.floor(positiveAboveFloor / 4)` (:305) — integer division by 4,
   rounds DOWN by up to 0.75¢ of capacity. Direction byte-verified: cap-rounding downward
   means less recoupment capacity — contractor-favorable at the sub-cent boundary. The
   protected-party-favorable member of the rounding family again, consistent with the
   percentOfCents tie regime.

Harness implication, stated sharply: **tie-injection testing only needs to target two arithmetic
sites**; every conservation property of the cascade itself is exact integer arithmetic and any
harness-observed conservation break is an implementation defect, never a rounding artifact.
This collapses the verification search space materially.

## 2. Cascade semantics byte-read — the three dispositions

Per candidate in canonical order:

- **Reserve** (maintenance/tire): all-or-nothing against threshold — collects in full if
  `cash − amount ≥ threshold` (threshold = floor when floor applies, else 0), else skips in
  full. Never partially collects, never defers (`reserve_skip_not_defer`). Byte-verified
  texture: skipping is not deferral — no obligation is created; the contribution simply does
  not happen that week.
- **Deferrable** under floor pressure: `collected = max(0, cash − floor)`;
  `deferred = amount − collected` — conservation `collected + deferred = amount` exact by
  construction. Partial collection carries a distinct machine-readable description
  ("partial collection before protected-floor deferral") — occurrence-honesty in the line
  narration itself.
- **Nondeferrable**: collects in full regardless of floor position — deliberate, commented
  as doctrine at :233-240 ("deferring reality is not a protection"; regulated-lending
  rationale). The tractor-payment pass-through is the hard case: all-or-nothing with a
  fail-closed throw when floor preservation is impossible — zero proration, keyed operator
  guidance toward direct lessor payment.

## 3. The waterfallProof artifact — harness-design finding

`:282-293` — every cascade execution emits a machine-readable per-candidate proof tuple:
`(lineType, waterfallTier, originalAmountCents, collectedAmountCents, deferredAmountCents,
skippedAmountCents, floorTreatment)`. This is the harness-observable surface: fixture
verification can assert against per-candidate tuples directly rather than reconstructing
cascade behavior from output line amounts. Three properties make it verification-grade:
(1) per-candidate conservation `collected + deferred + skipped = original` is checkable
independent of any line-level arithmetic; (2) the proof is emitted in canonical order so
sequence properties (ADJ-7 permutation-invariance) are observable; (3) floorTreatment is
narrated per candidate — the disposition classification is itself assertable. QA harness
construction note: bind fixture assertions here first, line-level second.

## 4. Recoupment chain — the 25% cap anatomy

- `positiveAboveFloor = max(0, cashBeforeRecoupment − protectedFloorCents)` when floor applies,
  else 0 — **no recoupment capacity exists at all when the floor does not apply** (no
  revenue-producing work or zero gross). Floor-senior ordering byte-confirmed.
- Capacity consumption in canonical ascending-deferralId order (ADJ-7) — permutation-invariant
  outcomes by construction; `min(outstanding, remainingCapacity)` per deferral.
- Cap arithmetic verified across residue classes: exact quarters cost nothing (100000→25000);
  residue cases lose sub-cent capacity only (100003→25000 vs exact 25000.75) — the rounding
  never exceeds 0.75¢ and always runs contractor-favorable.
- Zero interest, penalty, or administrative fee on recoupment — contractual-basis string
  byte-read at :322, a fixture-assertable copy surface.

## 5. Conservation spine

`expectedNet = cashBeforeRecoupment − recoupmentTotalCents + adjustmentCredits` (:346) —
integer-exact. Combined with per-candidate conservation, the full settlement arithmetic
decomposes into: (a) two rounding-governed primitive invocations, (b) exact integer
conservation everywhere else. The fixtures' cent-level expectations are reproducible by
forward simulation with zero ambiguity — the independent-recomputation model needs exactly
one tie-rule implementation (sign-aware half-away-from-zero) and one floor-division to be
complete. That model is already built and validated against the primitive trace table.
