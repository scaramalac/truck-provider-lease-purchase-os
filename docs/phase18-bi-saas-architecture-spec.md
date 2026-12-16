# Phase 18 Business Intelligence and SaaS Commercialization Architecture Specification

Status: ATLAS specification/docs draft
Date: 2026-12-16
Purpose: define the KPI catalog with exact definitions, the reporting data model, multi-tenant SaaS isolation requirements if the platform is ever offered to other carriers, licensing/packaging boundaries, and the operational gates that must be true before any commercialization step.
Boundary: **nothing in this specification authorizes commercialization, SaaS offering, licensing, multi-tenant onboarding, or any use of the platform beyond the single-carrier synthetic/pre-production posture.** This is a planning document. Even complete implementation of everything described here produces no commercialization authority — that requires the gates in section 6 plus separate written management and counsel disposition.

## 1. Strategic framing and honesty constraints

Phase 18 contemplates two distinct capabilities that must not be conflated:

1. **Business intelligence (BI):** internal measurement of the single carrier's operations — needed for Phase-16/17 operational reviews regardless of any commercialization.
2. **SaaS commercialization:** offering the platform to other carriers as a multi-tenant product — a fundamentally different legal, security, and business regime.

The honest ordering constraint: BI is a prerequisite for operating the carrier's own business responsibly (the KPI schema already exists in migration `0050`); SaaS commercialization is optional, speculative, and gated behind operational proof that can only come from real operation. **No commercialization analysis may use projected SaaS revenue to justify weakening any operational, legal, or security control in the core platform.** A platform that cannot run one carrier compliantly cannot be sold to many.

## 2. KPI catalog with exact definitions

The implemented schema (`kpi_metric_definitions`, `kpi_snapshots`, `kpi_alert_events` in migration `0050`) already carries: per-organization metric keys, methodology text, numerator/denominator snapshots, cohort keys, data-quality status (`insufficient_data`/`partial_synthetic`/`complete_synthetic`/`actual_verified`), and alert thresholds. This catalog defines the canonical metrics. Each definition is exact: numerator, denominator, grain, cadence, data-quality requirements, and known gaming modes — because a KPI that can be gamed will be, especially once incentives attach.

### 2.1 Fleet utilization

| Element | Definition |
|---|---|
| Numerator | count of distinct units (trucks) with at least one completed freight transaction in the period, where the unit is assigned to an active contractor |
| Denominator | count of units in the assignable fleet — units owned/leased by the program, documentation-complete, not in maintenance-out-of-service status |
| Grain/cadence | weekly, per equipment class cohort |
| Exclusions | units awaiting title/registration, units in dispute-hold, units in post-termination inspection |
| Gaming mode | keeping marginal units technically "assignable" to inflate the denominator quality or dropping them to inflate utilization; mitigated by requiring the assignable-pool definition to match the equipment due-diligence gate exactly — no manual pool adjustments |
| Data-quality floor | `actual_verified` requires assignment and freight lineage to machine-generated events, not manual attestation |

### 2.2 Settlement cycle time

| Element | Definition |
|---|---|
| Measure | distribution (median, p90) of hours from settlement period end to posting completion, per weekly cycle |
| Components tracked separately | freight-import completion lag; draft preparation lag; approval lag; posting lag — because the aggregate hides where separation-of-duties friction lives |
| Exclusions | cycles halted by documented halt conditions (excluded but counted and reported separately — excluding them silently would hide operational stress) |
| Gaming mode | rushing approval to improve cycle time; mitigated by pairing this metric with the correction/reversal rate — cycle-time improvement that increases corrections is regression, not improvement |
| Data-quality floor | timestamps from system audit events only |

### 2.3 Escrow/reserve health

| Element | Definition |
|---|---|
| Measure | per-account and aggregate: balance vs required-funded level per the contractor's terms; days-since-last-contribution for accounts behind schedule; refund-deadline compliance rate on terminated accounts |
| Critical submetric | **any negative reserve balance is a severity-1 alert regardless of magnitude** — contractor-owned funds cannot go negative without control failure |
| Canon caution | the security-escrow machine/canon divergence (assurance register item) must be resolved before this metric's interpretation is stable |
| Gaming mode | delaying refund processing so balances appear healthy; mitigated by measuring refund-deadline compliance as a separate non-waivable submetric |

### 2.4 Purchase-credit conversion

| Element | Definition |
|---|---|
| Numerator | contractors who complete purchase obligations and receive title |
| Denominator | contractors entering purchase-track agreements, cohort by agreement start quarter |
| Supplementary required reporting | forfeiture events count and aggregate dollar amount; deferred-application amounts; continuation-election usage. **This metric is legal-evidence-sensitive**: a low conversion rate is itself evidence in the FMCSA equity-capture analysis (RR-026 CDM-001) — the metric exists primarily as a fairness control, not a business target |
| Gaming mode | steering contractors away from purchase track to improve optics; mitigated by reporting program-selection distribution alongside conversion |
| Honesty requirement | never report conversion without cohort size; a 100% conversion rate on a cohort of two is noise |

