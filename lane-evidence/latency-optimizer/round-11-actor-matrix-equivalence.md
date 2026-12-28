# Round-11 Actor-Matrix Visibility Equivalence — The Security-Plane Adjudication Input

Lane: latency-optimizer (precious-durian). Artifact 18 of the round-11 series.
The synthesis (artifact index) identified the security-equivalence case as the one adjudication input
this lane should not self-certify. This artifact produces the evidence for that adjudication — without
certifying it: the full actor-matrix visibility comparison of baseline production policies vs the
hoisted repair texture, cell-by-cell, including negative controls.

## Matrix design

Actors probed through their production database roles (lpos_runtime_*) with byte-identical GUC texture
per lib/db.ts withDbContext:

| actor cell | control species |
|---|---|
| contractor-own | positive control — own-row visibility |
| contractor-foreign-probe | negative control — foreign contractor GUC must see only that contractor's own rows |
| contractor-empty-guc | negative control — no contractor context = zero visibility |
| management | positive control — management sees org-wide |
| system | positive control — system actor full visibility |
| anonymous | negative control — zero visibility |

Tables: settlement_statements (direct-equality genus) and settlement_lines (EXISTS-inheritance genus) —
both validated repair-shape genera. Visibility measured as exact visible-row counts of org-wide count
queries. Baseline measured first, hoisted second, originals restored byte-exact after (restoreOk=true).

## Results — EQUIVALENT across all 12 cells

| actor / table | baseline | hoisted | verdict |
|---|---|---|---|
| contractor-own / statements | 12 | 12 | MATCH |
| contractor-own / lines | 345 | 345 | MATCH |
| contractor-foreign-probe / statements | 12 | 12 | MATCH |
| contractor-foreign-probe / lines | 424 | 424 | MATCH |
| contractor-empty-guc / statements | 0 | 0 | MATCH |
| contractor-empty-guc / lines | 0 | 0 | MATCH |
| management / statements | 338 | 338 | MATCH |
| management / lines | 10,617 | 10,617 | MATCH |
| system / statements | 338 | 338 | MATCH |
| system / lines | 10,617 | 10,617 | MATCH |
| anonymous / statements | 0 | 0 | MATCH |
| anonymous / lines | 0 | 0 | MATCH |

Negative-control behavior confirmed correct in BOTH forms: the foreign probe sees exactly its own rows
(12/424 — a different contractor's estate, not zero and not the first contractor's rows); empty-GUC
contractor and anonymous see nothing. The hoisted texture reproduces the complete visibility envelope
exactly.

## Honest semantic-edge registration (for the adjudicator's completeness)

Three edge species where per-row vs per-query evaluation could theoretically diverge, each analyzed:

1. **mid-query context change**: impossible in postgres — GUCs/current_user cannot change during a
   single query's execution. Evaluation-position equivalence is exact within any query.
2. **STABLE-function volatility honesty**: the hoisted form evaluates actor type once per query even
   across what could theoretically be a long scan — but the inputs (current_user, role mapping table
   contents, GUCs) are transaction-stable in every production usage texture (roles don't change
   mid-session; the mapping table is migration-managed, not session-mutated). Registered honestly:
   if any future texture mutates runtime_actor_role_policy mid-transaction AND re-reads within the
   same query, the hoisted form would observe the pre-mutation value once. No such texture exists in
   the codebase — but this is exactly the kind of invariant the security-plane adjudicator should
   confirm as a ratified assumption.
3. **matrix completeness bound**: six actor cells x two tables probe the visibility ENVELOPE, not
   every row-level edge (e.g., cross-org rows, NULL contractor rows, document-sharing exceptions).
   Row-level edge cases in these tables' quals do not exist — the quals are exactly the two clauses
   compared — but the adjudicator should note the matrix covers table-genus representatives, not all
   301 policies.

## Findings registered

- **R11-L33 (visibility equivalence evidence-complete)**: the hoisted repair texture is
  visibility-equivalent to production across the full actor matrix including negative controls, on both
  policy-shape genera — 12/12 cells exact. Combined with the performance validation (artifacts 15-16),
  the evidence package for the security-plane adjudication is now complete: performance case (31-59x),
  correctness positive-controls, negative controls, and honestly-registered edge semantics.
- This artifact is EVIDENCE, not certification: the adjudication itself — whether the equivalence
  matrix suffices, whether the edge-species invariants are ratified — belongs to the security plane.

## Arrangement disposition

Scratch-only. Both policies restored byte-exact after measurement (verified). All probes read-only,
rolled back. No product surface touched.

## Series state

Eighteen measurement artifacts plus synthesis; thirty-three bounded findings. The round-11 evidence
program is now complete including the adjudication input. The lane has nothing left to measure on the
registered surface — every leverage item is either shipped, validation-complete with evidence package,
or correctly foreclosed.
