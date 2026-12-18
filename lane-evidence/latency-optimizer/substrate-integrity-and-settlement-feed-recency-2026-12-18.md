# Substrate-integrity incident + settlement-feed recency validation — experiment-index contamination remediated; boundary doctrine extended to three more validated indexes

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product/database surfaces frozen; scratch substrate restored to migration fidelity
**Depends on:** `equipment-recency-index-validation-2026-12-18.md` (boundary doctrine), `settlement-detail-writepath-measurement-2026-12-18.md`

## 1. Substrate-integrity incident: discovery, assessment, remediation

**Discovery.** While applying the recency boundary doctrine to settlement-list feeds, the measurement probe returned plans using indexes named `latency_experiment_*` — objects that do not exist in the integration migration chain. Inventory found **four leftover experiment indexes** in the scratch substrate, all `(organization_id, created_at desc)`, on `contractors`, `freight_transactions`, `settlement_lines`, `settlement_statements` — created during the lane's earliest static-analysis experimentation phase and never dropped.

**Contamination assessment — all published artifacts reviewed:**

| artifact surface | verdict |
|---|---|
| settlement-detail writepath (`settlement-detail-writepath-measurement-2026-12-18.md`) | **uncontaminated** — the freight detail query observed as a seq scan (the experiment index was org-created ordering, useless for statement equality — planner correctly ignored it); lines query used the *real* `settlement_lines_statement_idx` (0069); draft selection used the real `settlement_window` index |
| portal dashboard (`portal-dashboard-measurement-2026-12-18.md`) | **uncontaminated** — all queries contractor-scoped equality access; org-leading experiment indexes are useless for contractor predicates |
| candidate-index validation (`candidate-index-validation-2026-12-18.md`) | **uncontaminated** — BEFORE plan observed as genuine seq scan; clones templated post-contamination but the experiment index cannot serve statement-equality access |
| command-center / operations / escrow / journal / actor-gradient / detail-pages / inventory-triage | **uncontaminated** — disjoint tables (performance_metric_*, escrow_*, journal_*, equipment_*, compliance/obligation/load tables) |

The only distorted measurements were the same-day *unpublished* settlement-list feed probes — caught before publication, which is exactly what the verification discipline is for.

**Remediation.** All four experiment indexes dropped; inventory verified at zero remainder. Scratch substrate restored to migration fidelity. **New hygiene canon:** experimental schema objects must be dropped in the same session that creates them, or in disposable clones only; any substrate mutation requires a same-session fidelity check. Registered as a process failure with corrective doctrine — the lane self-reports rather than concealing.

## 2. The silver lining: an accidental controlled experiment

The contamination window inadvertently produced before/after evidence for exactly the indexes the boundary doctrine prescribes for these feeds. Post-remediation clean-substrate measurement (interleaved, runtime management RLS) vs the contamination-era measurements:

| feed | clean substrate (no index) | with `(org, created_at desc)` index | source shape |
|---|---:|---:|---|
| freight list feed `settlements/page.tsx:24` (limit 100) | 471.7ms / **8,082 hits** — seq scan 7,962 dominating | 8.1ms / **215 hits** — index scan stops at 100 rows | **scan-dominated** |
| settlement-lines feed `settlements/page.tsx:30` (limit 150) | 947.8ms / **23,648 hits** — all 10,617 lines produced pre-sort | 15ms / **411 hits** — index scan stops at 150 rows | **scan-dominated** |

Hits are deterministic buffer evidence — immune to the non-interleaved capture caveat that applies to the timing values. Row-equivalence is structural (pure access-path change, identical query text and data). Plan decomposition confirms both are scan-dominated recency shapes per the boundary doctrine: the driving table's own scan hits dominate the total; joins are cheap per-row lookups after truncation.

**linesFeed decomposition note:** the no-index plan is pathological in a second way — the planner drives from a `settlement_statements` seq scan and probes lines per statement, multiplying 10,617 rows before the sort. The index eliminates this not by "reducing multiplication" but by giving the planner an *ordering-preserving access path on the correct driving table*, inverting the plan to scan lines in order and stopping at 150. Consistent with the boundary doctrine: the test is where the hits concentrate, not the plan shape label.

## 3. Third candidate: kpi settlement feed

`operating-kpis/page.tsx:37` — `order by period_end desc limit 12` with **no org predicate** (predicate-repair family member): seq scan `settlement_statements` 920 of 1,036 hits for a 12-row result. Scan-dominated recency shape. Candidate `settlement_statements(organization_id, period_end desc)` registered — small-table at fixture scale (338 rows) but production growth is monotonic; validation bundled by analogy to the two measured cases with production-scale EXPLAIN gate.

## 4. Effect on the capstone ladder

`post-freeze-patch-program-synthesis-2026-12-18.md` P6 extends:

- **P6e `freight_transactions(organization_id, created_at desc)`** — validated-strong on deterministic plan/hits evidence (8,082→215 hits) for the settlements-list freight feed.
- **P6f `settlement_lines(organization_id, created_at desc)`** — validated-strong on deterministic plan/hits evidence (23,648→411 hits) for the lines feed.
- **P6g `settlement_statements(organization_id, period_end desc)`** — registered-candidate for the KPI feed; requires P3b predicate repair; production-scale validation gate.

Program tally: **seven** evidence-supported indexes (five validated-strong, one strong-contingent, one registered-candidate) — the boundary doctrine having converted the lane's most-cited prohibition into its most productive index family. Methodological humility note: every one of these lives behind the cloud-validation gate; the lane's confidence is structural (rows-touched logic), not absolute-timing.

## 5. Cumulative defect-class tally for the post-freeze program

1. Direct-form RLS policy evaluation — dominant systemic cost (five evidence lines).
2. Missing org predicates foreclosing index remediation — equipment page, KPI feed, others.
3. Missing result boundedness — equipment assignments feed.
4. Tie-non-total orderings at limit boundaries — compliance feed, backtest, freight detail ordering.
5. Experiment-substrate contamination — process class, corrective doctrine now canonized.