### 2.5 Contractor retention

| Element | Definition |
|---|---|
| Numerator | contractors active at period end |
| Denominator | contractors active at period start plus new activations in period |
| Required segmentation | voluntary completion (contract fulfilled) vs voluntary early exit vs involuntary termination — a single retention number that mixes completion with failure is meaningless and potentially deceptive |
| Interaction | repeated-failed-lease monitoring (governance control type in `0050`) — a contractor re-entering after failure is a risk indicator requiring separate reporting |
| Gaming mode | delaying involuntary terminations across period boundaries; mitigated by measuring termination-decision-to-execution lag |

### 2.6 Per-unit margin

| Element | Definition |
|---|---|
| Numerator | per-unit contribution: program revenue attributable to the unit minus direct costs (equipment cost recovery, maintenance reserves applied, insurance allocations) |
| Denominator/grain | per unit per month; fleet aggregate as distribution, not just mean |
| Honesty constraint | margin calculation methodology must be fixed in `kpi_metric_definitions.methodology` before first computation and version-controlled thereafter; methodology changes require re-computation of historical snapshots or explicit series break — silent methodology drift is a governance failure |
| Gaming mode | cost-shifting between units or periods; mitigated by requiring the allocation rules to be the same rules used in settlement computation |
| Counsel interaction | margin composition interacts with the conditional-sale/recharacterization analysis — what the program economically earns per unit is evidence in recharacterization scrutiny **[COUNSEL]** |

### 2.7 Catalog governance

1. Every metric must exist as a `kpi_metric_definitions` row before use; methodology text is immutable-in-effect (changes create a new metric version, never rewrite history).
2. `data_quality_status` must never be represented as better than it is: `partial_synthetic` metrics may not appear in any external representation, investor material, or contractor-facing material.
3. Alert thresholds are governance controls: changing a threshold requires written disposition in the weekly operations review minutes.

## 3. Reporting data model

### 3.1 Architectural doctrine: projections, not transactional facts

The transactional schema is optimized for correctness, RLS isolation, and audit lineage — not for reporting. The reporting model must therefore be **read-optimized projections** derived from transactional facts, with these non-negotiable properties:

1. **Facts remain the sole authority.** A projection is a derived, regenerable view. Any discrepancy between projection and transactional fact is a projection defect — the projection is rebuilt, never the facts adjusted.
2. **Projections are append-versioned.** Each snapshot carries `period_start`/`period_end`/`cohort_key` uniqueness (already in `kpi_snapshots`); corrections create new snapshot versions with lineage, never overwrite — consistent with the reversal-not-delete doctrine for facts themselves.
3. **Rebuildability proof.** Every projection must be regenerable from transactional facts at any time; the regeneration path is tested in the validation battery. A projection that cannot be rebuilt is untrusted state.
4. **Tenant scoping inherits RLS posture.** Projection tables carry `organization_id` and composite foreign keys exactly as transactional tables do; no cross-tenant aggregate table may exist in the single-carrier phase. (Multi-tenant aggregation is a SaaS concern — section 4 — and is prohibited in the single-carrier regime.)
5. **Read performance isolation.** Reporting queries must never run against the transactional hot path in a way that degrades settlement operations; at small scale this is a query-governance rule, at scale it becomes a physical replica or export — a phase-13 infrastructure decision, not an application shortcut.
6. **PII minimization in projections.** KPI snapshots are numeric aggregates; any projection carrying row-level personal data must justify it against `docs/contractor-data-privacy-spec.md` minimization doctrine. Contractor-facing analytics reuse the contractor's own portal data — no separate analytics pipeline for individuals.

### 3.2 Projection inventory at initial scale

| Projection | Source facts | Consumers |
|---|---|---|
| weekly settlement cycle metrics | settlement statements, posting batches, audit events | weekly operations review |
| reserve/escrow health | escrow/reserve transactions, account terms | settlement ops, finance |
| fleet utilization | equipment assignments, freight transactions, maintenance status | operations |
| purchase-credit conversion cohorts | purchase schedules, payments, title events, forfeiture lines | management, counsel-sensitive reporting |
| contractor lifecycle funnel | contractor status/lifecycle events | customer success |
| dispute analytics | dispute records, resolution timestamps | weekly review, fairness monitoring |

## 4. Multi-tenant SaaS isolation requirements (conditional — only if ever offered to other carriers)

The platform is already multi-tenant in schema (`organization_id` scoping, forced RLS per `0230`), but single-carrier in operation. Offering it to other carriers activates an entirely different threat and compliance model. Requirements before any second organization is treated as a customer rather than an internal test entity:

### 4.1 Isolation hard requirements

