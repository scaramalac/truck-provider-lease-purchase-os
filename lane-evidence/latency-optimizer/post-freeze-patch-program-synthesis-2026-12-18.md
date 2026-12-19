# Post-freeze performance patch program — consolidated synthesis of the complete measurement evidence base

**Date:** 2026-12-18 (final consolidated revision — supersedes all earlier edits of this document)
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** synthesis/capstone; evidence only; product surfaces frozen; nothing herein is proposed for landing during freeze
**Scope:** every measurement artifact in this lane (40 files). This document supersedes the static-analysis priority ordering in `index-gap-analysis.md` §4 wherever the two disagree — measurement beats static analysis in every case where both exist.

---

## 1. What the measurement program established

Every surface class in the application is measurement-closed: all `page.tsx`, all 17 API routes, write paths, the calculation service, portal surfaces, plus static registries for boundedness and N+1 patterns. Cumulative findings:

1. **The dominant cost driver is direct-form RLS policy evaluation** — invisible to static analysis. Evidence: 21.8×/835× on the hottest command-center subquery; 32.4× on journal aggregation; exact 1:2:3 actor-class hits mechanism; 8.7s worst-case single query on the escrow page; a fifth structural line — queries without explicit org predicates for which scalar conversion is the *only* possible systemic lever.
2. **Static index hypotheses were mostly wrong in both directions.** Org-time indexes are refuted for join-multiplication shapes but *validated* for scan-dominated recency shapes (boundary doctrine); detail-evidence indexes are unnecessary; exactly **seven** new indexes are evidence-supported.
3. **The validated structural levers are query-shape rewrites and write-path batching**, each byte-exact or row-exact verified with honest ceilings.

## 2. The patch ladder, ordered by measured value

### Tier 1 — systemic, evidence-decisive

**P1. Scalar-initplan RLS pilot** — `rls-scalar-policy-pilot-design-2026-12-18.md` (+addenda)
- Evidence lines: (a) 21.8×/835× command-center (`performance-command-center-fanout-measurement-2026-12-18.md`); (b) 32.4× journal aggregation (`journal-reporting-rls-measurement-2026-12-18.md`); (c) exact mechanism + benefit scaling law = rows scanned × disjunct position × per-probe cost (`rls-actor-class-gradient-2026-12-18.md`); (d) worst absolute case — escrow accounts aggregation **8.7s/56,551 hits per page view** at merely 27k rows, append-only monotonic growth (`escrow-scale-measurement-2026-12-18.md`); (e) equipment feeds 8.0s+6.6s per page view where no other lever can even apply (`inventory-triage-measurement-2026-12-18.md`).
- Write-side safety: no write benefit claimed and none needed (`performance-scalar-write-policy-probe-2026-12-18.md`).
- Scope per pilot design: generated-template whole-corpus conversion — every join input pays, cherry-picking fails.
- **CLOSED (measured negative):** scalar-initplan conversion alone does NOT enable index access — the OR-armed policy qual is not a scan key even as initplan (scalar-index-access-closure-2026-12-18.md: seq scan persisted at 841 hits vs index-adopted 228 with explicit repair; full-stack composition 179x buffer reduction). P3b remains necessary and is not pilot-contingent; plan P1+P3b+indexes as co-designed per-surface bundles. Bonus measured: scalar alone still collapses scan cost ~48x even with zero index involvement.

### Tier 2 — validated byte-exact/row-exact rewrites

**P2. Rolling lower-bound scan rewrite** — `performance-scan-rewrite-equivalence-2026-12-18.md`, `performance-backtest-scan-rewrite-validation-2026-12-18.md`. Byte-exact 20/20 + 8/8; 1,473.8→369.4ms scan factorial; **backtest total-ordering correctness fix must ride along**.

**P3. Driver-dimension prefetch** — same artifact; combined scan path 1,473.8→221.9ms (~6.6×).

**P3b. Predicate-explicitness repair (family)** — `inventory-triage-measurement-2026-12-18.md` §3. Queries lacking explicit org predicates foreclose all index remediation; adding the predicate RLS already implies is semantics-preserving **by construction** and unlocks index access + limit-first rewrites. Members: `equipment/page.tsx:15-18`, `operating-kpis/page.tsx:37`, others per the triage registry.

**P4. Command-center Q9 preaggregation** — `performance-command-center-q9-rewrite-measurement-2026-12-18.md`. 41.9→8.9ms (4.7×), hits 325→62, exact row-multiset.

**P5. Operations limit-first join-deferral rewrite** — `performance-operations-feeds-measurement-2026-12-18.md`. 5–6× compliance / ~3× obligations / 1.4–2× loads; **compliance tie-breaker correctness fix must ride along**. Equipment history feed is a second family member contingent on P3b.

### Tier 2.5 — the seven evidence-supported indexes

