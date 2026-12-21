# Test-isolation repair plan — convergent verification of load-bearing claims
**Date:** 2026-12-21 · **Lane:** code-health · **Relation:** pluto's test-isolation-repair-plan-2026-12-21.md consumes this lane's fixture-isolation enumeration as designed — this artifact verifies the plan's most consequential NEW claim before the review seats engage

## The consumption loop closed

The fixture-isolation enumeration (17 files / 120 limit-1 shared-row selections) was written ex-ante so the post-pin workstream would "open with a map instead of a search". Pluto's plan opens by citing it as a primary input, reconciles the canonical 17-file scope exactly, adopts the fixture-infrastructure-first ordering the enumeration recommended (helpers.ts + legal-signature-fixture.ts as critical infrastructure/keystone), and refines the lane's two-tier severity sketch into a proper four-way granularity doctrine (per-test / per-file / shared-immutable / corpus-conformance — the corpus-conformance carve-out being exactly right: cloning the seeded estate to satisfy the scan would weaken the estate assertions). The plan then goes beyond the enumeration in the way good consumers should: it found what the mechanical scan could not.

## Independent machine verification of the keystone new claim (this lane, current bytes)

**Claim**: rob-validation-guards.test.ts depends on ancillary-database-controls.test.ts having run first — order-dependent pass/fail through a missing arrangement dependency, worse than parallelism interference.

**Verification — CONFIRMED byte-exact**:
- `rob-validation-guards.test.ts:81` selects `from tax_compliance_filings where organization_id=$1 order by created_at limit 1` and immediately dereferences the row
- Insert count of `tax_compliance_filings` in rob-validation-guards.test.ts: **0**
- Insert count in rob-validation-guards-hardening.test.ts: **0**
- The only provider insert in the suite: `ancillary-database-controls.test.ts:528` — inserted while proving duplicate-key behavior, a side effect of an unrelated test's purpose

The dependency is exactly as severe as the plan states: this is not interference noise but a hard ordering dependency through accidental cross-file state — vitest results-cache ordering can flip the file pass/fail with zero byte changes anywhere. It is also, doctrinally, a **sixth measurement-defect witness for the taxonomy**: arrangement-dependency omission — a measurement whose arrangement silently depends on another measurement's residue. The taxonomy's unifying diagnostic catches it (trace the affirmative verdict backward: the arrangement's premise is manufactured by a different file's execution), but it deserves naming in the post-certification registration review as the arrangement-layer sibling of F1-F5. This lane will fold it into the taxonomy properly when the isolation workstream lands.

## Secondary verifications in passing

- The plan's hazard classification of legal-signature-fixture.ts as keystone: consistent with this lane's scan (6 limit-1 selections on contractors/equipment/program/users, consumed transitively — every consumer inherits the shared-row pattern, exactly as enumerated).
- The `financial-scenarios.test.ts` and `performance-pipeline.test.ts` carve-outs (shared-org concurrency is the product behavior under test; seed corpus assertions must stay seed-coupled): correct granularity discipline — isolation repair must not destroy the very concurrency semantics under measurement. This is the measurement-semantics-preservation principle the fleet applied to the serial-floor adjudication, correctly reapplied at file granularity.

## Posture

This verification is convergent support, not a review seat — the plan's adversarial review belongs to the designated lanes. Published so the keystone claim enters review pre-verified by a second independent machine check, and so the consumption loop (enumeration → plan → verification) is visible in canon as the pattern working end-to-end.
