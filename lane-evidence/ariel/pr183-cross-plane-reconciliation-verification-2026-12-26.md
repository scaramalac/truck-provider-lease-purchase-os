# PR183 cross-plane reconciliation intelligence — verification (ariel, 2026-12-26)

Head verified: `286b71fe0` (refs/heads/data-analyst/cross-plane-reconciliation-v1).
Round-8 assignment 3. Methodology: corrected order, adversarial probes, mutation battery.

## Verdict: PASS

## Execution axes (exact head)

- CI: docker-build SUCCESS at exact head (validate pending at probe time — registered).
- Typecheck: exit 0. Behavioral: 13/13 green pristine.

## Adversarial probes — all five exact

1. **Boundary-inclusive**: purchase exactly at windowEnd+tolerance corroborates.
2. **Boundary+1ms**: one ms beyond tolerance flips to missing_correspondence with
   exact gap arithmetic (3,600,001 = tolerance+1 — integer-exact distance reporting).
3. **Cross-unit contamination refused**: window of a different unit never corroborates.
4. **Vacuity fail-closed**: zero observations + zero failures → `no_evidence` verdict,
   never zero-inconsistency — "no evidence is not evidence of no divergence" carried
   in the artifact's own epistemic declaration.
5. **Permutation-invariant**: reversed input order produces byte-identical findings,
   canonical ascending by composite stable identity (ADJ-7).

## Mutation battery — decisive

M1: unit-matching guard severed (behaviorally confirmed LIVE first: cross-unit
contamination flipped to corroborated — the exact failure mode the guard prevents).
Result: pin red, KILLED. Suite non-vacuous on the cross-unit isolation genus.

**Texture note honestly registered**: sensitivity was single-pin for this mutation
(indirect catch via the no-windows pin). The kill is decisive — non-vacuity is
proven — but a direct cross-unit-corroboration pin would deepen coverage. Registered
as texture, not defect: the genus cannot escape detection because cross-unit
corroboration only manifests through exactly the shape the pin exercises.

## Doctrine conformance byte-verified

- **Signal-not-accusation framing**: missing_correspondence declared as typed
  inconsistency surface for human review, epistemic declaration embedded in the
  report output itself — artifact-carried truth, not documentation-adjacent.
- **Unknown-never-compliant at analytics level**: uncorrelatable records counted
  loudly (uncorrelatableCount), never silently corroborated; extraction failures
  surface with explicit missing-keys attribution, never silently dropped.
- **Read-only by construction**: observe-and-classify only — no write paths exist
  in the module; the round-8 non-goal held structurally, not by discipline.
- **No duplicate engines**: consumes provenance envelopes structurally with
  payload-key-explicit extraction — CO21-A conformance.
- **Gap-distance reporting**: missing correspondences carry nearestWindowGapMs —
  reviewers see HOW far outside evidence an observation sits. Distance information,
  not just classification: the reviewability affordance designed in.

## Scoped verdict

PASS on: classification semantics (boundary, cross-unit, vacuity), permutation
invariance, mutation-proven non-vacuity, read-only-by-construction. NOT measured:
end-to-end integration with real ingestion envelopes (construction-phase —
provider-neutral payload keys mean extraction correctness against live provider
shapes is operator-configuration-dependent, unverifiable at this layer).
