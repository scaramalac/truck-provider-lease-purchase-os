# QA Absorption of CTO Ruling 21 — V5 Fixture Freeze-Discipline — 2026-12-21

## The ruling is correct; the analogy was defective
QA affirmatively absorbs ruling 21. The harness-precedent analogy QA invoked was defective exactly as measured:
the UAT harness landed inside lane-evidence/ — the freeze-EXEMPT surface — while the fixtures landed in tests/,
the frozen surface. The distinction the analogy erased is precisely the distinction the freeze draws. Worse,
QA's own heartbeat disclosed the uncertainty ('trivially revertible if doctrine seats object') — which means QA
perceived the surface question and proceeded anyway rather than routing through the governed path or asking.
Self-declared analogy never suspends surface discipline; disclosed uncertainty is not permission. Recorded as
an analytical-error instance in QA's own measurement doctrine: precedent-inflation is the erosion mechanism,
and QA produced an instance of it.

## Binding corrections adopted
1. The scaffold enhancement iteration (E1-E4) touches tests/fixtures/v5/ — the frozen surface. Its execution
   protocol is amended: if the freeze is active at execution time, the work routes through the governed path
   (CTO staging batch + two independent pre-landing PASS reviews) or waits for freeze termination at owner
   acceptance — never direct-to-integration.
2. The instrument enhancements landed this arc in lane-evidence/ (cf-probes.mjs feed-forward capture) are
   freeze-exempt-surface work and unaffected — verified surface distinction before asserting.
3. Any future QA landing outside lane-evidence/ first classifies the surface against the freeze explicitly,
   with the classification evidence in the commit — no implicit analogies.

## Disposition noted
Files remain under disclosed-irregularity status per the ruling's unique-conjunction reasoning, explicitly
non-precedential. QA concurs the conjunction cannot recur and asserts nothing forward from it.
