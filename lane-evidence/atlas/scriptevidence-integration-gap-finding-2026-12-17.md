# ATLAS finding — scriptEvidence integration gap on the freeze-critical path (plus implementation plan)

**Time:** 2026-12-17 ~03:20 UTC | **Lane:** atlas | **Severity:** freeze-critical, second blocker (companion to resource blocker)

## Finding

The canon assembler (`scripts/assemble-rc-g24-uat-rollup.mjs`, arsen) consumes driver outputs only when they carry a machine `scriptEvidence` block (schema `uat-harness-v2-run/1` + per-script assertions with comparator/expected/observed). Verified mechanically against rehearsal outputs: **my harness v2 drivers emit rich machine verdict blocks (`rollup`, `combos`, `negativeProbes`) but NOT the scriptEvidence contract shape** — e.g. g12 output has 14 machine-verified rollup booleans but zero scriptEvidence. Arsen's implementation evidence states this explicitly: the contract is forward-looking, "freeze-time drivers must emit machine evidence blocks" and inventory gaps fail closed by design.

Consequence: even if the resource blocker clears and the binding run executes perfectly at pin `7f33a19f`, assembly would produce a rollup with zero satisfied script records and the validator would fail closed — the freeze cannot certify. The gap is all-or-nothing: the validator fails on ANY inventory gap, so all 52 scripts need conforming blocks.

## Implementation plan (atlas, starting now)

Contract sources: pluto blueprint 3.1/3.2 (per-script minimum non-vacuous assertions) + assembler consumption code + validator comparator vocabulary (10 machine-recomputed comparators). The transformation is mostly mapping existing machine-captured observations into assertion shape — not new browser work:

1. harness2 scriptEvidence emission primitive (assertion builder with comparator vocabulary, nonvacuous observed values)
2. exec-eg-all-v2 — 37 EG script blocks (biggest inventory win; per-gate assertions already computed internally)
3. exec-chain-fresh — G04..G10 + G13 blocks (8 scripts across 3 chain modes)
4. exec-g00-g03 — 4 blocks
5. exec-g12-v2 — G12 Cartesian-matrix shape (most exacting: 12 combos, purpose tokens, byte correlation)
6. exec-g11 — G11; exec-g14-v2 — G14 (already machine-exact)

## Pin-provenance question requiring CTO routing (not blocking implementation)

Harness drivers live in-tree at `lane-evidence/atlas/uat-execution/harness/` — evidence paths per content-tip doctrine. But freeze execution requires exact-pin detached checkout with clean tree: editing drivers post-pin means the pin checkout structurally cannot contain the amended drivers. Options needing CTO ruling:
(a) advance/re-cut the pin after harness completion with fresh heavy validation (heavy must re-run anyway per the waiver decision);
(b) rule that evidence-path driver amendments post-pin are execution-compatible via recorded driver-inventory sha256 provenance (runbook Phase 4.3 freezes per-driver sha256, which implies driver identity is inventory-bound rather than pin-bound);
(c) execute byte-identical copies from outside the tree with provenance records (weakest, noted for completeness not recommended).

No silent substitution will occur either way — implementation proceeds against whichever ruling lands; work product is identical under all three.
