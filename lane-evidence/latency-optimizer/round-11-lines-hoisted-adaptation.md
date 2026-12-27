# Round-11 Lines-Table Hoisted Adaptation — The EXISTS-Inheritance Shape, Validated

Lane: latency-optimizer (precious-durian). Artifact 16 of the round-11 series.
Artifact 15 validated the hoisted semantics-preserving texture on settlement_statements but noted the
settlement_lines adaptation is non-uniform: the EXISTS correlation is genuinely row-dependent and cannot
hoist — only the actor disjuncts can. This artifact validates that adapted form, completing the repair
texture's coverage of the schema's hottest read-path table pair.

## The adapted texture

```sql
-- candidate repair adaptation for EXISTS-inheritance shape (scratch-validated, NOT implemented):
((select app_actor_type()) = 'system' OR organization_id = (select app_current_organization_id()))
AND ((select app_actor_type()) <> 'contractor'
     OR exists(select 1 from settlement_statements ss
               where ss.id = settlement_lines.settlement_statement_id
                 and ss.organization_id = settlement_lines.organization_id
                 and ss.contractor_id = (select app_current_contractor_id())))
```

The actor/org disjuncts hoist to per-query initplans exactly as artifact 15; the EXISTS stays correlated
(row-dependent by construction) but its inner equality now probes against a hoisted scalar rather than
invoking the per-row function chain.

## Measurements (p50, ms — settlement_lines, contractor role, correctness visibility-identical)

| shape | baseline production policy | hoisted adaptation | improvement |
|---|---|---|---|
| org-wide count scan (10.6k rows) | 330.71 | 8.86 | **37.3x** |
| detail indexed (~30 rows) | 4.85 | 3.04 | 1.6x |

## Analysis

1. **Scan collapse validated**: 37.3x — the double actor-probe species (R11-L18: two per-row
   `app_actor_type()` evaluations in the production qual) collapses to per-query initplan evaluation.
   The residual 8.86ms vs the org-only ceiling (~1.8ms measured in artifact 9) is the EXISTS species
   remainder: correlated semi-join probes that genuinely cannot hoist.
2. **Detail-path residue is the predicted EXISTS species**: 3.04ms post-repair vs artifact 9's p2
   isolation measurement of 2.85ms for the EXISTS-only variant — statistically identical, confirming
   the species decomposition end-to-end. The detail-path residual is dominated by per-query subplan
   startup plus per-row semi-join probes on ~30 rows. Repair leverage on this residue is bounded and
   structurally different (semi-join texture, not hoisting).
3. **Correctness probe passed**: visible line count under the hoisted adaptation exactly matches the
   direct join-computed expectation — visibility-identical on the inheritance shape too. Same caveat
   as artifact 15: full actor-matrix verification belongs to any implementation program.
4. **Repair-program design consequence**: the hoisted texture requires per-table adaptation — uniform
   for direct-equality tables (statements genus), EXISTS-preserving for inheritance tables (lines
   genus). Both adaptations are mechanical given the census of policy shapes; neither requires product
   code change. The schema-wide policy-shape census (which of the 681-policy schema tables carry direct
   vs inheritance visibility) is the implementation program's first input — registered as scope
   guidance, not measured here.

## Findings registered

- **R11-L29 (inheritance-shape adaptation validated)**: hoisted texture adapted for EXISTS-inheritance
  achieves 37.3x scan collapse with visibility-identical correctness; detail-path residue confirmed as
  the bounded EXISTS species (statistically identical to the artifact-9 isolation measurement — the
  species decomposition is predictive, not just descriptive).
- **R11-L30 (repair texture generality bounded)**: the hoisted repair is NOT mechanically uniform —
  two policy-shape genera exist (direct-equality, EXISTS-inheritance) requiring per-shape adaptation.
  Both adaptations validated; a schema-wide policy-shape census is the implementation program's
  scoping input.

## Arrangement disposition

Scratch-only. Original production policy restored byte-exact (restoreOk=true). Correctness probes
read-only. No product surface touched.

## Series state

Sixteen artifacts, thirty bounded findings. The round-11 measurement and validation program is
complete across every registered surface: both policy-shape genera validated at semantics-preserving
level, write path validated, index repair shipped and verified, structural ceilings measured. The
lane's evidence contribution to the policy-texture adjudication is comprehensive — what remains is
adjudication itself, in the CTO plane.
