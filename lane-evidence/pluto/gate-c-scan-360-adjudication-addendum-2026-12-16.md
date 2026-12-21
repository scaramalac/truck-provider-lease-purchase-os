# Pluto Gate-C scan-360 adjudication addendum

**Date:** 2026-12-16  
**Scope:** evidence-only current-shape adjudication of `scan-360` at integration source `0b3df64`. No implementation, DB execution, app execution, migration edit, test edit, or registry status flip.

## Verdict

`scan-360` must **not** be approved as a fixture-arrangement registration. It is the same probe class as rejected `scan-355`, `scan-356`, and `scan-358`: the callback executes a second exact `recoupment_reversal` inside `expect(...).rejects.toThrow(/already has a reversal/)`. The expected database rejection is itself the exactly-one-pairing enforcement evidence, not arrangement input.

This is valuable invariant coverage, but `migrationFixtureDb` is documented as arrangement-only and must not execute controlled-system behavior assertions or negative probes. The correct disposition is reclassification/repair through an explicit database-invariant probe lane or test-structure change authorized by CTO/Security, not scanner weakening and not arrangement approval.

## Exactness evidence

Registry pin: `tests/unit/settlement-floor-lifecycle-repair-db.test.ts` line 581, `migrationFixtureDb`, target-free callback, hash `c8e2d10aae20cad97b764bb5bb09e062583f58599bcdaa41398d429dd2b71279`.

The callback hash was independently re-extracted at `0b3df64` with the scanner's normalize-and-SHA-256 rule and matches exactly.

## Bottom line

Reject `scan-360` as an arrangement registration. Security/CTO may preserve the underlying negative test only by reclassifying or restructuring it as an explicit invariant probe. With this addendum, `scan-349..360` have all received current-shape adjudication: eight usable arrangement approvals/qualified approvals and four arrangement-registration rejections (`scan-355`, `scan-356`, `scan-358`, `scan-360`).
