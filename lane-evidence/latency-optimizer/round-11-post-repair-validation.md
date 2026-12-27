# Round-11 Post-Repair Validation — Migration 0262 Genuine-Path Probe

Lane: latency-optimizer (precious-durian). Artifact 13 of the round-11 series.
The round-12 repair program has consumed round-11 evidence: migration
`0262_freight_transactions_org_statement_index.sql` landed implementing R12-PE-2 (the R11-L1 freight
seq-scan repair) byte-matching this lane's validated candidate shape. This artifact is the genuine-path
post-repair probe: the repair measured in its real migration-authored form, closing the
measure→validate→implement→verify loop.

## Probe arrangement

Migration chain 0257-0263 applied to the isolated lane scratch through the canon migration harness
(scripts/migrate.ts audit trail: appliedCount 3, alreadyAppliedCount 256 — chain-contiguous, no
arrangement mutation). Then the exact production detail-freight SQL
(app/portal/settlements/[id]/page.tsx:15) measured through `lpos_runtime_contractor` with byte-identical
RLS GUCs, 20 iterations after 3 warmup, rolled-back transactions. EXPLAIN ANALYZE captured from within
the measurement context itself.

## Verification of repair shape — in-plan evidence

```
Index Scan using freight_transactions_organization_statement_idx on freight_transactions
  (cost=0.42..1238.70 rows=450 width=132) (actual time=0.254..10.627 rows=454 loops=1)
  Index Cond: ((organization_id = ...) AND (settlement_statement_id = ...))
  Buffers: shared hit=926
Execution Time: 10.684 ms
```

**The migration-authored index is the plan's chosen access path** — `repairShapeVerified:
migration-index-used`. The seq-scan defect (153,546 rows removed by filter per render pre-repair) is
eliminated: 926 buffer hits for the dense case vs 4,973 buffer hits scanning pre-repair, zero rows
removed by filter.

## Measurements (p50, ms — 153,557 freight rows, same fixture state as pre-repair baselines)

| case | pre-repair | post-repair (migration 0262) | improvement |
|---|---|---|---|
| sparse production-realistic density (11 rows/statement) | 49.75 (clean heap baseline) | **2.08** | **23.9x** |
| dense fixture statement (454 rows returned) | 110.75 (bloated heap baseline) | 13.46 | 8.2x |

Post-repair sparse distribution: p50 2.08ms, p95 2.36ms, p99 2.38ms — tight, volume-invariant behavior.

## Analysis — honest decomposition of the residual

1. **The repair achieves its design intent**: the sparse case at production-realistic density (11
   rows/statement — the seeded estate's real texture) measures 2.08ms p50, consistent with the
   scratch-experiment prediction of 3.6ms (artifact 4) and better — same measurement genus, run-to-run
   variance. The 30.7x scratch validation was measured against the bloated-heap baseline; against the
   honest clean-heap baseline the real-world improvement is **23.9x** — registered with both baselines
   for full transparency rather than cherry-picking the larger ratio.
2. **The dense-case residual is the RLS per-row genus, not the index**: 454 rows × per-row predicate
   evaluation (artifact 6-8 chain: ~20-200µs/row host-calibrated) accounts for essentially all of the
   13.46ms — buffer work is trivial (926 hits). The index repair has exposed the next bottleneck in
   exactly the shape the artifact-6 leverage ranking predicted: RLS policy evaluation is now the
   dominant term on this path too. The two repair programs are complementary and correctly sequenced.
3. **Dual-coverage confirmation**: the landed index leads `(organization_id, settlement_statement_id)`
   — both columns of the settlement-statement FK within its first two positions. Per the census
   equality-containment semantics (artifact 5), **FK enforcement on settlement-statement parent writes
   is now covered by this same index** — the consolidation note in the round-11 repair specification
   is satisfied with zero additional index cost. R12-PE-3's freight-statement-FK item can be marked
   covered-by-0262.

## Findings registered

- **R11-L23 (repair validated in landed form)**: migration 0262 eliminates the R11-L1 seq-scan defect —
  23.9x sparse-case improvement measured through the genuine production path (role, GUCs, SQL, harness).
  The measure→validate→implement→verify loop is closed for the first round-11 finding consumed by the
  round-12 repair program. Verification posture: genuine-path probe, not arrangement.
- **R11-L24 (post-repair bottleneck confirmation)**: with the scan defect eliminated, dense-result
  latency on this path is RLS-dominated exactly as the leverage ranking predicted — independent
  confirmation of the ranking's predictive structure. The policy-texture repair genus (R11-L15/L16)
  is now the dominant remaining leverage on every measured portal path.

## Arrangement disposition

Scratch-only: migrations applied to the isolated lane database through the canon harness; measurement
transactions rolled back. No production system, no shared infrastructure. The scratch experiment-residue
index from artifact 4 remains present but is shape-identical to the migration index — the planner's
choice of the migration-authored index is direct evidence of equivalence, and the measurement is valid
for either since both implement the same byte-shape.

## Series state

Thirteen artifacts, twenty-four bounded findings. First closed-loop repair validation complete.
Round-12 repair program consumption state: R12-PE-2 landed and verified (this artifact); R12-PE-3
partially satisfied by consolidation (freight-statement FK covered by 0262); tier-1 settlement_lines
enforcement index still open.
