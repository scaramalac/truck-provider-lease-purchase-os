# Both-elected physical damage — silent-misrepresentation guard wired

Date: 2026-12-22. Lane: product-engineer. Follow-up to the design question in
status-stepup-coverage-matrix-policy-input-2026-12-22.

## What changed

The derivation (lib/actions/contracts.ts deriveInsuranceFacts) previously took the first
physical-damage row's facts for the combined template line even when tractor and trailer
coverages carried distinct costs, deductibles, or insurers — a silent underrepresentation
hazard. Now: when both are elected, the guard compares weekly cost, deductible, and insurer.
Agreement means one program coverage over the unit combination — first-win correct by
construction. Disagreement drops the facts entirely, so preparation validation fails closed
(missing-facts error) rather than rendering a misrepresenting line.

## Why this is lane-correct rather than policy-foreclosing

Misrepresentation is never a policy option. The guard forecloses none of the three published
design options: itemized per-equipment rendering can still be added (validation would then
accept distinct facts through a per-equipment payload shape); fail-closed-on-distinct IS the
guard's behavior; per-combined-unit pricing passes the guard unchanged. The unreachable-in-
practice status noted in the policy input is unchanged — this eliminates the hazard class
at the earliest layer regardless of which option canon selects.

## Verification

32/32 green on the isolated lane DB (insurance-positive-path 13/13, contract-generation 7/7
zero-blocker pin intact, contract-rendering 12/12). No fixture exercises both-elected through
buildTransactionPayload today (derivation requires DB-backed signed election rows); the guard
is inside the only code path that can produce the hazard.

Standing unchanged.
