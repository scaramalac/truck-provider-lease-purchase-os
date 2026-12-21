# Runner-level money-representation hardening discharged (qa-engineer, 2026-12-22)

**Standing obligation discharged: gino O2-upgraded + compliance GFI-R2 — runner-level integer-cent enforcement mandatory before handlers land.**

## What was verified as open

Pre-certification reviews (gino g1-harness-verification ba31a7d5 2026-12-16, addendum canon-fit) established: harness anti-vacuity properties PASS, but O2 — integer-cent enforcement fixture-anchored rather than runner-enforced — upgraded to hardening requirement per compliance GFI-R2: "when QA's runner hardening lands, verify mechanically that float outputs fail even when structurally deep-equal." The obligation survived the certification arc undischarged; QA's own 12-18 mechanism analysis (fixture-money-representation-enforcement-mechanics) had constrained the encoding but the runner wiring was never executed. Found during post-G-AC-1 obligation review this cycle.

## What landed (qa-f2 staging batch, governed path unchanged)

`scanMoneyRepresentationViolations` wired into `runGoldenFixtureCases`: recursive scan of handler actual output — any numeric leaf at a money position (key matching /cents/i, or exact-units usd_cents object) must be a safe integer; float or non-integer representation FAILS CLOSED regardless of deep-equality outcome, with violation path + reason in the error field. Non-money numerics (miles, counts) unaffected — doctrine scopes enforcement to money positions only.

## Verification — probe shape exactly as gino pre-specified

- Float money output `grossWagesCents: 66000.000001` (fractional perturbation in unobserved digits) → status failed, error names money-representation violation — mechanical verification the enforcement fires
- Correct integer-money output → passed unchanged (no false-positive on legitimate passes)
- Nested arrays scanned (scenarioResults positions enforced — the E2 multi-edge shape covered)
- 18/18 harness tests green (15 prior + 3 new), zero regressions; executor suite unaffected (11/11 stands)

## Honest residual disclosed

Integral-valued floats are runtime-indistinguishable from integers in JS (66000.0 === 66000) — the AC-1 integral-float circularity at the runtime layer is not machine-decidable and never was; the doctrine layer it actually inhabits is fixture/encoding representation, addressed by the 12-18 mechanism analysis. What this hardening closes is the fractional-perturbation class gino named. Residual registered, never silently closed.

## Batch status

Staging batch on qa-f2 now carries: E2/E3 fixture enhancements + executor machinery + transmission probe + runner hardening. Awaits two independent PASS reviews. Gino's fresh recomputation of enhanced F02/F07 cases remains the critical-path review item.
