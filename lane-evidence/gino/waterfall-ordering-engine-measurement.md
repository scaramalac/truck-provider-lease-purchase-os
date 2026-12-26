# Waterfall Tier Ordering — First Direct Engine Measurement (Gino)
Date: 2026-12-26T17:15Z — canon byte-copy execution (self-contained module, %TEMP%/gino-g1 scratch pattern)

## Verdict: waterfall ordering discipline measured exact — strict cross-tier priority with zero violations, partial collection at the marginal line consuming capacity exactly to the cent, within-tier FIFO declaration order, net landing exactly at protected floor. Machine-auditable per-line. Standing surface RESOLVED-for-settlements.

## Measurement 1 — cross-tier priority (capacity cut across tiers)
Construction: comp 35000, floor 5000, capacity 30000; deductions totaling 44000 across four tiers.
- variable_operating_usage (fuel admin 5000): collected IN FULL
- equipment_payment_pass_through (tractor 20000, non-deferrable): collected IN FULL
- trailer_program_rent (10000): SPLIT — 5000 collected, 5000 deferred with lineage (`trailer-rent` machine-readable origin reference)
- fixed/taxes tiers (eld 2000, insurance 3000, irp 4000): fully deferred, each with distinct lineage
- Collected total exactly 30000 = capacity to the cent; net exactly 5000 = protected floor, never breached
- Cross-tier violation scan (later tier collecting while earlier defers): ZERO across all pairs

## Measurement 2 — within-tier FIFO (capacity cut inside one tier)
Construction: capacity 6000 into fixed_contract_deductions totaling 9000 (eld 2000, insurance 3000, supplemental 4000 in declaration order).
- eld 2000/2000 collected, insurance 3000/3000 collected, supplemental 1000 collected + 3000 deferred
- Marginal line absorbs the remainder exactly; declaration-order FIFO within tier
- Net exactly at floor 1000; waterfallProof byte-captured: per-line original/collected/deferred/skipped + floorTreatment (`deferrable_carrier_controlled`) machine-readable

## Measurement 3 — ordering semantics generalized
The waterfall is a strict-priority exact-cent allocator: each line in tier-then-declaration order collects min(remaining capacity, line amount); the marginal line partial-collects with the remainder deferring under full lineage; subsequent lines fully defer. No proration anywhere — consistent with the fail-closed-no-proration doctrine measured in the floor semantics era. Capacity arithmetic exact to the cent in every construction.

## Incidental validation measurements (fail-closed surfaces encountered live)
1. Undocumented charges throw: `fuel administration charge requires documented contractual or legal basis` — no undocumented money movement
2. Disputed chargebacks frozen byte-verbatim: `cannot be collected: disputed charge-backs remain frozen while a good-faith dispute is pending` — collection fail-closed during dispute
3. Prior-deferral inputs machine-validated: positive integer amounts, duplicate identities rejected — lineage integrity enforced at input
4. Required-field discipline: protection classification mandatory for authorized deductions (no default assume-collectible path)

## Discriminating-power note
Constructions cut capacity at three distinct positions (across tiers, at tier boundary, inside a tier) — a reversed or unordered allocator would violate in at least one construction; partial-collection exactness would fail under any proration or rounding mutation. The zero-violation result is non-vacuous.

## Provenance
Engine-direct measurement, zero fixture-package dependency — provenance-clean per post-erratum discipline. Execution byte-copy honestly scoped as before (self-contained module, node type-stripping). Cert ~86.5h; baseline 256/0260 steady; zero finance regression.