| id | index | evidence strength | key numbers |
|---|---|---|---|
| P6a | `freight_transactions(org, settlement_statement_id, freight_date)` | **VALIDATED-strong** | 2,089→558 hits exact-multiset; zero measurable write amplification (`candidate-index-validation-2026-12-18.md`) |
| P6b | `equipment_assignments(org, contractor, assigned_at desc)` | validated-partial | scale-dependent magnitude; benefit partially derivative of RLS-probe service; ordering vs P1 matters (same artifact) |
| P6c | `equipment_history_events(org, occurred_at desc)` | **VALIDATED-strong** | **95.8×** hits (40,839→426) exact-multiset; requires P3b on `equipment/page.tsx:18` (`equipment-recency-index-validation-2026-12-18.md`) |
| P6d | `equipment_assignments(org, assigned_at desc)` | VALIDATED-strong contingent on pagination | 30× (16,700→557) with limit 100; distinct access pattern from P6b — both may coexist |
| P6e | `freight_transactions(org, created_at desc)` | **VALIDATED-strong** | 8,082→215 hits deterministic plan evidence (`substrate-integrity-and-settlement-feed-recency-2026-12-18.md`) |
| P6f | `settlement_lines(org, created_at desc)` | **VALIDATED-strong** | 23,648→411 hits deterministic plan evidence (same) |
| P6g | `settlement_statements(org, period_end desc)` | registered-candidate | KPI feed; requires P3b; production-scale gate |

**Cloud-validation protocol (2026-12-19):** `index-cloud-validation-protocol-2026-12-19.md` — sequencing doctrine (P3b+index deploy as one bundle per surface; validate pre-scalar where sequencing permits; buffer hits primary metric), per-bundle procedure with row-equivalence blocking gates, ordered bundle inventory with bundle-1-as-protocol-control, and honesty constraints carried from lane canon.

**Boundary doctrine (canonized):** org-time recency indexes are rejected when join multiplication dominates, validated when the driving scan+sort dominates and the limit truncates before expensive joins. Diagnostic: decompose the plan — if the driving scan's own hits dominate, the index serves; if multiplied node hits dominate, rewrite geometry first.

### Tier 3 — write-path structural, honest ceilings

**P7. Cross-group insert batching** — `performance-cross-group-batching-geometry-2026-12-18.md`. Snapshots 5–6×, metrics ~1.46× ceiling; projected recompute 1.2–1.5×. Implementation contract recorded (nullsafe existence check, RETURNING correlation, empirically documented uint16 parameter limit). **Secondary beneficiary registered:** datatruck import-row insertion — the only unbounded N+1 write path in the application (`write-path-n1-audit-2026-12-18.md`).

**P8. Incremental-window scheduling** — largest write-side lever (`performance-rolling365-recompute-instrumentation-2026-12-18.md`): 1,536 serialized round trips are 81% of recompute wall; incremental windows multiply against ALL per-row work. Design needed post-freeze; no measurement blocker.

**P8b. audit_events_org_time drop** — VALIDATED write-path optimization (`audit-events-write-amplification-2026-12-18.md`): vacuum-controlled factorial on the hottest append-only write table shows ~7-8% write-time savings per 4k-row batch (median 179ms -> 153ms); every production read shape verified unaffected post-drop (backward scan of org_created_idx serves ascending order; entity/chain paths use distinct indexes). org_chain registered as marginal second candidate — conservative program keeps it. Cloud-validation gate applies.

### Tier 4 — structural fan-out

**P9. Operations-page fan-out parallelization** — serial awaits cost ~1.7–2× wall; composes multiplicatively with P5 (`performance-operations-feeds-measurement-2026-12-18.md` §7).

### Tier 5 — semantic levers, product-decision-gated

**P10. Profitability rollup/cache/window narrowing** — geometry proven optimal; cost inherent (`performance-financial-correlation-measurement-2026-12-18.md`).

**P11. Escrow incremental balance rollup** — the only surface where rollup has owner-level cost justification independent of RLS form: scan semantically irreducible, append-only unbounded (`escrow-scale-measurement-2026-12-18.md` §4).

**Pagination/windowing product batch** — closes the complete Class-C boundedness registry: equipment assignments feed (severe), ownership-progress units/schedules feeds, KPI snapshots feed (`boundedness-audit-2026-12-18.md`). Gates P6d and the contingent post-pagination index candidates.

## 3. Explicitly do NOT do — measurement-backed prohibitions

