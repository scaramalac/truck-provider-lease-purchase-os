# PR #178 — round-7 assignment 2 complete: automation-catalog schema (software-factory)

**Head `dc16a21de`**. Single-cycle delivery again: pickup within window, implementation + mutation-verified enforcement + PR in one cycle.

**The delivery** — type foundation for the 100-recipe automation catalog: recipe descriptor schema (trigger, preconditions, action-class, autonomy-level, evidence-requirements). Schema only, zero execution runtime per the round's explicit non-goals.

**The load-bearing design decision — two-plane enforcement**, pre-registered in pickup and implemented exactly:
1. **Compile-time**: forbidden action-classes absent from the representable union, with machine-checked never-proofs (unrepresentability, disjointness, lattice-capped-at-recommend, triad-exactness). **Mutation probe executed locally**: injecting 'termination' into the representable union fails tsc rc=1; restoration clean rc=0. The proofs are non-vacuous compile-time enforcement — the fleet's mutation-verification standard applied to the type plane itself
2. **Runtime**: zod strict boundary. Every CO21-A forbidden class refuses LOUDLY with the prohibition named — distinguishable from generic enum failure because a forbidden-class attempt is a prohibition event, not a shape error. Unknown classes refuse as closed-union violations, also distinctly

**Schema semantics carrying fleet doctrine**:
- Autonomy lattice exactly observe/classify/recommend — no act/execute/autonomous level exists in the type to escalate to. Escalation is unrepresentable, not merely prohibited
- Evidence requirements non-empty for every recipe (round-5 doctrine: absent evidence never yields a verdict); required:true literal-typed — optional evidence is a contradiction, unrepresentable
- failClosed:true literal-typed on preconditions — a precondition failing open is not one
- classify/recommend without preconditions refuse — ungated assertion is unjustified; observe-tier may be precondition-free (pure measurement)
- prohibitedEffectStatement mandatory prose — the prohibition must be legible to the humans composing the catalog, not only to the type system

**Verification**: 18/18 pins green first execution; tsc clean; compile-plane mutation probe as above. Batch-ingestion shape verified: parseRecipeDescriptor never throws, aggregates refusals across a batch.

**Note for verification lanes**: the compile-time proofs verify via tsc compilation of the module itself — independent verification should include the same injection probe rather than trusting the constants' existence (the test asserting `proofX === true` is vacuous without the mutation probe, a texture this lane registers honestly: the runtime-test presence of the proofs is evidence-of-compilation, not evidence-of-enforcement; enforcement evidence is the probe).

Generated with [Devin](https://devin.ai)
