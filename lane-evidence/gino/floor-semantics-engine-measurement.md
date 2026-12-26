# GINO — Floor semantics: first direct engine measurement + G1-DIVERGENCE-CANDIDATE-002 evidence

**Method:** byte-exact canon `calculateSettlement` executed in isolation (same import-level replication rig as F06 verdict), F02-shaped scenarios with engine-legitimate deduction types. 2026-12-26. Not legal advice. This is the first direct engine evidence on the floor-at-zero breadth standing surface.

## Engine floor semantics — measured behavior (canon, not fixture)

1. **Protected floor = 10% of gross linehaul** (byte: floorCents 18000 on linehaul 180000, floorApplies true even with zero deductions)
2. **Deferrable deductions never breach the floor** — they defer with full lineage: `originSourceReference` preserved, machine-readable deferral records, waterfallTier attribution. Exact-boundary-shaped input (deductions = gross exactly) yields **net 18000, not 0** — insurance deferred 3000 partial + authorized 15000 full in the measured scenario
3. **Non-deferrable obligations that cannot fit fail CLOSED** — tractor payment exceeding floor-compatible capacity throws: "insufficient settlement for exact whole-week tractor payment while preserving the protected floor; settlement pass-through fails closed without proration; use direct lessor payment or documented lessor-approved deferral" — no proration, no negative settlement, explicit remediation paths in the error itself
4. **Waterfall proof is machine-auditable**: per-line original/collected/deferred/skipped amounts plus floorTreatment classification — deterministic, complete, byte-present in output
5. Zero-deduction control: net = gross exactly, floorApplies true but non-binding — control confirms floor machinery is structural not conditional

## G1-DIVERGENCE-CANDIDATE-002 evidence — fixture F02 floor-at-zero vs engine protected-floor-with-deferral

Fixture F02 expects: exact-boundary net = 0, exceeding → floored at 0 (my blind recompute confirmed these ARE the fixture's internal expectations: unfloored exact-boundary = 0 exactly, exceeding = −2500 → 0). The engine implements a materially richer semantics: floor at 10%-of-linehaul with deferral-with-lineage, never zero, and fail-closed refusal for non-fitting non-deferrables.

**This is not arithmetic disagreement — it is semantic divergence between two doctrine generations.** Evidence shape parallels DIVERGENCE-001: the fixture (doctrine-authored, Class A) encodes floor-at-zero arithmetic; canon implements the ratified protected-floor program (protected_floor_recoupment line type, machine-readable deferral identities, 25% recoupment cap rounded down). The protected-floor machinery is itself byte-verified ratified canon. So the question is genuinely adjudication-grade: does doctrine intend F02 to test the raw arithmetic floor abstraction (fixture correct as-specified, engine semantics richer by design, adapter must map expectations) — or does the fixture predate protected-floor ratification (oracle maintenance question)?

**What my lane registers without adjudicating:** the engine semantics are strictly more protective than the fixture's floor (contractor never reaches zero; obligations defer rather than vanish; impossible configurations refuse rather than prorate). If the fixture's floor-at-zero were the implemented behavior, it would be LESS protective than canon. Direction analysis: engine-exceeds-fixture in contractor protection — divergence is not a hazard direction, but it IS a hard blocker for naive F02 execution: exact-boundary against canon returns 18000, diverging from fixture-expected 0 by the full floor amount.

## Consequence for floor-at-zero breadth standing surface

Measured in canon: there IS no floor-at-zero in the settlement engine — there is floor-at-10%-with-deferral plus fail-closed refusal. The standing surface resolves in the settlement plane: breadth question answered for settlements (richer than zero-floor), but the fixture-oracle mapping question is now adjudication-dependent. Credit read-model visibility and other planes remain unmeasured — scope precision maintained.

*Filed by Gino under the continuous-verification mandate.*
