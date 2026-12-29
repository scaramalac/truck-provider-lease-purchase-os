# Round-11 artifact 73 — genus two VALIDATED: inlining captures what hoisting cannot, 20-21x on statements

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (new repair genus validated)

## What this validates

Artifact 72 corrected the statements scan downward (~1.15x for probe hoisting) and registered
a second repair genus: manual inlining of contractor_visible's semantically-hoisting-eligible
body. Three-way measurement, correct keys, management actor, interleaved, mean of 8 in-session
iterations per phase, both textures restored verified.

## Results

```
genus-one leverage (probe hoisting only):     1.5x / 1.3x
genus-two leverage (inlined contractor_visible): 20.7x / 19.8x
drift check 0.84 — stable
restore = canonical byte-verified
```

## Findings

**R11-L166 — genus two validated at 20-21x on the statements scan**: manual inlining of
contractor_visible converts formally-row-dependent cost into InitPlan-eligible probes, exactly
as artifact 72's mechanism analysis predicted. The statements genus is not a lost cause for
the repair program — it simply requires the deeper repair. Where genus one captures ~nothing,
genus two captures 95% of scan cost.

**R11-L167 — the repair program is now two-genus with a clean division of labor**:
- genus one (artifact-32 specimen): hoist policy-surface probes — captures everything on tables
  whose policies are probe chains over bare columns (freight, lines EXISTS-wrapper, journal, pmr)
- genus two (this artifact): manually inline actor-gated helper functions — required exactly
  where policies delegate visibility to row-dependent-in-form functions (contractor_visible)
- the artifact-68 EXISTS-per-line structure is a third, uncapturable residue class

**R11-L168 — corrected scan matrix, final form with genus attribution**:

| genus of cost | table | genus-one | genus-two |
|---|---|---|---|
| freight | ~136x | captured | n/a |
| settlement_lines | 78-93x | captured | n/a |
| settlement_statements | ~1.15x / noise | fails | **20-21x** |
| journal_lines | 35-49x | captured | n/a |
| contractor shapes | 156-184x | captured | n/a |

**R11-L169 — adjudication surface now has two distinct questions**: (a) the probe-hoisting
texture (artifact-32 specimen, security-preserving by construction — semantics byte-identical);
(b) manual inlining of helper functions — semantically equivalent by inspection of the function
body but structurally different (removes the single-point-of-audit indirection; a future change
to contractor_visible would NOT propagate to inlined policies). The security plane should
adjudicate these separately; the performance evidence now quantifies exactly what each is
worth. Alternatively registered: genus two could be achieved WITHOUT inlining if the helper
itself were rewritten to be inlinable-by-the-planner (no subquery in probe chain) or if the
policy text referenced hoisted subqueries inside the helper — implementation choice belongs
to the security and product lanes.

## Honest registrations

- Mean-of-8 methodology (not full percentile series) — adequate for magnitude validation;
  percentile anatomy of genus two unmeasured, registered marginal.
- Inlining correctness here is by-inspection, not matrix-verified — a correctness matrix for
  the genus-two texture is required before any implementation; registered as downstream work.

## Program totals

Seventy-three measurement artifacts + synthesis; one hundred fifty-five bounded findings standing.
The correction arc of artifacts 66-72 has inverted into a completion: every genus of cost in
the schema now has either a validated capture mechanism or an explicitly registered structural
floor.
