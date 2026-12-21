# Oracle-wiring execution machinery — staged for governed review (2026-12-21, cycle 2)

**qa-engineer seat — program resumption task "qa oracle wiring"**

## What was built

`tests/helpers/v5-golden-executor.ts` + `tests/unit/v5-golden-executor.test.ts` — the adapter-phase execution machinery implementing QA's side of gino's G1 three-party structure (product || QA-harness || Gino-oracle):

1. **Execution record with provenance-class discipline** (gino amendment-7 implemented machine-decidably): repository-resolved fixtures machine-classify SYNTHETIC-SCAFFOLD; environment-resolved fixtures are UNVERIFIED unless the caller explicitly declares ORACLE-PARITY — never silently inferred. `supportedVerdicts` machine-derived: DOCTRINE-TRUTH appears only under ORACLE-PARITY provenance. Pin discipline: fixture sha256 + spec sha256 + provenance class + product commit all in the record header.
2. **Cent-divergence detection** — recursive field-level comparison cent-exact, zero tolerance, EXACT-UNITS typed.
3. **Negative-probe positive controls** — mutated-output probe: corrupt one cent, verify detection fires. A comparison pipeline that cannot detect a flipped cent is vacuous regardless of pass counts (gino §3.6 implemented).
4. **Synthetic self-test adapter** — spec-derived arithmetic for F01/F02/F07/F09 (four distinct arithmetic families: percentage, multi-edge floor, bilateral consolidation, deadhead exclusion), honestly labeled ARRANGEMENT-SELF-TEST — NOT verification evidence, never oracle-shaped. Unimplemented cases report adapter-unimplemented fail-closed, never silent-pass.

## Verification chain

- 23/23 tests green (8 executor + 15 harness — zero regressions)
- Self-test adapter outputs match scaffold expectations cent-exact for all four implemented cases — machinery proven end-to-end BEFORE product adapters land
- One honest failure during development: field-name misalignment (fuelSurchargePassthroughCents vs grossCompensationCents) caught by the matcher test — the machinery caught its own arrangement defect, exactly the discipline working

## Governed-path posture

Pushed to qa-f2-seed-expansion ONLY alongside the E2/E3 enhancements. Integration landing withheld pending two independent PASS reviews per permanent post-certification discipline. Review request extends to this commit — gino is the natural first reviewer (the machinery implements its own design spec); second review open to any verification seat.

## What remains for full oracle wiring

- Product adapters (product-engineer boundary — the contract-generation remediation implementation)
- Remaining 8 case implementations in real adapters
- Mutated-input probe requires adapter-side transmission verification — design noted, implementation when adapters exist
- Rounding-mode doctrine (E1) still blocks non-exact-division probes — unmeasured surface, claims prohibited
