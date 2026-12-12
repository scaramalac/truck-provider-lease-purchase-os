# Phase 10 performance intelligence data dictionary

Status: synthetic-development schema dictionary. The schema intentionally excludes raw PSP/MVR images/files, precise unnecessary off-duty GPS coordinates and unrestricted personal identifying details.

## Subject and policy tables

| Table | Purpose | Important fields and controls |
|---|---|---|
| `performance_drivers` | Individual human driver distinct from contracting business | `driver_type`, optional `contractor_id`, lifecycle status, synthetic flag, tenant/contractor RLS |
| `performance_driver_contractor_assignments` | Effective-dated driver-to-business assignment history | driver/contractor tenant-aware FKs, effective dates, assignment role |
| `performance_scorecard_policies` | Versioned scorecard family and activation state | population type, approval status, hard non-production operational activation check |
| `performance_scorecard_policy_versions` | Immutable scoring configuration | category weights, ceilings, exposure/recency/data-quality/prohibited-use JSON, config hash, approval evidence, immutable trigger |
| `performance_metric_definitions` | Metric-level allocation and formula configuration | category, max points, direction, exposure type/unit, target/zero thresholds, minimum exposure, severity map |

## Canonical events and evidence

| Table | Purpose | Important fields and controls |
|---|---|---|
| `performance_canonical_events` | Deduplicated incident/positive/protected event | canonical key, actual driver/contractor/equipment, severity, attribution, responsible party, preventability, safety gate level, scoring inclusion constraint |
| `performance_event_source_records` | Source-specific evidence linked to canonical event | source type/identifier/provider/hash, data quality, permissible-use status, restricted screening hard trigger |
| `performance_event_adjudications` | Append-style adjudication history | current decision, attribution percent, evidence, contractor response, reviewer |
| `performance_exposure_records` | Normalization denominators | driver/contractor subject, period, exposure type, total/eligible values, confidence/outage reason |
| `performance_data_quality_assessments` | Explicit data-confidence register | scope, status, coverage, limitations |
| `performance_metric_observations` | Auditable derived numerator/denominator inputs for deterministic calculations | subject, metric, period, numerator/denominator, confidence/applicability/exclusions, source references, derivation hash |

## Operational source modules

| Table | Purpose | Important fields and controls |
|---|---|---|
| `performance_roadside_inspections` | Roadside inspection header | inspection number/level/date/jurisdiction, actual driver/equipment, OOS/clean status, canonical event link |
| `performance_violations` | Violation/citation detail | violation/regulation/category, official severity/methodology reference, internal severity weights 1/3/6/10, disposition/DataQs/responsibility |
| `performance_telematics_events` | Normalized ELD/GPS/telematics episodes | provider/source identifier, event type/severity/duration/speed data-quality/generalized location/operational status; no precise off-duty coordinates |
| `performance_load_offers` | Freight offers and accepted commitments | windows, rate/miles/requirements, accepted/declined/protected response, outcome/responsibility, protected-response constraint |
| `performance_availability_records` | Daily availability and protected time | active/available/home/rest/downtime statuses, scoring treatment, database protection constraints |
| `performance_equipment_incidents` | Equipment damage/stewardship workflow | before/after condition, cost/downtime, preventability, prior damage/normal wear/manufacturer/carrier failure/outside-control exclusions |
| `performance_complaints` | Service complaint investigation | direction/source/allegation/evidence/response, substantiation status, severity/resolution, unverified scoring constraint |
| `performance_financial_obligations` | Payment timeliness and material overdue analytics | authoritative installment/settlement links, due/paid amounts/dates, deferral/dispute/error/improper/not-due exclusions |
| `performance_compliance_requirements` | Versioned compliance obligations | inspections, securement, logs/documents, qualification/training, population applicability |
| `performance_compliance_records` | Completion evidence for requirements | due/completion/status/evidence/exemption/system outage/verification, protected exclusions |

## Scoring, disputes and coaching

| Table | Purpose | Important fields and controls |
|---|---|---|
| `performance_safety_gates` | Serious/major/critical ceiling records | exact ceiling mapping 79/59/39, activation criteria/evidence/reviewer, active/resolved lifecycle |
| `performance_qualification_statuses` | Restricted qualification/safety status | qualified/review/restricted/ineligible, expiration metadata only, no medical details, management-only RLS |
| `performance_score_snapshots` | Immutable calculated scorecard | driver/contractor subject, policy/version/period, raw/final score, grade/classification, ceiling/coverage/status/bounds/hash/explanation |
| `performance_metric_results` | Immutable metric-level explanation | numerator/denominator/observed/target/zero/recency/confidence/reasons/source references/formula/improvement explanation |
| `performance_score_disputes` | Formal score/event dispute and appeal lifecycle | disagreement/evidence/status/deadlines/independent review/decision/corrected snapshot link |
| `performance_coaching_plans` | Closed-loop coaching/improvement | type, legally required vs voluntary classification, issue/evidence/standard/action/reviewer/completion/follow-up |
| `performance_ingestion_runs` | Auditable adapter/import execution | provider/mode/status/row counts/source hash/permissible use/dry run/errors |
| `performance_access_logs` | Purpose-specific access evidence | actor/purpose/resource/access type, append-only trigger |
| `performance_alert_rules` | Configurable synthetic alert thresholds and severity | rule type, threshold/comparison/severity/enabled state, population/configuration, synthetic flag, tenant RLS |
| `performance_alert_events` | Deduplicated operational alert instances requiring human review | rule linkage, contractor/driver subject, dedupe key, severity/status, evidence detail, acknowledgement/resolution audit fields, tenant/contractor RLS |

Migration `0105` hardens performance row-level security so contractor-scoped database contexts may read their own performance evidence and submit their own disputes/access logs, but cannot insert or manipulate score snapshots, metric results, policies, source evidence, alerts or adjudication records. Management write access remains server-enforced through `performance.*` permissions in addition to database RLS.

## Controlled vocabularies

- Internal adverse-event severity weights: minor 1, moderate 3, serious 6, critical 10.
- Equipment severity weights use the same numeric scale with `major` as the user-facing label equivalent to serious internal severity in equipment workflows.
- Safety ceilings: serious attributable violation maximum 79, major preventable incident maximum 59, critical verified misconduct maximum 39.
- Score grades use unrounded final scores: A+ 95–100, A 90–94.99, B 80–89.99, C 70–79.99, D 60–69.99, F below 60.
- Adverse scoring inclusion requires verified attributable or verified partially attributable status. Pending, disputed, protected, non-preventable, dismissed and corrected-out events cannot score.
