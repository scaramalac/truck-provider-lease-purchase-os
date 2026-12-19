# API-routes triage — final surface class closed; audit export measured-covered; audit-table index-inventory watch item registered

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; read-only measurement on the migration-faithful scratch
**Depends on:** `inventory-triage-measurement-2026-12-18.md`, `equipment-recency-index-validation-2026-12-18.md` (boundary doctrine), `journal-reporting-rls-measurement-2026-12-18.md` (GL export)

## 1. Scope and verdicts

All 17 `app/api/**/route.ts` surfaces triaged — the last unmeasured surface class in the application. Verdicts:

| route | shape | verdict |
|---|---|---|
| `audit/export/route.ts:26-29` | org-wide audit scan, `order by created_at desc limit 1000`, explicit org predicate | **measured-covered** — 1.3ms/14 hits, planner uses the *existing* `audit_events_org_created_idx` (0069) exactly as the boundary doctrine predicts: scan-dominated recency shape truncated at limit. No action even at production scale — rows touched bounded by limit |
| `finance/general-ledger.csv/route.ts` | journal export | already measured — `journal-reporting-rls-measurement-2026-12-18.md` (9.5× RLS multiplier; scalar-pilot beneficiary) |
| `finance/profitability-pdf/route.ts` | 0 direct queries — reuses the measured profitability rows path | covered by `performance-financial-correlation-measurement-2026-12-18.md` |
| `legal-documents/package-zip` | 2 template-scoped queries | trivial |
| document download/redline/html/pdf/docx routes | pk lookups | trivial |
| `legal-workflows/[report]/[format]` | 0 direct queries | trivial |

## 2. KPI snapshots feed — measured closure of the last triage gap

`operating-kpis/page.tsx:34` (the one query the inventory triage could not measure due to date-param typing) measured with correct params: **0.1ms/2 hits at fixture** — the table is empty in the fixture substrate. Its unbounded-growth registration in `boundedness-audit-2026-12-18.md` stands as the correct framing: cheap today, monotonic accumulation, post-pagination recency-index candidate contingent on the product batch. No further action.

## 3. Watch item — audit_events write amplification

Inventory observation registered for post-freeze review: `audit_events` — the hottest append-only write table in the system (every governed action writes chain-linked rows) — carries **eight indexes**: pkey, `org_time`, `entity`, `actor`, `org_chain`, `org_chain_sequence`, `org_created_idx`, `org_entity_idx`. Potential redundancy between the org-time-ordering family (`org_time` vs `org_created_idx` vs `org_chain_sequence`) deserves the vacuum-controlled write-amplification audit treatment (`performance-metric-results-index-write-amplification-2026-12-18.md` methodology) post-freeze — but the metric-results precedent counsels skepticism: the marginal write cost of narrow indexes measured at noise-edge, and audit rows are small. Registered as a low-priority measurement candidate, **not** a ladder member; dropping any audit index without the controlled measurement would repeat the static-analysis mistakes this lane exists to correct.

## 4. Surface-closure statement

With this artifact **every surface class in the application is measurement-closed**: all `page.tsx` (measured or triaged), all API routes (this artifact), write paths (`write-path-n1-audit-2026-12-18.md`), the calculation service (extensive artifact family), portal surfaces, and boundedness/N+1 static registries. The lane's remaining work is exclusively: (a) v2 batch-landing byte-verification when the merge lands, (b) response to CTO redirection, (c) cloud-validation support post-freeze.
