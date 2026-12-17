# Phase 10 Driver & Contractor Performance Intelligence architecture

Status: architecture and implementation baseline for synthetic development. This is not an official FMCSA/CSA/SMS rating, not an insurance or government-approved score, not a validated accident-risk prediction, not legal advice, and not approved for production operational use.

## 1. Architectural objectives

The module is a native extension of the existing Truck Provider Lease-Purchase OS. It reuses the established PostgreSQL database, tenant/contractor row-level security, permission model, audit evidence, financial engine, contractor portal, premium design system, synthetic lifecycle controls and CI regression workflow. It does not create a separate application or duplicate authoritative contractor, equipment, settlement, financing or accounting records.

Primary objectives:

1. measure individual driver behavior separately from contracting-business performance;
2. produce explainable deterministic 0–100 scores from versioned configuration;
3. normalize adverse and completion metrics by applicable exposure rather than raw counts;
4. prevent double-counting through canonical incident deduplication;
5. apply non-overridable safety ceilings so revenue cannot offset critical safety concerns;
6. make missing data provisional or insufficient instead of treating it as perfect performance;
7. protect lawful safety refusals, required rest, protected complaints, legitimate disputes and ordinary independent-contractor time off;
8. preserve immutable historical snapshots and complete calculation explanations;
9. keep PSP, raw MVR and other restricted screening data outside the ongoing scoring pipeline;
10. require explicit legal/management/production activation gates before any real operational use.

## 2. Industry benchmarking decisions

Research inputs reviewed during architecture are public methodology/documentation sources, not proprietary vendor data. The implementation adopts concepts without copying proprietary scoring formulas or claiming equivalency.

| Source | Relevant practice | Decision | Implementation consequence |
|---|---|---|---|
| FMCSA SMS methodology (`https://csa.fmcsa.dot.gov/documents/smsmethodology.pdf`) | Violations are severity/time weighted and normalized by exposure; official weights are methodology/version-specific | Modified | Internal minor/moderate/serious/critical weights are proprietary configurable values, versioned separately and never represented as official SMS weights |
| FMCSA SMS FAQ (`https://csa.fmcsa.dot.gov/helpcenter/getfaqbyid/1466`) | Exposure normalization supports fair comparison | Adopted | Metrics use miles, monitored miles, loads, commitments, inspections, payment obligations and other applicable denominators |
| FMCSA PSP FAQ and account agreement (`https://www.psp.fmcsa.dot.gov/FAQ`) | PSP records are solely for pre-employment screening with driver authorization; agreement language restricts storage/linking/reuse | Adopted as a hard boundary | PSP source type is prohibited in ongoing score calculation; restricted screening workspace is separate and purpose-logged |
| FMCSA coercion guidance and 49 CFR 390.6 (`https://www.fmcsa.dot.gov/regulations/faqs-prohibited-coercion-cmv-drivers`) | Drivers must not be punished for refusing regulatory violations | Adopted | Protected refusal and protected-complaint event classifications are excluded from adverse scoring and cannot trigger retaliation alerts |
| STAA protected-refusal guidance (`https://www.fmcsa.dot.gov/regulations/what-protection-afforded-driver-refusing-violate-fmcsrs`) | Refusing operation that violates safety rules can be protected | Adopted | `EXCL_SAFETY_REFUSAL` and independent dispute protections are mandatory, not configurable-off |
| 49 CFR 392.9 and Part 393 (`https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-392/subpart-A/section-392.9`) | Cargo securement must be verified before driving and inspected within required operational intervals, subject to applicable exceptions | Adopted/modified | Flatbed securement tasks and evidence are configurable by cargo/legal applicability; the app does not require unsafe mobile interaction while driving |
| CVSA inspection levels (`https://cvsa.org/inspections/all-inspection-levels`) | Inspection levels and vehicle/driver scope are standardized | Adopted | Roadside inspection records store inspection level, driver/vehicle OOS state, violation/citation/conviction distinction and clean-inspection status |
| Samsara safety-score documentation | Safety events are grouped by behavior, miles/time normalization is used, driver review/acknowledgment supports coaching | Modified | Driver portal shows verified events/reasons and coaching, but acknowledgment is not treated as guilt or legal admission |
| Motive Safety Score documentation | Rolling window, events per 1,000 miles, configurable weights, dismissed events excluded | Modified | Rolling 90-day primary window, configurable exposure unit/thresholds, adjudicated/dismissed/disputed events excluded |
| Geotab Driver Safety Scorecard | 0–100 score, rule weights and risk thresholds are configurable; vehicle-class-specific harsh-event thresholds | Modified | 0–100 deterministic composite, versioned configurable policy, equipment/provider-specific telemetry threshold metadata |
| Lytx safety score documentation | Severity/category weighting, distance normalization, dismissed/unresolved events do not automatically penalize | Adopted/modified | Event adjudication state controls scoring inclusion; unresolved allegations do not reduce scores |
| Netradyne GreenZone materials | Positive reinforcement and explainability improve coaching engagement | Modified | Positive verified behavior is displayed, but positive records cannot erase unresolved critical safety gates |
| Tenstreet safety-management materials | Gather/evaluate/act/close-loop workflows connect events, DQF context, training and corrective action | Modified | Coaching plans close the loop without giving dispatchers unrestricted access to screening/financial data |
| ATRI driver retention/safety research | Coaching and retention may relate to safety outcomes but evidence is contextual and not a simple causal guarantee | Modified | Profitability/safety correlations are labeled analytical correlations, never proof of causation or validated prediction |

