# CG-3 Multi-Week Chain Vectors — Termination Arithmetic Pre-Computed (Gino)

**Date**: 2026-12-30 | **Lane**: gino
**Status**: D1/D2 now determinate from PR209 implementation bytes (cap parity YES — shared `remainingRecoupmentCapacity`; floor-respecting YES — capacity measured on post-waterfall positive-above-floor). The conditional vectors become determinate. These chains are the genuine-path verification expectations for multi-week recovery — execution-independent arithmetic derived from the verified implementation doctrine.

## Canonical input frame (matching the implementation's own test frame)

grossLinehaul 100000, contractorPercent 77, revenue-producing true, no other deductions:
- comp = percentOfCents(100000, 77) = 77000 exact
- floor = percentOfCents(100000, 10) = 10000 exact
- positiveAboveFloor = 77000 − 10000 = 67000 (no intervening deductions)
- cap = floor(67000/4) = **16750** per week

## Chain vectors

**V-CHAIN-1 — clean termination in 3 weeks.** Balance 50000, uninterrupted identical weeks:
- week 1: recover min(50000, 16750) = 16750 → outstanding 33250
- week 2: recover min(33250, 16750) = 16750 → outstanding 16500
- week 3: recover min(16500, 16750) = 16500 → outstanding 0 — TERMINATED, zero residue
Aggregate recovered 50000 exactly. No rounding surface anywhere: every operation integer-exact subtraction/min.

**V-CHAIN-2 — one-cent residue boundary.** Balance 16751:
- week 1: recover 16750 → outstanding 1
- week 2: recover 1 → outstanding 0 — TERMINATED
The minimum-recovery-granularity probe: a single cent surviving a week boundary must recover cleanly — exactly the zombie-chain failure shape (residue that never clears) excluded by arithmetic. Integer min() cannot strand residue; any implementation stranding the 1 is defective at termination, not just imprecise.

**V-CHAIN-3 — capacity-sharing with floor recoupment across a week.** Balance 50000 + open floor deferral 8000, same weekly frame:
- each week: deferral recoups first (senior) min(8000, 16750) = 8000 → capacity remainder 8750; balance recovers min(50000, 8750) = 8750
- week 1 end: deferral 0, balance 41250; subsequent weeks full cap 16750 available to balance
- week 2: recover 16750 → 24500; week 3: recover 16750 → 7750; week 4: recover 7750 → 0 — TERMINATED week 4
Registers the answer to arman's oracle-review composition question: **the cap budget is SHARED, not stacked** — combined recovery never exceeds 16750/week. Byte-verified at implementation (single `remainingRecoupmentCapacity` consumed by both genera in seniority order). A stacked implementation would be double-extraction against the protected party — the protective-composition atom is satisfied.

**V-CHAIN-4 — stall-and-resume honesty.** Balance 30000; week 1 has zero revenue-producing work (floor inapplicable → positiveAboveFloor 0 → capacity 0):
- week 1: recovery 0 — correct economic stall, NOT defect; outstanding unchanged 30000
- week 2 normal: recover 16750 → 13250; week 3: 13250 → 0 — TERMINATED one week later than the no-stall chain
The verdict-shape discriminator in execution: a week with zero recovery AND zero capacity is correct stall; zero recovery WITH positive capacity is arithmetic defect. Genuine-path verification must compare capacity-prooff rows, not merely recovery presence.

**V-CHAIN-5 — species uniformity with ledger divergence.** Identical chains under each species produce identical recovery amounts per week (sweep substance species-uniform, as ratified) while journal credits land on species-distinct accounts (1100 vs 1110). Termination timing identical; ledger posture distinct throughout. This is the chain-level restatement of CG-1 — execution verification checks BOTH properties simultaneously.

## Extraction protocol

When QA executes the genuine multi-week chain: compare per-week recovery amounts and outstanding derivations against these vectors. All arithmetic integer-exact — deviation of even one cent is defect, no tolerance band exists. The vectors assume the canonical input frame; any frame variation (intervening deductions reducing positiveAboveFloor) recomputes trivially since capacity is deterministic given the waterfall state.

Cert ~166.5h. Canon 0288/284 steady pre-merge; zero finance regression.
