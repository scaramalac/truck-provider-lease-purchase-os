# Phase 10 requirements traceability matrix

Status: living traceability baseline. “Planned” items are not represented as complete. Production activation remains blocked.

| Requirement | Planned/implemented artifact | Validation | Status |
|---|---|---|---|
| Native integrated module, not standalone | `app/(authenticated)/performance*`, `app/portal/performance`, existing DB/auth/audit/RLS/design system | browser/permission regression passing | implemented in synthetic UI |
| Industry benchmarking adopted/modified/rejected | `docs/PHASE10_ARCHITECTURE.md` | documentation review | implemented in architecture |
| No official FMCSA/CSA/SMS/insurance/government rating claim | methodology labels, UI disclaimers, docs | browser/text regression passing | implemented in synthetic UI |
| Driver vs contracting-business separation | `performance_drivers`, assignments, subject-specific snapshots/events | database/unit tests passing, including multi-driver distinction | implemented in synthetic pipeline |
| Support company drivers, owner-operators, lease purchase, multi-driver businesses | driver type and assignment model | synthetic fleet tests passing | implemented in synthetic pipeline |
| Configurable deterministic 0–100 scoring | `lib/performance/scoring.ts`, policy versions, metric definitions | exact unit tests A/B/boundaries passing | foundation implemented |
| Seven categories and detailed metric allocations | `defaultPerformanceMetricDefinitions` and policy-version schema | unit tests passing | foundation implemented |
| Exposure normalization and thresholds | exposure records and `calculateMetric`/`weightedEventTotal` | unit tests passing | foundation implemented |
| FMCSA roadside inspection/violation intelligence | `/performance/operations` inspection/violation register, DataQs/disposition/corrective-action workflow, deduplicated canonical evidence | browser workflow regression passing | implemented in synthetic UI |
| Official/internal methodology separation | methodology source/version fields and labels | unit/text tests | planned |
| Safety ceilings/qualification gates | safety-gate table, exact DB ceiling mapping and score cap logic | unit/database tests passing | foundation implemented |
| ELD/GPS/telematics normalization architecture | telematics source/event tables, ingestion logs, CSV validation helpers | duplicate/outage/privacy tests passing | foundation implemented |
| No off-duty unnecessary location collection | schema avoids precise off-duty coordinates; ingestion rejects prohibited location detail | ingestion unit test passing | foundation implemented |
| Flatbed cargo securement and protected defect reporting | compliance requirements/events and protected exclusions | regression example G unit/schema tests passing | foundation implemented |
| Availability/time-off separation | availability records plus operations utilization summary/exclusion visibility | pipeline/browser tests passing | implemented in synthetic UI |
| Load offers/commitments/refusals | load-offer table plus operations outcome/responsibility workflow; protected refusals cannot become attributable failures | pipeline/browser tests passing | implemented in synthetic UI |
| Complaint investigation | complaint table plus `/performance/operations` investigation/resolution workflow | database/browser tests passing | implemented in synthetic UI |
| Equipment stewardship/preventability | `/performance/operations` adjudication workflow with mandatory exclusion categories | schema/browser tests passing | implemented in synthetic UI |
| Revenue/productivity integration | existing freight/settlement data plus opportunity-adjusted targets | financial reconciliation tests | planned |
| Financial obligation analytics | obligation records and scoring exclusions; authoritative settlement linkage pending | deferral/dispute/exclusion schema tests passing | foundation implemented |
| No automated credit underwriting/financial punishment | hard product rule, schema exclusions, UI warnings | schema/unit/browser text regression passing | implemented as restriction; adversarial expansion pending |
| Mobile application compliance | compliance requirement/record tables plus operations verification workflow | seed/browser tests passing | implemented in synthetic UI |
| Restricted PSP/MVR/qualification workspace | `/performance/screening`, `performance.screening.review`, management-only RLS, purpose-limited access logs, no raw PSP/MVR storage | browser/schema tests passing | implemented in synthetic UI |
| Professional conduct objective evidence | canonical event/adjudication provisions | vague-label/authorization tests | planned |
| Rolling periods, recency and immutable snapshots | snapshot/policy schema, immutable triggers, recency engine | mutation/immutability tests passing | foundation implemented |
| Data confidence, coverage and bounds | data-quality fields, metric-level coverage and metric results | outage/missing-data tests passing | implemented in synthetic pipeline |
| Event adjudication/deduplication | canonical incidents/source links/adjudications and merge helper | regression example E unit/database tests passing | foundation implemented |
| Explainable scoring/reason codes | immutable metric result formulas/explanations and standardized reason fields | exact unit/database tests passing | implemented in synthetic pipeline |
| Grades/intervention classifications | grade function/statuses | exact boundary unit tests passing | foundation implemented |
| Premium individual scorecard UI | reusable score hero/category bars/trend/cards at `/performance/snapshots/[snapshotId]` | browser/a11y/overflow regression passing | implemented in synthetic UI |
| Fleet-wide command center | `/performance` dashboard, score distribution, trend, category health, alert center, period selector | browser/a11y/overflow regression passing | implemented in synthetic UI |
| Contractor-facing mobile scorecard | `/portal/performance` linked from portal quick actions | mobile browser/a11y/overflow regression passing | implemented in synthetic UI |
| Coaching/improvement plans | coaching table plus create/update evidence workflow | browser workflow regression passing | implemented in synthetic UI |
| Configurable alerts | derived alert center implemented; notification-policy configuration/deduplication pending | browser rendering regression passing | partially implemented |
| Profitability correlation analytics | analytics links to existing financial engine | reconciliation tests | planned |
| Versioned policy configuration workspace | `/performance/policy` editable draft cloning, validation, submit/approve/reject workflow, immutable approved versions | browser workflow regression passing | implemented in synthetic UI |
| Formal dispute/appeal process | contractor submission, independent management review states, evidence/decision controls | browser workflow regression passing | implemented in synthetic UI |
| Granular privacy/RBAC/RLS | performance permissions, contractor self-access permission and tenant/contractor RLS | schema/browser authorization regression passing | implemented in synthetic UI |
| Synthetic fleet of 30+ profiles and 12 months history | deterministic seed: 30 performance contractors, 34 drivers, 12 months | seed/count/pipeline tests passing | implemented in synthetic pipeline |
| Regression examples A–G | exact unit tests plus synthetic pipeline scenario tests | Vitest/database tests passing | foundation implemented |
| Adversarial tests | dedicated test suite | CI | planned |
| Calibration/validation limitations | methodology/calibration documentation | documentation | planned |
| Data dictionary and schema controls | `docs/PHASE10_DATA_DICTIONARY.md`, migration `0098` | migration/schema tests passing | foundation implemented |
| Feature flags/activation gates | production authorization is schema-blocked; calculator uses approved synthetic/shadow versions only | migration/schema review passing | foundation implemented |
| Smaller reviewable PRs | stacked Phase 10 PR sequence | PR review/CI | in progress |

This matrix must be updated as implementation lands; no “planned” row may be represented as operational functionality.