1. **Cross-tenant adversarial certification**: the tenant-isolation adversarial suite (`docs/phase19-extreme-qa-plan.md` section 2.2) executed clean on the exact deployment — including IDOR substitution, RLS bypass probing, aggregate-leak testing, and webhook org-id tampering — by a party independent of the implementers.
2. **Per-tenant encryption-context separation or documented compensating control**: at minimum, tenant-scoped access paths provably cannot be escalated through shared infrastructure roles; the serving/operations/migration credential trust lanes (`docs/phase13-production-infrastructure-spec.md`) must be re-certified for the multi-tenant threat model.
3. **No shared mutable reference data** without explicit tenant-scoping review: business configuration, legal templates, and integration configuration must be per-tenant versioned; a template defect must never propagate silently across tenants.
4. **Audit-chain posture per tenant**: chain verification must be executable per-organization; one tenant's chain verification must not require access to another tenant's rows. External anchoring becomes per-tenant.
5. **Backup/restore tenant granularity or documented restoration protocol**: restoring one tenant must not expose others' data to the restoring operator; RPO/RTO commitments become contractual to customers, not internal targets.
6. **Data-residency and deletion obligations per customer contract**: tenant offboarding requires provable deletion/export consistent with `docs/contractor-data-privacy-spec.md` extended to the customer-carrier relationship **[COUNSEL — customer contract data terms]**.

### 4.2 Operational isolation requirements

1. Per-tenant feature/launch gating: one carrier's legal approvals are not another's; execution blockers, counsel dispositions, and state-law variance are per-tenant state. The RR-026 matrix is single-carrier-specific — each customer carrier requires its own counsel review process **[COUNSEL — the platform cannot practice law for customers; unauthorized-practice-of-law exposure in selling "compliance" must be analyzed]**.
2. Support-access governance: platform-operator access into a customer tenant requires per-tenant authorization, logging, and customer-visible access records.
3. Blast-radius limits: deployment topology must prevent one tenant's load or defect from degrading others — resource isolation requirements scale with tenant count.

## 5. Licensing and packaging boundaries

If commercialization ever proceeds, packaging must respect these boundaries:

1. **The legal document package is not a licensable asset without counsel disposition.** The 49-document catalog was drafted for one carrier's program with carrier-specific counsel review pending. Selling or bundling templates to other carriers raises unauthorized-practice-of-law, liability, and accuracy-representation exposures **[COUNSEL — primary licensing legal question]**.
2. **Software and operational doctrine are separable.** The platform software, validation machinery, runbooks, and governance schemas are the potentially licensable assets; the carrier-specific legal content, financial parameters, and counsel dispositions are not.
3. **No compliance-outcome representations.** Packaging may never represent that the platform makes a customer compliant; it provides controls and evidence machinery. Marketing representations are legal exposures **[COUNSEL — UDAP/deceptive-practices analysis required for any commercialization material]**.
4. **Synthetic-data inheritance prohibition.** Customer tenants start empty; no seed/synthetic/demo data migrates into a customer tenant — the clean-start doctrine of `docs/phase16-pilot-operations-plan.md` applies per-tenant.
5. **Source-of-truth for packaging decisions:** any licensing packaging matrix is a procurement/commercial record — vendor-identity and commercial terms live there, not in code, consistent with the procurement-time-only doctrine.

## 6. Operational gates before any commercialization step

All must be independently verified with evidence; ordering is strict.

| # | Gate | Evidence basis |
|---|---|---|
| G-1 | Single-carrier operations sustained through Phase-17 wave L-2 minimum with clean telemetry reviews | `docs/phase17-launch-spec.md` telemetry table, wave evidence packages |
| G-2 | KPI catalog populated with `actual_verified` data quality for at least two full quarterly cycles | kpi snapshot lineage |
| G-3 | All `docs/phase19-extreme-qa-plan.md` section-7 entry criteria met for the single carrier | entry-criteria verification record |
| G-4 | Tenant-isolation adversarial certification (4.1.1) executed clean | independent security evidence |
| G-5 | Counsel dispositions on UPL exposure, licensing liability, marketing representations, and per-customer counsel-process design | written counsel opinions |
| G-6 | Financial model honesty review: SaaS projections must not be used to justify control weakening; pricing must not create incentive misalignment with customer contractor fairness | management certification with methodology |
| G-7 | Infrastructure multi-tenant capacity review per `docs/phase13-production-infrastructure-spec.md` extended | infrastructure evidence |
| G-8 | Written management commercialization authorization naming scope, first-customer constraints, and halt authority | governance record |

No step of commercialization — including customer pilot discussions involving any platform access — may occur before G-1 through G-5. G-6 through G-8 precede any contractual commitment.

## 7. Non-authorization restatement

This specification plans measurement architecture and conditional commercialization requirements. It authorizes no KPI publication, no external representation of metrics, no multi-tenant onboarding, no licensing, and no commercialization activity. The KPI catalog improves internal measurement discipline; it does not certify that any measured operation is legal, fair, or production-ready. SaaS commercialization may never be treated as inevitable or pre-approved by the existence of this document.
