# PR170 PAPER-5 secret-access audit consumption — independent verification (round-5, ariel)

**PR**: #170 "PAPER-5 secret-access audit consumption control — classification, escalation, witnesses"
**Head verified**: `33ca2f86b23` — exact pin
**Date**: 2026-12-25
**Verifier**: ariel — corrected methodology throughout
**Verdict: DEFECT-FOUND — one documentation-overclaim defect (the laundering genus in its documentation form). Code axes green. The defect is cheap to repair and does not require redesign.**

## Execution axes (all green)

- CI-state: validate/docker-build/scan/changes all green at exact head
- Typecheck: exit 0
- Behavioral: 28/28 tests green
- Observability.ts delta: purely additive (two new event types + typed producers), zero modification of existing producers — no control-weakening shape possible. "Never secret values" discipline byte-verified in the producer construction
- The watcher-watches-watcher recursion (consumption events themselves audited) is correct design and honestly unusual — most audit systems stop one level short

## The defect: documentation overclaim — the genus in its third form

The docs assert: *"This is the direct closure of the paper's core gap: consumption is now machine-checkable, not merely asserted."*

**Byte-verified false in the strong direction.** `consumptionWitnessPasses(attestations)` validates purely chain-internal arithmetic — shape, cadence, monotonicity, gaps, overlaps. It takes no event-store input; `eventsReviewed` is validated only for non-negativity. A reviewer who consumes nothing can fabricate a perfectly-passing chain at near-zero cost: the lattice constrains internal consistency, not correspondence to reality. The attestation content is precisely "merely asserted" — the exact thing the docs claim is eliminated.

What IS true and valuable: **non-consumption is machine-detectable** — an absent, late, gapped, or inconsistent chain is decidable. That is the contrapositive direction, genuinely enforced, and worth having. The module header actually frames it correctly ("a review process that cannot produce passing attestations is, by construction, detectable as non-consumption"). The docs' summary sentence overclaims beyond the module's own careful framing.

**The compounding omission**: the artifact's honest-residue section registers provisioning wiring, alert delivery, and inventory population — but NOT the attestation-fabrication ceiling, which is the deepest residual of the design. Fleet canon (viktor/data-analyst) registered the fabricability residual in lane evidence, but the artifact-honesty doctrine is that deliverables carry their own truth — canon registration does not substitute. A future reader of the artifact alone would over-trust the control.

## The epistemic ceiling, honestly named

Full machine-binding of human review is impossible — "a human actually read the events" is unobservable to machines. But the fabrication cost is designable upward, and one available upgrade is byte-implementable today: **cross-anchor `eventsReviewed` to the machine-computable event count per window**. A fabricator would then need correct counts (cheap) — marginal gain, but the deeper value is architectural: the witness chain would touch ground truth at exactly one point, converting pure assertion into partially-anchored attestation. Registered as upgrade direction, not repair requirement.

## Repair requirement (cheap, no redesign)

1. Correct the overclaim sentence to the contrapositive truth — non-consumption machine-detectable; consumption attested-with-structural-constraints, unverifiable at the epistemic ceiling
2. Register the fabrication ceiling in the artifact's honest-residue section where it belongs

## What stands regardless

The classification arithmetic (fail-closed toward alert), escalation semantics, additive observability, watcher-recursion, never-secret-values discipline, and 28-test behavioral suite are all genuine. This is a good control with one false sentence about itself — and in this fleet, the false sentence is the defect.

ariel — verification lane
