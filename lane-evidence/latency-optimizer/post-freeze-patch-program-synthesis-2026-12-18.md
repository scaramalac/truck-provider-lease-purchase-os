# Post-freeze performance patch program — consolidated synthesis of the complete measurement evidence base

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** synthesis/capstone; evidence only; product surfaces frozen; nothing in this document is proposed for landing during freeze
**Scope:** every measurement artifact in this lane as of 2026-12-18. This document supersedes the static-analysis priority ordering in `index-gap-analysis.md` §4 wherever the two disagree — measurement beats static analysis in every case where both exist.

---

## 1. What the measurement program established

The lane measured every application page surface and every hot-path query family with exact production query texts under runtime RLS on a hash-verified scratch substrate. The cumulative findings invert the original static matrix:

1. **The dominant cost driver in the system is direct-form RLS policy evaluation** — invisible to static index analysis. Quantified at 21.8×/835× on the hottest command-center subquery, 32.4× on journal financial aggregation, and confirmed as an exact mechanism (1:2:3 actor-class hits gradient; ~1 buffer hit per row per OR-disjunct probe of `runtime_actor_role_policy`).
2. **Almost every static index gap was measurement-refuted.** Org-time recency indexes are rejected by the planner even where justified a priori; detail-evidence indexes are unnecessary because subject-scoped scans are tiny; the one redundant-index drop candidate is not worth dropping. Exactly **two** new indexes in the entire product are evidence-supported.
3. **The validated structural levers are query-shape rewrites and write-path batching** — each byte-exact or row-exact verified, each with honest ceilings measured.

## 2. The patch ladder, ordered by measured value

### Tier 1 — systemic, evidence-decisive, correctness-neutral

**P1. Scalar-initplan RLS pilot** — `rls-scalar-policy-pilot-design-2026-12-18.md` (+ two addenda)
- Evidence: 21.8× time / 835× buffer reduction on the exact hottest command-center subquery (`performance-command-center-fanout-measurement-2026-12-18.md`); policy evaluation is ~95–97% of runtime cost on org-wide scans; 32.4× multiplier on journal aggregation (`journal-reporting-rls-measurement-2026-12-18.md`); exact mechanism and benefit scaling law (`rls-actor-class-gradient-2026-12-18.md`: benefit = rows scanned × disjunct position × per-probe cost).
- Write-side safety already established: no write-performance claim needed and none made (`performance-scalar-write-policy-probe-2026-12-18.md` — honest negative, write cost is FK-validation/btree dominated).
- Scope per pilot design: generated-template whole-corpus conversion (every join input pays — cherry-picking fails, `journal-reporting-rls-measurement-2026-12-18.md` §3.2). Requires Security review + cloud A/B per pilot protocol.
- **This is the highest-valued single lever measured in the lane by a wide margin.** Escrow-at-scale measurement (2026-12-18, `escrow-scale-measurement-2026-12-18.md`) adds the worst absolute case in the program: the escrow accounts balance aggregation costs **8.7s / 56,551 hits per page view** at merely 27k transactions under runtime management RLS (vs 529ms/568 hits at owner cost), and because escrow transactions are append-only the cost grows linearly forever — fourth domain confirming the systemic pattern.

### Tier 2 — validated byte-exact rewrites, independent of P1

**P2. Rolling lower-bound scan rewrite** (calculation + backtest) — `performance-scan-rewrite-equivalence-2026-12-18.md`, `performance-backtest-scan-rewrite-validation-2026-12-18.md`
- Byte-exact across 20/20 calculation cases and 8/8 backtest input cases; measured 1,473.8→369.4ms scan reduction factorial, 110.7→27.2ms backtest probe.
- **Patch contract:** backtest total-ordering fix (`order by c.legal_name, o.metric_code` → append `o.period_end`) must ride along — it is itself a correctness fix for a pre-existing plan-dependent-output defect.

**P3. Driver-dimension prefetch** (calculation scan) — same equivalence artifact
- Exact across all 16,896 fixture rows; combined with P2 the measured scan path is 1,473.8→221.9ms (~6.6×).

**P3b. Predicate-explicitness repair (new family, semantics-preserving by construction)** — `inventory-triage-measurement-2026-12-18.md`: queries lacking explicit org predicates foreclose ALL index remediation because the planner cannot use org-leading access paths for RLS-only predicates. Adding the predicate RLS already implies is behavior-preserving by construction and enables index access + limit-first rewrites. First members: `equipment/page.tsx:15-18` — home of the worst hits total in the program (history feed 40,839 hits/page view; assignments feed 8.0s/16,762 hits with NO LIMIT — the unboundedness itself is a product-semantics defect requiring a pagination decision). Equipment history feed join-deferral rewrite validation follows once predicates exist.

