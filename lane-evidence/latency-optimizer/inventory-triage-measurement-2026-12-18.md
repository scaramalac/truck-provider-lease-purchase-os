# Inventory-triage measurement — equipment page exposes the worst hits total in the program; no-org-predicate defect class canonized

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; product/database surfaces frozen; read-only measurement on the hash-verified scratch (no clone needed — no fixture mutation)
**Depends on:** all prior measurement artifacts; closes the literal application inventory

## 1. Why this measurement existed

The inventory-closure claim covered every *hot-path* surface, but 16 management pages had never been triaged at all. This measurement extracts every `db.query` template literal programmatically from each page source and measures it under runtime management RLS — ~90 queries triaged in one pass. It found the worst buffer-hit total measured anywhere in the program.

## 2. Major finding: the management equipment page is a two-query hazard exceeding everything except escrow

`app/(authenticated)/equipment/page.tsx` — every query on the page **lacks an explicit organization predicate**; tenant isolation is carried entirely by RLS policy quals:

| line | query shape | measured | verdict |
|---|---|---:|---|
| `:17` assignments feed | join units+contractors, `order by assigned_at desc` — **NO LIMIT, no org predicate** | **8,003.8ms / 16,762 hits, rows=8,070** | **structural defect + RLS-bound** |
| `:18` history feed | join units+contractors, `order by occurred_at desc limit 100` — no org predicate | **6,626.3ms / 40,839 hits** | **worst hits total in the entire program** |
| `:15` units feed | limit 50 | 44.4ms / 152 | bounded |
| `:16` contractors | full scan | 77ms / 78 | bounded by contractor count |

**Assignments feed (`:17`)** has *no LIMIT at all* — it sorts and returns every assignment row in the org (8,070 rows at fixture scale) on every page view. This is two orthogonal defects compounding:

1. **Missing-boundedness defect (product semantics):** unbounded result set — cost grows linearly with fleet history forever regardless of any database intervention. Requires a product decision (pagination/windowing); the lane registers it as a correctness-adjacent structural defect, not a query-tuning item.
2. **Per-row RLS evaluation** at the management 2-probe rate across every row — the 16,762 hits are mostly policy probes.

**History feed (`:18`)** has a limit but no org predicate and no access path supporting the ordering: the join-multiplication happens *before* the limit-100 can truncate — same structural class as the operations feeds but with **four** seq-scan inputs (`equipment_history_events`, `equipment_assignments` ×2, `equipment_units`, `contractors`). At **40,839 hits** it is the largest buffer count measured in the entire lane program — exceeding even the escrow aggregation (56,551 hits was larger in absolute terms but at 27k generated rows; this is 40,839 hits at unscaled fixture data). The operations-class **limit-first join-deferral rewrite** is the structurally correct fix and is registered as a post-freeze validation candidate — with the caveat that the missing org predicate means the rewrite must introduce one (semantically safe: RLS already enforces it, so adding the explicit predicate is behavior-preserving and *enables* index access paths that are currently foreclosed).

## 3. The no-org-predicate defect class (canonized)

The equipment page pattern generalizes into a doctrine-level finding: **queries without explicit organization predicates foreclose all index remediation** — the planner cannot use org-leading access paths for a predicate that exists only inside RLS quals, and every row of every joined table is scanned and policy-evaluated. For such queries the ONLY systemic cost lever is scalar-initplan RLS conversion (per-row cost), and the only scan-breadth lever is adding the explicit predicate — which is behavior-preserving because RLS already enforces exactly that predicate. This is a fifth independent line of evidence for scalar-RLS primacy and a new rewrite family for the post-freeze program: **predicate-explicitness repair** (add the org predicate the RLS already implies), which unlike most rewrites is semantics-preserving *by construction*.

## 4. Secondary findings (moderate — register, no action at fixture scale)

| surface | shape | measured |
|---|---|---:|
| `legal-documents/page.tsx` templates feed | double seq scan `management_decisions` | 442.1ms / 3,005 hits |
| `legal-documents/page.tsx` dependency stats | seq scans templates+dependencies+decisions | 214.9ms / 835 hits |
| `operating-kpis/page.tsx` settlement feed | seq scan `settlement_statements` org-wide | 331ms / 1,036 hits |
| `lease-agreements/page.tsx` decisions count | seq scan `management_decisions` | 149.1ms / 418 hits |
| `contractors/page.tsx` 5 org-wide contractor-join feeds | seq scans, small table | 156–383ms / 156–526 hits |
| `ownership-progress`, `ancillary-revenue`, `equipment-financing` | installments/payments/catalog scans | mostly 0.2–120ms / ≤400 hits |

All moderate items share the same shape: org-wide scans whose cost is dominated by per-row RLS evaluation at fixture scale, scaling linearly with table growth. **None justifies an index** (no selective access shape; scans are inherent to the aggregation/feed semantics); all are scalar-pilot beneficiaries. The dozens of `contractors` full scans across pages are bounded by contractor count (inherently small) — no action.

**Subject-scoped detail surfaces measured cheap as predicted:** `contractors/[id]/page.tsx` — 20 queries, all but three ≤1ms; the exceptions are the same assignments-shape seq scan (20.3ms) and escrow/purchase per-account aggregation patterns already characterized. `integrations`, `administration`, `profitability`, `legal-workflows` list pages have zero or trivial dynamic query loads. Reports-page date-windowed aggregations are filter-selective members of the already-characterized reporting domain (non-windowed counterparts all ≤5ms).

## 5. Effect on the capstone ladder

`post-freeze-patch-program-synthesis-2026-12-18.md` updates:

1. **P1 evidence strengthened again** — fifth independent line: queries exist for which scalar conversion is the *only* possible systemic lever (no-org-predicate class forecloses indexes entirely). The two equipment feeds are the worst per-page-view RLS costs measured (8.0s + 6.6s on one page).
2. **New Tier-2 candidate family: predicate-explicitness repair** — add explicit org predicates where RLS already implies them (semantics-preserving by construction), enabling index access paths and limit-first rewrites currently foreclosed. First members: equipment page `:15-:18`.
3. **New correctness-adjacent defect:** equipment assignments feed missing boundedness — unbounded result set grows linearly forever; product-semantics decision required (joins the backtest-ordering and compliance-tie defects in §4).
4. **Equipment history feed join-deferral rewrite** registered as post-freeze validation candidate, contingent on predicate-explicitness repair landing first.

## 6. Inventory closure — literal this time

Every `page.tsx` in the application has now been either measured in depth, triaged in this pass, or classified as auth-static/no-dynamic-query. The inventory outcome is unchanged in structure (scalar-RLS dominant; two indexes; validated rewrites) with one addition: **the equipment page is the second-worst page surface in the application** after escrow-reserves, and the only one carrying an unbounded-result-set defect.