Rejected practices:

- raw event-count rankings without exposure normalization;
- treating dismissed, unverified, disputed or duplicate records as independent penalties;
- using revenue or productivity to offset safety ceilings;
- subjective popularity/attitude scores;
- automatic financial penalties, repossession, termination or compensation withholding from a composite score;
- ongoing PSP use, raw MVR replication or unapproved storage/linking of restricted screening data;
- collection of unnecessary precise off-duty location information;
- presenting proprietary scores as government, FMCSA, insurance or scientifically validated risk ratings.

## 3. Actor and subject model

The schema distinguishes:

- **driver subject**: an individual human driver, including company driver, owner-operator driver, lease-purchase driver or additional driver employed/engaged by a contracting business;
- **contractor subject**: the contracting business responsible for business-level obligations such as equipment financing payments, service reliability and contractual compliance;
- **equipment/responsible party**: Truck Provider, Equipment Group, GFS, another lessor, a broker/customer or another responsible party.

A violation or telematics event can reference the actual driver without being copied to every driver in the same contractor. A payment obligation can reference the contractor without being attributed to an individual driver. Multi-driver businesses are represented through driver-contractor assignments and separate subject-specific snapshots.

## 4. Scoring engine design

The scoring engine is deterministic TypeScript plus database-enforced immutable results. It uses no opaque AI score, random factor or hidden manual override.

### Categories and default weights

| Category | Code | Default weight | Exact UI color |
|---|---|---:|---|
| Safety and driving behavior | `safety` | 35 | `#2563EB` |
| Regulatory and application compliance | `compliance` | 15 | `#7C3AED` |
| Reliability and customer service | `reliability` | 15 | `#06B6D4` |
| Equipment stewardship | `equipment` | 10 | `#F59E0B` |
| Revenue and productivity | `productivity` | 15 | `#10B981` |
| Financial obligations | `financial` | 5 | `#6366F1` |
| Professional conduct and contractual compliance | `conduct` | 5 | `#EC4899` |

Default metric allocations are exactly the directive allocations: safety 12/8/6/5/4; compliance 5/4/3/3; reliability 6/5/4; equipment 5/3/2; productivity 7/5/3; financial 4/1; conduct 3/2.

### Formula

For each applicable metric:

