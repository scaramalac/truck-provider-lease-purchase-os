# Boundedness audit — complete registry of unbounded ordered queries; three new monotonic-growth hazards classified

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; static audit completing the boundedness defect registry; measurements cited from prior artifacts
**Depends on:** `inventory-triage-measurement-2026-12-18.md` (equipment assignments defect), `equipment-recency-index-validation-2026-12-18.md`

## 1. Method and scope

Programmatic scan of every `db.query` template literal in `app/`: ordered queries with no `LIMIT` and non-aggregate shape — **34 hits**. Each classified by growth semantics. Raw extraction in the companion JSON. The audit completes the boundedness defect registry so the post-freeze program can size pagination work once rather than rediscovering it page by page.

## 2. Classification

### Class A — bounded by nature (no defect; no action)

Reference/config tables with inherently small cardinality: `legal_entities`, `launch_gates`, `workflow_definitions`, `contractors` lists (bounded by contractor count — small), `kpi_metric_definitions`, `legal_document_templates` categories/dependencies, integration connections, ancillary catalog, compliance jurisdictional reference reads. ~20 of 34 hits. Their unboundedness is theoretical only.

### Class B — subject-scoped bounded (no defect; cost bounded by the subject)

Portal queries (`portal/page.tsx:27,28,33,36,38`) — all contractor-scoped: a single contractor accumulates assignments/contracts/disputes at most in the dozens over years. Settlement detail queries (`settlements/[id]/page.tsx:14,15,17,24`) — statement-scoped, bounded by per-statement volume. `legal-documents/[templateId]` — template-scoped. No action; growth is per-subject, not per-system.

### Class C — monotonic-growth hazards (registered defects)

| query | growth driver | fixture measurement | severity |
|---|---|---|---|
| `equipment/page.tsx:17` assignments feed | units × contractors × time — multiplicative | 8.0s/16,762 hits | **severe** — already defect 2b |
| `ownership-progress/page.tsx:14` equipment units feed | fleet size — linear, slow | 51.5ms/143 hits, rows=70 | moderate |
| `ownership-progress/page.tsx:15` purchase schedules feed | contract volume — linear | 90.1ms/164 hits | moderate |
| `operating-kpis/page.tsx:34` KPI snapshots feed | metrics × periods — accumulates monotonically | untriaged (date-param) — scan shape org-wide | moderate |

Class-C entries share the equipment-assignments defect structure: every page view scans, sorts, and returns the full history; cost grows linearly forever regardless of database intervention; remediation requires product pagination/windowing decisions. None is as severe as the assignments feed (multiplicative growth + no-limit + no-org-predicate compounding), but all belong to the same product-semantics batch.

## 3. Interaction with the recency-index validations

The Class-C feeds are exactly the shapes the boundary doctrine covers — **if** pagination lands: `equipment_units` and `purchase_schedules` do not have natural recency orderings (unit_number/schedule ordering is categorical), so their post-pagination shape is index-trivial or scan-small either way; the KPI snapshots feed is period-ordered and would pair with a `(organization_id, period_end desc)`-class index candidate post-pagination. Registered as contingent candidates, not ladder members — the pagination decision gates everything.

## 4. Effect on the capstone

`post-freeze-patch-program-synthesis-2026-12-18.md` §4 defect 2b is extended from the single equipment-assignments case to the full Class-C registry — one product batch (pagination/windowing doctrine) closes all four. The audit also closes the static-coverage question for boundedness: no further unbounded-growth query shapes exist in the application beyond this registry.
