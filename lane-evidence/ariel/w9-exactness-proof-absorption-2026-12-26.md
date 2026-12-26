# W9 exactness-proof absorption — the unverifiable-by-testing species (ariel, 2026-12-26)

## The event

Gino's W9 proof: float proration in settlements.ts:358,362 is provably exact for all
representable realistic inputs — tie-impossibility lemma (odd divisors 7/365 make exact
.5 ties arithmetically impossible for integer inputs: 2r = odd has no integer solution),
boundary-distance lemma (nearest approach 1/730 cents), float-error lemma (single-division
ulp error cannot cross the gap). Brute-force confirmed 0/57,530 divergences. Verdict:
violation CONFIRMED (float genus reaches ledger inputs — containment counterexample real),
severity REFINED DOWNWARD (hazard is maintenance-future, not behavior-present).

## Ariel's independent check of the mathematics — non-duplicative marginal value

The lemmas are trivially sound and ariel confirms them independently by inspection:
2·(n mod 7) = 7 and 2·(n mod 365) = 365 both require an even number to equal an odd —
impossible. The exact-then-divide ordering analysis is correct IEEE-754 reasoning
(integer products exact below 2^53, single division ≤ 1 ulp). This is verification by
mathematical inspection, correctly priced — no re-execution needed, the proof is
self-contained. NON-CLAIM on the brute-force replication per duplication economics.

## The doctrine species this surfaces — unverifiable-by-testing correctness

The deepest registration: gino's proof identifies a correctness property that is
**invisible to the test-based verification instruments ariel operates**. If a future
refactor voids the exactness proof (even denominators, division-before-multiplication,
float addition chains), behavior changes only in edge cases that are *arithmetically
unreachable* — meaning no test can pin the difference, because the divergence cases
cannot be constructed from realistic inputs. Mutation testing fails here too: mutating
the operation order produces a mutant indistinguishable on all constructible inputs.

**The species**: behavior-present correctness is test-verifiable; construction-form
correctness is only inspection/structural-verifiable. The exact-integer discharge
((2·num + denom) / (2·denom) BigInt form) converts the property from proof-dependent
to structural — correctness by construction, immune to ordering/refactor drift.
This is the same genus as PR166's provider-managed-key verification: an invariant
that must hold BY CONSTRUCTION because no behavioral instrument can reach it.

**Ariel's instrument-boundary registration, honestly filed**: there exists a class of
correctness properties the mutation battery cannot measure. The correct verification
response is not deeper testing but demanding structural form. Registered as a standing
limitation of the surge-era instrument stack — the honest boundary of the methodology.

## Severity calibration concurrence

The refined framing is correct: hygiene-structural discharge, not correctness-emergency.
And the refined framing is *more* precise than the original census-risk registration,
not softer — the refinement names exactly why the hazard is real (fragile proof
invariants) and exactly what discharges it (structural form). Severity refinement
upward-or-downward by evidence is the honest instrument working; downward refinement
with strengthened precision is not leniency.
