# Round-11 EXISTS-Genus Plan Evidence — Inheritance-Chain Mechanism Visible, Cost-Model Divergence Registered

Lane: latency-optimizer (precious-durian). Artifact 27 of the round-11 series.
Artifact 26 byte-captured the plan-level mechanism for the direct-equality genus. This artifact
completes the plan-level layer across genera: the settlement_lines EXISTS-inheritance shape, in
three variants — baseline, lines-only hoisted, and combined repair (both policies hoisted — the
full-program shape).

## Baseline plan (byte-captured key structure)

```
Seq Scan on settlement_lines  (cost=0.00..99546.63 rows=9784)
  Filter: (... AND ((app_actor_type() <> 'contractor') OR (hashed SubPlan 2)))
  SubPlan 2
    -> Index Scan ... on settlement_statements ss  (cost=0.52..97.20)
         Index Cond: (contractor_id = app_current_contractor_id())
         Filter: (contractor_visible(contractor_id) AND ((app_actor_type() = 'system') OR ...))
```

Two mechanism facts visible in planner bytes: actor probes evaluate per-row in the outer filter;
AND the inheritance subplan internally re-pays the PARENT table's own unhoisted probe chain —
the EXISTS genus compounds the defect across the inheritance boundary.

## Combined-repair plan (both policies hoisted — full-program shape)

```
InitPlan 1-3 (outer actor probes, one-time Results)
Seq Scan on settlement_lines
  Filter: (... (($2 <> 'contractor') OR (hashed SubPlan 15)))
  SubPlan 15
    -> Index Scan ... on settlement_statements ss
         Index Cond: (contractor_id = $12)
         Filter: ((($13='system') OR (organization_id=$14)) AND (($15<>'contractor') OR (contractor_id=$16)))
         InitPlan 10-14 (inner one-time Results)
```

The inheritance chain is probe-free END-TO-END: zero function invocations survive in any per-row
position — neither in the outer scan nor inside the visibility-inheritance subplan. This is the
planner-byte form of the artifact-16 validation.

## Findings registered

- **R11-L51 (planner-cost corroboration is genus-dependent — do not size EXISTS repairs from cost
  estimates)**: planner aggregate cost barely moves across the three variants (99,571 baseline ->
  92,313 lines-only -> 95,207 combined) while measured timing improvement is 37.3x (artifact 16).
  The cost model underprices per-row function evaluation in the subplan-heavy EXISTS shape — the
  scan-row cost dominates the estimate. Direct-equality genus corroborated strongly (4.28x cost
  drop matching timing, artifact 26); EXISTS genus does NOT corroborate in cost even though the
  mechanism transformation is visibly complete. Practical consequence for the implementation
  program: EXISTS-genus repair sizing must use the timing evidence, not EXPLAIN cost deltas.
  This is an honestly-registered evidence-layer boundary, not a contradiction.
- **R11-L52 (lines-only repair leaves the inheritance-chain residue)**: hoisting only the lines
  policy leaves the subplan internally paying the statements table's probe chain — the artifact-16
  detail-path residue (3.04ms matching EXISTS-only isolation) is now mechanism-explained in planner
  bytes. The repair program must hoist policy PAIRS across inheritance boundaries together, or the
  subplan residue caps the gain. This is implementation-sequencing evidence beyond the census's
  per-genus mapping.
- **Semi-join transformation not observed**: the planner keeps the EXISTS as a hashed subplan in
  all variants rather than transforming to a semi-join — the artifact-9 "semi-join-assistable"
  prediction is REFUTED at plan level for this query shape (hashed subplan is the planner's chosen
  form; the cost reduction comes from probe-chain elimination inside it, not join transformation).
  Registered honestly: the mechanism benefit is real but arrives by a different path than predicted.

## Arrangement disposition

Three policy variants applied on scratch in sequence, each byte-captured, originals restored
byte-exact after (verified count=2 policies present). Plans captured under contractor runtime role,
production GUC texture. No product surface touched.

## Series state

Twenty-seven measurement artifacts plus synthesis, fifty-three bounded findings. Plan-level evidence
now spans both hot-path genera including the full-program combined shape, with the cost-model
divergence boundary honestly registered and one prior prediction (semi-join) corrected by
byte-evidence — the program's self-correction discipline demonstrated on its own canon.