| rejected item | evidence |
|---|---|
| Org-time recency indexes **for join-multiplication-dominated shapes** (operations/inspection/telematics/load/obligation/complaint/compliance) | planner rejects even after ANALYZE; cannot address join-before-limit cost (`performance-operations-feeds-measurement-2026-12-18.md`). **Boundary-corrected: scan-dominated shapes are the opposite — see P6c–P6g** |
| Dropping `performance_metric_results.snapshot_idx` | ~7% noise-edge write win vs genuine service of two heaviest read shapes (`performance-metric-results-index-write-amplification-2026-12-18.md`) |
| Scalar write-policy conversion for insert performance | no first-order benefit; insert cost is FK-validation/btree dominated (`performance-scalar-write-policy-probe-2026-12-18.md`) |
| Financial-correlation pivot-preaggregation rewrite | byte-identical rows AND identical root hits — lateral is filter-selective, not redundant (`performance-financial-correlation-measurement-2026-12-18.md`) |
| Within-statement consolidation of operational summary | exact but 1.1× — shared-window tables trivially small (`performance-command-center-fanout-measurement-2026-12-18.md`) |
| Detail-evidence recency indexes (coaching/disputes/quality/gates) | subject-scoped queries cheap regardless — 12.6–15.7ms entire detail fan-out (`performance-detail-pages-measurement-2026-12-18.md`) |
| Draft-selection index on freight | already covered by `freight_transactions_settlement_window` (`settlement-detail-writepath-measurement-2026-12-18.md`) |
| Journal covering index / pre-aggregated rollup mart | aggregation is 138ms at owner cost for 91k lines — cost was policy evaluation, not geometry (`journal-reporting-rls-measurement-2026-12-18.md`) |
| Broad observation table indexes | calculation scans already index-driven; validated rewrites are the lever (`performance-calculation-phase-instrumentation-2026-12-18.md`) |
| Join-deferral rewrite on equipment history feed | exact-equal hits measured — cost is the driving scan itself; the correct fix is P3b+P6c (`equipment-recency-index-validation-2026-12-18.md` §1) |
| Audit-events index drops **without measurement** | the prohibition is on unmeasured dropping, not drops: the vacuum-controlled audit is now DONE — org_time validated drop registered as P8b; org_chain marginal (`audit-events-write-amplification-2026-12-18.md`). Any further drop requires the same controlled protocol; metric-results precedent counsels skepticism (`api-routes-triage-2026-12-18.md` §3) |

## 4. Correctness-adjacent defects surfaced by measurement (fix regardless of performance)

1. **Backtest output ordering non-total** — evidence arrays/FP rounding already plan-dependent in production (`performance-backtest-scan-rewrite-validation-2026-12-18.md` §5).
2. **Compliance feed tie-straddled limit boundary** — 12 distinct `due_at` across 1,400 rows; page contents around row 100 nondeterministic (`performance-operations-feeds-measurement-2026-12-18.md` §5).
3. **Unbounded monotonic-growth feeds (registry complete)** — `boundedness-audit-2026-12-18.md`: equipment assignments severe (no LIMIT at all), ownership-progress units/schedules, KPI snapshots — one pagination batch closes all four.
4. **Snapshot-history nullsafe-driver comparison** and **metric-rate aggregate missing period_type grain** — semantics prerequisites canonized in `performance-index-measurement-reconciliation.md` step 7.

## 5. Cloud-validation requirements before landing

Every number is scratch/lane-host evidence at synthetic-fixture scale:

- The scalar pilot REQUIRES the cloud A/B protocol in its design document — multi-org tenant catalogs, production cardinality, write-path regression monitoring.
- All seven indexes require production-scale `EXPLAIN` validation; for P6b/P6g the gate is load-bearing, for the validated-strong members it is confirmation.
- Scale-reopening questions: whether org-time indexes pay for the *rewritten* operations shapes at production scale; absolute magnitudes of all ratios.
- Nothing requires further lane-host measurement to begin post-freeze implementation.

## 6. Methodological canon

1. Loop-multiplied buffers ≠ redundant work when correlation filters are selective — compare root-level hits.
2. Interleaved within-session medians mandatory — inter-session host variance is 2–3×.
3. Vacuum-controlled alternation mandatory for insert-cost measurement.
4. Smoke-test numbers are runtime-policy-inclusive — not query-geometry evidence.
5. RLS cost scales with rows scanned, not rows returned.
6. Exact production query texts or imported production functions only.
7. `set session authorization` + session-level `set_config` required for actor emulation; row-count sanity assertions mandatory (silent zero-row failure mode documented).
8. Decompose-before-concluding: the boundary-doctrine diagnostic (scan-dominated vs multiplication-dominated) determines index vs rewrite.
9. Experimental schema objects dropped same-session or clone-only — substrate fidelity is load-bearing (incident of record: `substrate-integrity-and-settlement-feed-recency-2026-12-18.md` §1).
10. Multiset hashing mandatory for tie-non-total orderings; exclusion constraints are load-bearing for fixture shape.

## 7. Inventory closure statement

Every surface class measurement-closed: all `page.tsx` (measured/triaged), all API routes, write paths (N+1 audited), calculation service, portal surfaces, static registries. The lane's residual duties: v2 batch-landing byte-verification, CTO redirection response, post-freeze cloud-validation support.