- adverse-event rate = weighted verified event count ÷ eligible exposure × standard exposure unit;
- completion percentage = qualifying compliant events ÷ applicable opportunities × 100;
- lower-is-better score = `100 × clamp((zeroThreshold − observed) ÷ (zeroThreshold − target), 0, 1)`;
- higher-is-better score = `100 × clamp((observed − zeroThreshold) ÷ (target − zeroThreshold), 0, 1)`;
- metric points = metric score × metric maximum points ÷ 100;
- category score = applicable earned metric points ÷ applicable maximum metric points × 100 when sufficient applicable data exists;
- weighted contribution = category score × category weight ÷ 100;
- raw score = transparently normalized sum of applicable category contributions;
- final score = `min(raw score, active safety ceiling)`, clamped to 0–100.

Full precision is retained in numeric calculation and storage; rounding is presentation-only. Example regression A must calculate exactly 95.05 and A+. Example B must calculate 77.75 raw and then cap at 59 when a major preventable safety incident is active.

### Missing-data methodology

Metrics are `complete`, `provisional`, `insufficient_exposure`, `missing_source_data`, `not_applicable`, `under_investigation`, `disputed` or `excluded`. Missing safety data is never silently replaced by productivity. Coverage is calculated as reliable applicable metric weight ÷ total applicable metric weight. Initial rating rules are:

- at least 85% coverage and mandatory safety sources complete: standard;
- 70% to below 85%: provisional;
- below 70%: insufficient data/no official composite;
- critical verified incidents can trigger safety review even below ordinary exposure thresholds.

Where unknown applicable metrics remain, lower and upper possible score bounds are calculated by treating unknown metrics as zero or full credit only for bound analysis, never as official performance.

### Recency and snapshots

Rolling 90 days is the default primary period. Severity-based verified adverse events use configurable recency weights of 100% for 0–30 days, 75% for 31–60 days, 50% for 61–90 days and 25% for 91+ days in extended lookbacks, with corresponding exposure-denominator weighting. The synthetic pipeline calculates immutable monthly, rolling 30/90/180/365-day, calendar-quarter, year-to-date and lifetime snapshots from the same canonical monthly observations. Current-week, previous-week and non-month-aligned custom windows are not fabricated from monthly-grain evidence; they require sufficiently granular authorized source data before an official rating can exist. Historical snapshots are immutable. Corrections generate new adjudication/calculation versions or clearly identified restatements; they never silently rewrite history.

Policy versions also carry configurable minimum elapsed exposure, standard/provisional coverage thresholds and applicable subject/driver populations. Unsafe configurations are rejected server-side: category weights must total 100, more severe safety ceilings cannot exceed less severe ceilings, recency weights cannot increase with age, coverage thresholds cannot invert, and missing-data/duplicate/protected-event handling cannot be weakened.

## 5. Canonical incidents, adjudication and deduplication

Source records remain independent but link to one canonical incident. Deduplication keys use source identifiers, inspection identifiers, driver/equipment, timestamp, generalized location, shipment, violation code and incident relationships. A single speeding episode appearing in telematics, roadside inspection and citation records receives one primary scoring attribution.

Every adverse event requires an adjudication state:

`pending_investigation`, `verified_attributable`, `verified_partially_attributable`, `not_attributable`, `non_preventable`, `protected_or_excluded`, `disputed`, `corrected`, or `dismissed`.

Only verified attributable or approved partially attributable events can affect numerical scoring. Pending, unverified, disputed, protected, non-preventable, dismissed or corrected-out events cannot reduce scores. Mandatory legal safety restrictions remain independent of the score.

## 6. Source modules

### Roadside inspections and violations

Stores inspection number/date/level/jurisdiction/driver/equipment/OOS state/clean status plus violation code/citation/regulation/category/official methodology reference/internal severity/citation-vs-violation-vs-conviction/DataQs/disposition. Clean inspections are positive indicators but cannot erase active critical safety gates.

### ELD/GPS/telematics

The initial implementation uses documented synthetic fixtures and CSV ingestion semantics. Provider adapters are interface boundaries only until actual provider documentation, authorization and credentials exist. Normalization stores provider/event type, source identifier, continuous episode grouping, severity, duration, speed-limit confidence, GPS/data quality and outage coverage. Precise unnecessary off-duty location data is outside the data model.

### Flatbed compliance

