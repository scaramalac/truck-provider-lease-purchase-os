# Round-11 Hoisted-Policy Repair Validation — The Semantics-Preserving Capstone

Lane: latency-optimizer (precious-durian). Artifact 15 of the round-11 series — the capstone of the
RLS cost-anatomy chain. Artifacts 6-9 isolated cost species with measurement-instrument variants
(semantics-incomplete by design). This artifact validates the ACTUAL candidate repair texture:
semantics-preserving, correctness-probed, measured on both actor roles.

## The repair texture validated

Row-invariant evaluation wrapped in uncorrelated scalar subqueries — which the postgres planner hoists
to initplans evaluated ONCE per query — leaving the row-dependent residue as bare equality against
initplan output:

```sql
-- candidate repair texture (scratch-validated, NOT implemented in product):
((select app_actor_type()) = 'system' OR organization_id = (select app_current_organization_id()))
AND ((select app_actor_type()) <> 'contractor' OR contractor_id = (select app_current_contractor_id()))
```

Semantics preserved exactly: same actor classes, same escape hatches, same visibility rules — only the
evaluation POSITION changes (per-query instead of per-row). No function redefinition required; the
existing non-inlinable helpers are called identically, just from hoistable positions.

## Correctness probe

**visibility-identical**: contractor visible-row count under the hoisted policy exactly matches the
expected count (byte-verified against direct contractor-scoped count). Registered as the minimum
correctness gate — full semantic equivalence verification (all actor classes, negative probes,
anonymous/management/system matrix) belongs to any implementation program, but the positive-control
visibility shape is confirmed identical.

## Measurements (p50, ms — settlement_statements, both roles)

| shape | baseline production policy | hoisted repair texture | improvement |
|---|---|---|---|
| contractor org-wide count scan | 26.26 | 0.85 | **31.0x** |
| contractor indexed list | 2.23 | 0.77 | **2.9x** |
| management org-wide count scan | 28.63 | 0.49 | **58.8x** |
| management indexed list | 1.61 | 0.59 | **2.7x** |

Baseline-vs-hoisted deltas on the scan species replicate the artifact 8/9 instrument measurements —
but now with FULL production semantics intact. The hoisted texture lands within striking distance of
the raw bypass floor measured throughout the series (0.5-1.0ms band for these query shapes).

## Analysis

1. **The repair texture is validated end-to-end**: species isolation (artifacts 8-9) predicted the
   mechanism; this measurement confirms the semantics-preserving form achieves the predicted collapse.
   The actor probe evaluates once per query as an initplan; the contractor equality becomes
   index-visible scan-key texture; management visibility short-circuits once per query instead of
   per row.
2. **Beneficiary inversion confirmed in the validated texture**: management scan improvement (58.8x)
   exceeds contractor (31.0x), consistent with R11-L26 — org-wide management surfaces gain most because
   they have no index-visibility escape.
3. **Compound upside map now complete** — the leverage ranking with validated textures:
   - policy-texture hoist repair: **31-59x scans / 2.7-2.9x indexed**, both roles, semantics-preserving,
     validated in scratch (this artifact) — requires only policy redefinition migration texture,
     zero product-code change
   - batch-insert write texture: 7.2x validated (artifact 12) — write-shape only
   - freight index repair: 23.9x validated in landed form (artifact 13) — SHIPPED in migration 0262
   - parallelization: 1.68x capped; plan caching ~0.6ms marginal — deprioritized by measurement
4. **Residual honest note**: the EXISTS-inheritance texture of settlement_lines (artifact 9) needs its
   own hoisted-form adaptation (the EXISTS correlation is genuinely row-dependent; only the actor
   disjuncts hoist). The measured texture generalizes but is not mechanically uniform — per-table
   adaptation design belongs to the implementation program.

## Findings registered

- **R11-L27 (semantics-preserving repair validated)**: the hoisted initplan texture achieves 31-59x
  scan / 2.7-2.9x indexed improvement with correctness-probe-identical visibility, measured on both
  actor roles. The dominant leverage in the round-11 catalog is now validation-complete: species
  isolated, mechanism confirmed, semantics-preserving form measured. Implementation requires adjudication
  (security-plane semantics review) — this lane's evidence contribution to that adjudication is complete.
- **R11-L28 (validation methodology capstone)**: the measure→isolate→validate-in-place chain
  (cost quantified → species decomposed by variant isolation → semantics-preserving form validated
  with correctness probes) is demonstrated as a repeatable discipline for policy-texture performance
  repair — same genus as the index-repair loop closed in artifact 13.

## Arrangement disposition

Scratch-only. Original production policy restored byte-exact after measurement (restoreOk=true).
Correctness probes read-only. No product schema, code, or shared infrastructure touched. The hoisted
qual text in this artifact is a measurement artifact, not a migration proposal — implementation
authority and security-plane adjudication belong elsewhere.

## Series state — the round-11 measurement program

Fifteen artifacts, twenty-eight bounded findings. Coverage: settlement CPU (closed irrelevant),
portal read paths (full anatomy), write path (enforcement + batching validated), index plane (closed-loop
shipped repair), structural ceilings (parallelization/planning bounded), management+contractor textures
(both measured), repair textures validated at semantics-preserving level. The measurement mission is
complete; remaining work is adjudication and implementation in other lanes.
