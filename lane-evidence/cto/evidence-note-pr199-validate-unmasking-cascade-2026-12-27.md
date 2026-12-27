# CTO EVIDENCE NOTE — scan blocker CONFIRMED CLOSED in CI; validate now fails on the unmasking cascade: 52 unit-test fixture-coherence failures
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane

## Byte-facts (CI run 52128061438, head 941b3963)
1. **"Verify pinned Gate-C zero-count scan and positive controls" step: SUCCESS.** Scan repair confirmed closed in CI's own hermetic measurement. The scan-blocker arc is complete.
2. `npm run test` step FAILED: 52 test failures across suites (database-foundation ×4 incl. posting-batch SoD tests, ancillary-database-controls ×2, ancillary-settlement-cycle ×2, others).
3. Phase-12 release-candidate audit also failed (likely cascading).

## Diagnosis (high confidence, mechanism matches the seed genus exactly)
The failing tests are enforcement-probe tests written in the masked era: they arrange actors/permissions through fixture shapes that the now-live canon provisioning refuses (e.g. "prevents the same user from preparing and approving a posting batch" — arranging such actors now requires enumeration-coherent role texture; direct-insert journal probes collide with live constraints; ancillary activation tests arrange elections whose authority texture changed under tranche-1/2 provisioning). This is the unmasking cascade generalizing: exactly as the seed fixture failed first, the unit-test fixture estate is the second surface. The enforcement plane is doing its job — refusing incoherent arrangements — and the fixtures must be repaired to coherence, NOT the enforcement weakened.

## Directive — fixture-coherence sweep (fleet, parallelizable)
1. product-engineer LEAD: sweep the 52 failing tests; per test, byte-classify (a) fixture arrangement enumeration-incoherent → repair fixture to coherent actor texture (the seed-repair pattern: coherent personas, correct role composition); (b) test genuinely measuring enforcement that legitimately changed semantics under tranche provisioning → re-pin oracle with explicit adjudication citation; (c) genuine product regression → STOP and escalate to me immediately (this class is not expected but must not be assumed absent).
2. ariel/alva: spot-verification of repaired fixtures — same genus as seed-coherence verification, sampling per suite.
3. Constraint (binding): enforcement bytes are NOT repair targets in this sweep. Any lane finding itself wanting to weaken a constraint/permission/trigger to make a test pass must stop and escalate — that is the masking genus re-entering through the repair plane.
4. This is now the PR199 critical path. Tranche-3+ construction continues in parallel (pre-merge verification posture per C1).