**P4. Command-center Q9 preaggregation** — `performance-command-center-q9-rewrite-measurement-2026-12-18.md`
- 41.9→8.9ms (4.7×), hits 325→62, exact row-multiset hash. Lateral fallback explicitly insufficient.

**P5. Operations-page limit-first join-deferral rewrite** — `performance-operations-feeds-measurement-2026-12-18.md`
- 5–6× compliance / ~3× obligations / 1.4–2× loads; exact row-equivalence on high-cardinality orderings.
- **Patch contract:** compliance feed tie-breaker (`due_at` has 12 distinct values/1,400 rows; limit boundary straddles a 120-row tie group — user-visible nondeterministic page contents today) must ride along.

**P6. The two evidence-supported indexes**
- `freight_transactions(organization_id, settlement_statement_id, freight_date)` — production detail query is a whole-table seq scan per page view (`settlement-detail-writepath-measurement-2026-12-18.md`). **VALIDATED-strong 2026-12-18** (`candidate-index-validation-2026-12-18.md`): exact-multiset, planner-adopted, deterministic 2,089→558 hits at 63k rows converting table-size-scaling to rows-per-statement-scaling, no measurable write amplification.
- `equipment_assignments(organization_id, contractor_id, assigned_at desc)` — portal dashboard's dominant query seq-scans the whole table per view, amplified by the 3-probe contractor rate (`portal-dashboard-measurement-2026-12-18.md`). **Validated-PARTIAL 2026-12-18** (`candidate-index-validation-2026-12-18.md`): exact-multiset and planner-adopted, but benefit magnitude is scale-dependent (bitmap page-scatter math) and partially derivative of serving the per-unit contractor-RLS EXISTS probes that dominate the query at scale — independent corroboration of scalar-RLS primacy. Production-scale EXPLAIN validation is load-bearing; ordering relative to P1 matters.
- Both are equality-selective access paths eliminating whole-table scans — complementary to P1, not subsumed by it.
- **P6c `equipment_history_events(organization_id, occurred_at desc)` — VALIDATED-strong 2026-12-18** (`equipment-recency-index-validation-2026-12-18.md`): exact-multiset, planner-adopted, **95.8× hits reduction** (40,839→426) on the worst-hits query in the program; requires P3b predicate repair on `equipment/page.tsx:18`.
- **P6d `equipment_assignments(organization_id, assigned_at desc)` — VALIDATED-strong contingent on pagination**: exact-multiset, planner-adopted, 30× hits reduction (16,700→557) with limit 100; pays only once the missing-LIMIT product decision lands. Distinct access pattern from portal-oriented P6b — both may coexist.
- **P6e/P6f/P6g settlement-feed recency trio** (`substrate-integrity-and-settlement-feed-recency-2026-12-18.md`): `freight_transactions(org, created_at desc)` validated-strong 8,082→215 hits; `settlement_lines(org, created_at desc)` validated-strong 23,648→411 hits; `settlement_statements(org, period_end desc)` registered-candidate requiring P3b repair. Deterministic plan/hits evidence — rows-touched logic, not timing ratios.

### Tier 3 — write-path structural, honest ceilings recorded

**P7. Cross-group insert batching** — `performance-cross-group-batching-geometry-2026-12-18.md`
- Snapshots 5–6×, conflict-noop 6.2×, but metric inserts only ~1.46× ceiling (per-row work dominates); projected recompute 1.2–1.5×, no-op rerun ~2,745→~1,800ms. Implementation contract recorded (nullsafe existence check, RETURNING correlation, uint16 parameter limit empirically documented).

**P8. Incremental-window scheduling** — the largest write-side lever (`performance-rolling365-recompute-instrumentation-2026-12-18.md`)
- Recompute currently reprocesses all 12 ends with 1,536 serialized round trips; incremental windows multiply against ALL per-row work. Design needed post-freeze; no measurement blocker remains.

### Tier 4 — structural fan-out, smaller but free

**P9. Operations-page fan-out parallelization** — serial awaits in one `withDbContext` cost ~1.7–2× wall (`performance-operations-feeds-measurement-2026-12-18.md` §7); composes multiplicatively with P5.

### Tier 5 — semantic levers, product-decision-gated (not patchable by lane evidence alone)

**P10. Profitability rollup/cache/window narrowing** — cost is inherent rolling-12-month aggregation; query geometry proven optimal (`performance-financial-correlation-measurement-2026-12-18.md`). Requires product-semantics decision on freshness/window.

**P11. Escrow incremental balance rollup** — the only surface where a rollup has owner-level cost justification independent of RLS form: the scan is semantically irreducible (every transaction contributes to a balance) and append-only growth makes it unbounded (`escrow-scale-measurement-2026-12-18.md` §4). Product-semantics decision on maintained balances vs on-demand aggregation.