Compliance requirements cover tractor/trailer inspections, cargo securement evidence, logs/documents, qualification/training/credentials and applicable exceptions. The rules are policy-versioned and system outages are exclusions rather than penalties.

### Availability and load commitments

Availability distinguishes active, available, planned home time, voluntary time off, legally required rest, breakdown, weather, customer delay, carrier delay, awaiting loads and protected circumstances. Ordinary independent-contractor time off and unaccepted freight declines are informational/excluded, not reliability penalties. Only verified attributable failures to perform accepted legal obligations can affect reliability.

### Equipment stewardship

Equipment incidents carry before/after condition, evidence, preventability, prior damage, normal wear, manufacturer defect, lessor/carrier maintenance failure, outside-control and dispute status. Excluded conditions cannot score and cannot create automatic repair charges/deductions.

### Financial obligations

Financial obligation analytics reference existing financing/rental/service/settlement records where available. They exclude authorized deferrals, disputes, carrier errors, improper charges, amounts not due and refundable escrow/reserve balances. Negative settlements are health indicators but not automatic score deductions.

### Screening and qualification

A restricted qualification workspace supports lawful status tracking without raw PSP/MVR storage in the scorecard database. PSP records cannot enter ongoing scoring. MVR raw records are outside the general performance schema; any future lawful operational use requires separate counsel/privacy/provider approval.

## 7. Application modules

Implemented native routes/modules:

- `/performance` — fleet-wide management command center with contractor/driver snapshot registers, alerts, ingestion provenance and coaching priority;
- `/performance/snapshots/[snapshotId]` — immutable subject-level scorecard, exact metric evidence, safety gates, event attribution, coaching workflow and independent dispute/appeal review;
- `/performance/policy` — policy configuration/version workspace with immutable approved versions and production-activation block;
- `/performance/operations` — roadside inspections/violations, telematics, availability, load commitments, equipment stewardship, complaints, mobile/flatbed compliance and financial-obligation evidence;
- `/performance/screening` — restricted qualification/screening status workspace with access logging and no raw PSP/MVR storage;
- `/performance/analytics` — profitability correlation analytics, configurable benefit sensitivity, alert rules/events and fleet reporting;
- `/performance/design-system` — internal reusable performance tokens/components reference implementing the mandatory category palette;
- contractor portal `/portal/performance` — mobile My Performance Scorecard, coaching visibility, protected dispute submission and contractor-scoped PDF download;
- `/api/reports/performance.csv`, `/api/reports/performance.xlsx`, `/api/reports/performance.pdf` — permission-gated management exports with access logging;
- `/api/portal/performance-report.pdf` — contractor-scoped personal PDF export with access logging.

Navigation and dashboards are permission-filtered. Dispatchers do not automatically receive financial, screening or medical qualification information.

## 8. Security, privacy and activation controls

Controls include:

- organization and contractor RLS;
- separate management-only restricted screening records;
- least-privilege `performance.analytics.read` financial-correlation access control, with export additionally requiring `reports.export_scoped`;
- purpose-specific access logging;
- immutable score snapshots and policy versions;
- audit events for calculation, adjudication, configuration, exports and dispute decisions;
- feature flags/activation gates;
- synthetic-only development data;
- no automatic financial punishment or adverse action;
- no real imports or production operational activation without independent counsel, privacy review, management approval and explicit authorization;
- no public storage of MVR, PSP, CDL, real GPS, personal identifiers or real performance data.

## 9. Integration boundaries

Every adapter must document provider, actual available fields, authorization/permissible use, source-of-truth ownership, retries/idempotency, freshness, reconciliation differences, CSV fallback and synthetic fixtures. No API is claimed live until verified. Datatruck remains the TMS source for freight/commitments when authorized; existing ledger/settlement/financing tables remain authoritative for financial data.

## 10. Implementation layers

1. Architecture/traceability plus schema and deterministic engine foundation.
2. Synthetic fleet ingestion/calculation pipeline and regression examples.
3. Premium management/contractor scorecard UI using mandatory colors and design-system reference.
4. Coaching, disputes, alerts, reports, profitability correlation and final validation.

Each layer remains feature-gated and synthetic-only until separate approvals.
