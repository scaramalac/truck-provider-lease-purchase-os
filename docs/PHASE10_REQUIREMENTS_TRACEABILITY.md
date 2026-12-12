# Phase 10 requirements traceability matrix

Status: living traceability baseline. “Planned” items are not represented as complete. Production activation remains blocked.

| Requirement | Planned/implemented artifact | Validation | Status |
|---|---|---|---|
| Native integrated module, not standalone | `app/(authenticated)/performance*`, existing DB/auth/audit/RLS/design system | browser/permission regression | planned |
| Industry benchmarking adopted/modified/rejected | `docs/PHASE10_ARCHITECTURE.md` | documentation review | implemented in architecture |
| No official FMCSA/CSA/SMS/insurance/government rating claim | methodology labels, UI disclaimers, docs | text regression/manual review | planned |
| Driver vs contracting-business separation | `performance_drivers`, assignments, subject-specific snapshots/events | database/unit tests passing, including multi-driver distinction | implemented in synthetic pipeline |
| Support company drivers, owner-operators, lease purchase, multi-driver businesses | driver type and assignment model | synthetic fleet tests passing | implemented in synthetic pipeline |
| Configurable deterministic 0–100 scoring | `lib/performance/scoring.ts`, policy versions, metric definitions | exact unit tests A/B/boundaries passing | foundation implemented |
| Seven categories and detailed metric allocations | `defaultPerformanceMetricDefinitions` and policy-version schema | unit tests passing | foundation implemented |
| Exposure normalization and thresholds | exposure records and `calculateMetric`/`weightedEventTotal` | unit tests passing | foundation implemented |
| FMCSA roadside inspection/violation intelligence | inspection/violation tables and workflows | database/browser tests | planned |
| Official/internal methodology separation | methodology source/version fields and labels | unit/text tests | planned |
| Safety ceilings/qualification gates | safety-gate table, exact DB ceiling mapping and score cap logic | unit/database tests passing | foundation implemented |
| ELD/GPS/telematics normalization architecture | telematics source/event tables, ingestion logs, CSV validation helpers | duplicate/outage/privacy tests passing | foundation implemented |
| No off-duty unnecessary location collection | schema avoids precise off-duty coordinates; policy documentation | schema/security review | planned |
| Flatbed cargo securement and protected defect reporting | compliance requirements/events and protected exclusions | regression example G | planned |
| Availability/time-off separation | availability records, excluded statuses | regression example C unit/pipeline tests passing | implemented in synthetic pipeline |
| Load offers/commitments/refusals | load-offer table and outcome attribution | regression example D unit/pipeline tests passing | implemented in synthetic pipeline |
| Complaint investigation | complaint table with substantiation/attribution | unverified-allegation test | planned |
| Equipment stewardship/preventability | equipment incident workflow/exclusions | regression example G unit/schema/pipeline tests passing | foundation implemented |
| Revenue/productivity integration | existing freight/settlement data plus opportunity-adjusted targets | financial reconciliation tests | planned |
| Financial obligation analytics | obligation records linked to authoritative financing/settlement sources | deferral/dispute/exclusion tests | planned |
| No automated credit underwriting/financial punishment | hard product rule, checks/tests, UI warnings | adversarial tests | planned |
| Mobile application compliance | compliance requirement/record tables and portal obligations | mobile browser tests | planned |
| Restricted PSP/MVR/qualification workspace | management-only restricted tables/permissions/access logs | security/RLS tests | planned |
| Professional conduct objective evidence | canonical event/adjudication provisions | vague-label/authorization tests | planned |
| Rolling periods, recency and immutable snapshots | snapshot/policy schema, immutable triggers, recency engine | mutation/immutability tests passing | foundation implemented |
| Data confidence, coverage and bounds | data-quality fields, metric-level coverage and metric results | outage/missing-data tests passing | implemented in synthetic pipeline |
| Event adjudication/deduplication | canonical incidents/source links/adjudications and merge helper | regression example E unit/database tests passing | foundation implemented |
| Explainable scoring/reason codes | immutable metric result formulas/explanations and standardized reason fields | exact unit/database tests passing | implemented in synthetic pipeline |
| Grades/intervention classifications | grade function/statuses | boundary tests | planned |
| Premium individual scorecard UI | score hero/category bars/cards/charts | screenshots/browser/a11y | planned |
| Fleet-wide command center | `/performance` dashboard/charts/filters | browser tests | planned |
| Contractor-facing mobile scorecard | portal section | mobile tests | planned |
| Coaching/improvement plans | coaching table/workflow | browser/database tests | planned |
| Configurable alerts | notification integration/dedupes | unit/browser tests | planned |
| Profitability correlation analytics | analytics links to existing financial engine | reconciliation tests | planned |
| Versioned policy configuration workspace | configuration UI and prohibited-configuration validation | browser/unit tests | planned |
| Formal dispute/appeal process | performance dispute table/portal workflow | database/browser tests | planned |
| Granular privacy/RBAC/RLS | permissions and RLS policies | cross-tenant/unauthorized tests | planned |
| Synthetic fleet of 30+ profiles and 12 months history | deterministic seed: 30 performance contractors, 34 drivers, 12 months | seed/count/pipeline tests passing | implemented in synthetic pipeline |
| Regression examples A–G | exact unit tests plus synthetic pipeline scenario tests | Vitest/database tests passing | foundation implemented |
| Adversarial tests | dedicated test suite | CI | planned |
| Calibration/validation limitations | methodology/calibration documentation | documentation | planned |
| Data dictionary and schema controls | `docs/PHASE10_DATA_DICTIONARY.md`, migration `0098` | migration/schema tests passing | foundation implemented |
| Feature flags/activation gates | launch/performance activation settings | gate tests | planned |
| Smaller reviewable PRs | stacked Phase 10 PR sequence | PR review/CI | in progress |

This matrix must be updated as implementation lands; no “planned” row may be represented as operational functionality.