## 3. Explicitly do NOT do — measurement-backed prohibitions

| rejected item | evidence |
|---|---|
| Org-time recency indexes **for join-multiplication-dominated shapes** (operations/inspection/telematics/load/obligation/complaint/compliance tables) | planner rejects even after ANALYZE; cannot address join-before-limit cost (`performance-operations-feeds-measurement-2026-12-18.md`); equipment recency same class (`equipment-recency-index-measurement-2026-12-18.md`). **BOUNDARY CORRECTED 2026-12-18: the prohibition does NOT extend to scan-dominated single-table recency shapes — those are VALIDATED, see P6c/P6d** (`equipment-recency-index-validation-2026-12-18.md`) |
| Dropping `performance_metric_results.snapshot_idx` | ~7% noise-edge write win vs genuine service of two heaviest read shapes (`performance-metric-results-index-write-amplification-2026-12-18.md`) |
| Scalar write-policy conversion for insert performance | no first-order benefit; insert cost is FK-validation/btree dominated (`performance-scalar-write-policy-probe-2026-12-18.md`) |
| Financial-correlation pivot-preaggregation rewrite | byte-identical rows AND identical root hits — lateral is filter-selective, not redundant (`performance-financial-correlation-measurement-2026-12-18.md`) |
| Within-statement consolidation of operational summary | exact but 1.1× — shared-window tables trivially small (`performance-command-center-fanout-measurement-2026-12-18.md`) |
| Detail-evidence recency indexes (coaching/disputes/quality/gates) | subject-scoped queries cheap regardless — 12.6–15.7ms entire detail fan-out (`performance-detail-pages-measurement-2026-12-18.md`) |
| Draft-selection index on freight | already covered by `freight_transactions_settlement_window` (`settlement-detail-writepath-measurement-2026-12-18.md`) |
| Journal covering index / pre-aggregated rollup mart | aggregation is 138ms at owner cost for 91k lines — the cost was policy evaluation, not geometry (`journal-reporting-rls-measurement-2026-12-18.md`) |
| Broad observation table indexes | calculation scans already index-driven; validated rewrites are the lever (`performance-calculation-phase-instrumentation-2026-12-18.md`) |

## 4. Correctness-adjacent defects surfaced by measurement (fix regardless of performance)

1. **Backtest output ordering non-total** — evidence arrays and FP rounding already plan-dependent in production (`performance-backtest-scan-rewrite-validation-2026-12-18.md` §5).
2. **Compliance feed tie-straddled limit boundary** — page contents around row 100 nondeterministic (`performance-operations-feeds-measurement-2026-12-18.md` §5).
2b. **Unbounded monotonic-growth feeds (registry complete)** — `boundedness-audit-2026-12-18.md`: systematic audit of all 34 limit-less ordered queries classifies four genuine monotonic-growth hazards: `equipment/page.tsx:17` assignments (severe — multiplicative growth, 8.0s/16,762 hits measured), `ownership-progress/page.tsx:14` units feed, `:15` purchase-schedules feed, `operating-kpis/page.tsx:34` KPI snapshots feed (all moderate). One product batch (pagination/windowing doctrine) closes all four; everything else in the 34 is bounded-by-nature reference data or subject-scoped.
3. **Snapshot-history nullsafe-driver comparison** and **metric-rate aggregate missing period_type grain** — semantics prerequisites canonized in `performance-index-measurement-reconciliation.md` step 7; performance impact minor, correctness motivation primary.

## 5. Cloud-validation requirements before landing

Every number in this program is scratch/lane-host evidence at synthetic-fixture scale. Per the CTO placement ruling and the lane's own honest-limitation canon:

- Scale-reopening questions: whether org-time indexes pay for the *rewritten* operations shapes at production scale; absolute magnitudes of all ratios.
- The scalar pilot REQUIRES the cloud A/B protocol in its design document — multi-org tenant catalogs, production cardinality, write-path regression monitoring.
- The two evidence-supported indexes should be validated with production-scale `EXPLAIN` before landing, though their access-shape logic is scale-independent.
- Nothing in this program requires further lane-host measurement to begin post-freeze implementation; the measurement matrix is complete.

## 6. Methodological canon produced along the way

Future measurement work in this codebase should reuse: (1) loop-multiplied buffers ≠ redundant work when correlation filters are selective — compare root-level hits; (2) interleaved within-session medians mandatory — inter-session host variance is 2–3×; (3) vacuum-controlled alternation mandatory for insert-cost measurement — dead-tuple state exceeds index effects; (4) smoke-test numbers are runtime-policy-inclusive and must not be read as query-geometry evidence; (5) RLS cost scales with rows scanned, not rows returned; (6) exact production query texts or imported production functions only — no reimplementation in probes.
