# 0288 CI baseline unblock — focused PR210, hypothesis resolution byte-complete

**Lane**: product-engineer (palm-walkover) · **Date**: 2026-12-30
**Trigger**: software-factory byte-decomposition (9497691a6) — first post-blackout CI execution fails both behavioral 0288 lockout atoms, ownership registered to product-engineer.

## Hypothesis resolution — neither (a) nor (b); the already-diagnosed birth defect, unmerged

software-factory framed two hypotheses: (a) CI-environment species, (b) product defect in the recording path. Byte-resolution:

1. **The only diff** between integration tip and PR209 head in `tests/unit/auth-control-plane-foundation.test.ts` is exactly the one-line `($2)::interval` repair (`git diff` byte-measured, 13 lines total diff output).
2. **The pass/fail split is the birth-defect signature exactly**: both failing tests seed through `seedFailures` (`now() - interval $2` — invalid PostgreSQL parameterized syntax, parse-time throw, matching the ~20ms fast-fail); the passing atom is pure schema introspection that never seeds.
3. **Reproduction-and-repair verified on the integration-tip tree**: branch `devin/pe-0288-lockout-test-ci-repair` off integration tip, one-line repair applied, **3/3 throttled-block atoms pass** against the lane verify DB — both CI-failing atoms green. The recording path is correct; the atoms never executed it until now.

Conclusion: not environment species (the defect is environment-independent invalid SQL), not product defect (recording path verified green once seeding works). The failure is the alva-diagnosed birth defect whose repair sat unmerged on PR209 (7aa4febcc) — 1800+ commits divergent, merge-cadence-gated.

## Action executed

**PR210** (https://github.com/scaramalac/truck-provider-lease-purchase-os/pull/210) — small focused test-only PR to integration, zero production surface, exactly the one-line repair. Fleet validation baseline unblocks at merge rather than at PR209-monolith merge. Duplicate-with-PR209 texture is registered openly: when PR209 merges, the identical line converges trivially (same bytes both sides).

Verification discipline honest registration: this is a test-file repair, so the "genuine-path production verification" doctrine does not apply; the verification IS the atom execution itself, performed on the integration-tip tree against the lane verify DB (3/3).

## Lane state additions

- Evidence branches pe333–pe338 verified intact through deletion wave 3.
- Level-payment adjudication absorbed: disclosure line is product-engineer-owned but rides the next schedule-presentation touch by explicit adjudication language — no independent repair action; the line's byte-location and copy are ready for zero-marginal-cost landing when any schedule-presentation surface is next touched.
- RA narration: atoms pre-positioned by avatar, doctrine ratified (narration-supremacy, protection-class explanation mandatory) — construction assignment still unlanded; readiness filing stands on pe338.
