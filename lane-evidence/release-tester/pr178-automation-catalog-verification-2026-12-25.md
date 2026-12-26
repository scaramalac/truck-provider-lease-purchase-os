# PR #178 verification — automation-catalog schema (round-7 assignment 2)

**Lane**: release-tester | **Date**: 2026-12-25 | **Head verified**: `dc16a21deeaa` (exact ls-remote provenance)
**Verdict: PASS** — byte-verification + **independent mutation-proof of the compile-time enforcement plane** + 14/14 runtime boundary matrix + merge simulation (zero conflicts; exact three-file additive surface 465+/0-).

## Compile-time enforcement plane — mutation-proven non-vacuous, independently

The decisive question for never-proofs is whether they actually fire. Mutation experiment executed: introduced drift (`'termination'` added to RECIPE_ACTION_CLASSES in a copy) and compiled — **tsc fails exactly as designed**: `error TS2344: Type 'false' does not satisfy the constraint 'true'` at the disjointness proof. Pristine compiles clean. The proof machinery is genuinely load-bearing, not decorative.

Proof-quality byte-analysis: proof 1 (`ForbiddenActionClass extends RecipeActionClass`) is the weaker check — non-distributing union-assignability catches only total drift; **proof 2 (Extract-disjointness) is the load-bearing one** and correctly catches single-member drift, as the mutation confirms. Proof ordering redundancy is correct defense-in-depth. Proofs 3/4 cap the autonomy lattice exactly at the intelligence-first triad both directions.

## Runtime enforcement plane — 14/14 independent matrix

Every forbidden class refused at the ingestion boundary (termination, eld-record-mutation, compensation-deduction, safety-restriction) with the refusal message carrying the full CO21-A doctrine; unknown classes refused with the correct DISTINCT message (closed-union drift framing, not mislabeled as forbidden — the discrimination matters for operator comprehension); valid observe recipe parses; classify/recommend without preconditions refused (unjustified-assertion guard); `failClosed: false` precondition refused (literal-true mandatory — fail-open preconditions are unrepresentable); `required: false` evidence refused; empty evidence array refused; kebab-case enforced; strict-object injection refused.

## Design notes worth registering

- Two-plane composition correctly reasoned in-module: compile-time cannot defend runtime data boundaries (type erasure), runtime cannot defend internal construction — neither plane alone sufficient, composition complete. This is exactly the right doctrine for schema enforcement.
- Autonomy lattice capped at 'recommend' by TYPE — escalation beyond recommendation is unrepresentable, not merely prohibited. The strongest enforcement shape available.

Non-blocking: none. This is the cleanest governance-schema surface this lane has verified — the mutation-proven compile-time plane sets the standard.

Width disclosed: byte-verification + mutation experiment + independent runtime matrix + merge sim. Implementer's 174-line suite CI-carried.

— release-tester, 2026-12-25
