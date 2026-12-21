# Phase 17 Commercial Launch and Fleet-Expansion Specification

Status: ATLAS specification/docs draft
Date: 2026-12-16
Purpose: define expansion wave mechanics beyond the Phase-16 pilot, per-wave entry gates, capacity constraints, pre-expansion telemetry review, halt conditions, and the customer-success operational model.
Boundary: **nothing in this specification authorizes launch, expansion, production operation, or enrollment of any real contractor.** This is a planning document. Phase 17 cannot begin until Phase-16 pilot exit criteria are met and every gate in `docs/phase19-extreme-qa-plan.md` section 7 is independently verified. Even then, each wave requires its own written management authorization; this document never substitutes for one.

## 1. Relationship to Phase 16

Phase 16 (`docs/phase16-pilot-operations-plan.md`) covers the controlled pilot: waves of 1 → 3 → 5 total contractors with strict halt authority. Phase 17 begins only after:

1. pilot wave 3 completes its 8-week duration with all wave-exit criteria met;
2. the formal pilot retrospective is written and accepted;
3. all rollback triggers that fired during pilot (if any) are dispositioned with root-cause corrective action, not merely resumed;
4. counsel, accounting, security, and management each issue written launch-phase authorization — four separate documents, not one composite.

Phase 17 is not "the pilot continued with more people." It is a distinct operating regime with commercial-intent contractor relationships, which means representations made to contractors become commercially and legally consequential in ways pilot agreements may not have been. **[COUNSEL review required: pilot-vs-launch contractor agreement differences, representation accuracy, marketing/disclosure consistency — feed into the RR-026 matrix workflow]**

## 2. Expansion wave mechanics

### 2.1 Wave ladder

| Wave | Total active contractors | Minimum duration before next wave | Primary validation purpose |
|---|---|---|---|
| L-1 | 5 → 8 | 6 weeks | prove pilot-era controls hold at first commercial increment; validate onboarding throughput with parallel onboarding |
| L-2 | 8 → 15 | 8 weeks | validate settlement-operations throughput at doubled volume; first multi-dispatcher operational complexity |
| L-3 | 15 → 25 | 8 weeks | validate reserve/escrow accounting at meaningful aggregate balances; dispute-volume staffing model |
| L-4 | 25 → 40 | 12 weeks | validate the full operational model at initial target fleet scale; infrastructure sizing evidence |
| L-5+ | beyond 40 | per written authorization | requires retrospective on L-4 plus infrastructure/financial-control scaling review — out of scope for this specification |

Wave population means total active contractors, consistent with Phase-16 semantics. The increments (5 → 15 → 40 from the assignment) are embodied as the L-2 and L-4 endpoints. No wave may be skipped, compressed, or merged. A wave that ends with unresolved halt conditions does not promote regardless of elapsed time.

### 2.2 Wave-entry authorization package

Each wave requires a written package containing:

1. wave identifier, maximum population, start date, approved transaction-type scope, and named role owners;
2. telemetry review evidence from the preceding wave (section 4) with explicit pass disposition per metric;
3. capacity attestation (section 3) signed by the operations manager and settlement-operations owner;
4. corrective-action register snapshot showing zero overdue critical/high corrective actions;
5. updated legal posture confirmation — counsel re-confirms no RR-026 disposition has changed and no new state-law exposure has been created by the wave's contractor residencies or operating states **[COUNSEL — state-variance expansion is a per-wave legal event, not a one-time event]**;
6. management authorization signature with explicit halt authority delegation.

Without all six, the wave does not open. Onboarding activity outside an open wave is a control failure reportable as an incident.

## 3. Capacity constraints

Expansion is constrained by the scarcest resource, not by demand. Attested capacities below are design targets for the initial deployment scale; each wave-entry package must replace targets with measured actuals.

### 3.1 Unit availability

- Equipment (trucks/trailers) available, inspected, valued, and documented must exceed wave population need by at least one unit of spare capacity at L-1/L-2 scale; an equipment shortfall halts onboarding, never settlement operations for existing contractors.
- Equipment financing/ownership documentation must be complete per unit before the unit enters the assignable pool — no assignment ahead of documentation, ever. This is the machine-enforced doctrine already present in equipment due-diligence gates.

### 3.2 Settlement-operations throughput

- Measured throughput anchor: one settlement preparer at the initial deployment scale processes weekly preparation for approximately 10–15 contractors with full evidence-package quality, one reviewer reviews at comparable throughput, posting requires the third distinct person. Below measured validation, these are planning assumptions only — L-1 must measure actual cycle time per contractor and re-baseline.
- Wave population must never exceed measured throughput × 0.8 (20% headroom for disputes, corrections, and absences). If measured throughput at L-1 is lower than the planning assumption, all subsequent wave sizes scale down or staffing scales up before wave entry.
- Separation-of-duties is a hard capacity constraint: prepare/approve/post must remain three distinct people per settlement. At L-1 scale this means minimum staffing of three settlement-operations-capable people; at L-3+, dedicated staffing is required. One person holding multiple operational roles is never permitted for settlement duties (per `docs/phase16-pilot-operations-plan.md` section 7.3).

### 3.3 Support and dispute capacity

- Dispute-handling capacity: measured dispute rate per contractor-week at pilot exit calibrates staffing; the L-2 package must show dispute median resolution time within the runbook SLA at pilot volume before scaling.
- Contractor-support response capacity: design target first-response within one business day; measured actuals reviewed per wave.

### 3.4 Infrastructure capacity

- Database/backup/monitoring headroom per `docs/phase13-production-infrastructure-spec.md` observability minimums; performance evidence beyond smoke scale (the 15/50/100/250/500/1000-truck matrix flagged in the RC plan PERF-001 disposition) must cover the wave's scale before entry. L-2 entry requires the 15-truck matrix point measured; L-4 entry requires the 50-truck point.

## 4. Pre-expansion telemetry review

Before each wave transition, the following telemetry must be reviewed with explicit pass/fail disposition recorded per line. No aggregate "looks fine" verdicts.

| Telemetry | Pass requirement |
|---|---|
| Settlement reconciliation | 100% of cycles reconciled or corrected-and-reconciled before the next cycle, for the entire preceding wave duration |
| Unreconciled financial variance | zero at review time |
| Correction/reversal rate | trending flat or declining; any increasing trend requires root-cause memo even if absolute numbers are small |
| Dispute rate and resolution time | within runbook SLA; any upward trend in dispute rate per contractor-week requires causation analysis before expansion |
| Critical defects | zero unresolved; zero overdue corrective actions of any severity |
| Audit-chain verification | every scheduled verification green; external anchor continuity unbroken (per `docs/phase19-extreme-qa-plan.md` 5.1) |
| Backup/restore drills | one successful measured restore drill within the preceding wave duration, meeting RTO/RPO targets |
| Security events | zero unresolved; access-review findings dispositioned |
| Integration reconciliation | zero unexplained diffs; fuel-linkage and control-total diffs all dispositioned within one cycle |
| Contractor feedback | structured feedback collected from a majority of active contractors; adverse themes have written dispositions |
| Compliance deadlines | zero missed regulatory/document deadlines in preceding wave |
| Staffing capacity measurement | measured throughput actuals replace planning assumptions and support the next wave size |

## 5. Halt conditions

Any single condition below halts expansion immediately (no new onboarding) and may halt operations per severity. Halt authority is delegated in writing per wave but always includes the security operations owner, settlement-operations owner, and executive sponsor independently — any one of them can halt; restart requires joint written resumption.

1. Any confirmed or suspected cross-tenant data exposure, or real-data/synthetic boundary violation.
2. Any financial-control failure: unreconciled variance unresolved after one full cycle, posting duplication, reserve/escrow imbalance, or forfeiture-line canon violation in production behavior.
3. Any audit-chain verification failure or external-anchor discontinuity.
4. Any legal posture change: counsel withdrawal of a disposition, regulatory inquiry, litigation threat from a contractor, or state-law expansion not yet reviewed.
5. Security incident above severity threshold per the incident-response runbook, until post-incident review completes.
6. Dispute-resolution SLA breach affecting more than 20% of active disputes.
7. Staffing collapse: loss of separation-of-duties capability (fewer than three settlement-capable staff) — automatic settlement-operations halt, not merely expansion halt, because the control cannot operate as designed.
8. Backup/restore verification failure or RTO/RPO breach in a measured drill.
9. Any discovery that telemetry reviewed for a prior wave entry was inaccurate — this is a governance integrity failure requiring retrospective review of the wave decision itself.

Halt means: no new contractor onboarding, no new wave activity, continued service of existing contractors unless the halt condition itself requires operational suspension, immediate evidence preservation, and written incident/halt record. Resumption requires written root-cause analysis, corrective action, and joint restart authorization.

## 6. Customer-success operational model

The customer-success function for a lease-purchase contractor population carries inherent conflict-of-interest risk: the carrier is simultaneously the contractor's financier, settlement counterparty, equipment lessor, and support provider. The operational model must therefore be designed as fair-dealing infrastructure, not retention marketing. **[COUNSEL — this framing interacts with RR-026 CDM-005 dispute-fairness and the equity-capture analysis; contractor-success representations must not contradict the adversarial-capable legal structure]**

### 6.1 Function definition

1. **Onboarding success:** every contractor receives a structured first-30-days contact cadence verifying they understand settlement statements, deduction bases, reserve mechanics, and dispute rights. Comprehension checks are documented; a contractor who does not understand their settlement is a defect in the disclosure process, not merely a contractor problem.
2. **Ongoing support:** single documented intake channel; first-response within one business day; issue categorization feeds the weekly operations review.
3. **Success measurement:** contractor success is measured by accurate settlements, on-time payments, dispute resolution quality, and contract-term completion rates — never by metrics that reward contractor ignorance, dispute suppression, or accelerated forfeiture. Incentive structures must be reviewed against the management-incentive-safeguards control type already in the governance schema (`0050`).
4. **Adverse-outcome transparency:** ownership-outcome tracking, repeated-failed-lease monitoring, and equipment-repossession tracking (all control types present in `0050`) must be reported to the weekly operations review with the same standing status as financial metrics. A program whose measured outcomes show systematic contractor failure is a legal and ethical exposure regardless of settlement accuracy **[COUNSEL — FMCSA equity-capture interaction: outcome statistics are themselves evidence in any regulatory review]**.
5. **Offboarding honesty:** termination, completion, and title-transfer processes follow the offboarding runbook; no friction-by-design against legitimate contract completion or exit.

### 6.2 Staffing

- L-1/L-2: customer-success duties may combine with contractor-operations roles but never with settlement approval authority for the same contractor's settlements.
- L-3+: dedicated customer-success staffing; dispute-management confidentiality separation maintained (dispatchers cannot access confidential dispute detail per the dispute runbook).

## 7. Evidence requirements per wave

Each wave produces a closing evidence package: population roster with activation/termination lineage, complete settlement-cycle evidence index, telemetry review dispositions, halt/resume events with root-cause records, dispute register extract, corrective-action register, capacity measurements, contractor feedback synthesis, and the wave-exit verdict document. Evidence preservation follows `docs/phase16-pilot-operations-plan.md` section-9-equivalent requirements extended to the longer commercial retention windows in `docs/contractor-data-privacy-spec.md`.

## 8. Non-authorization restatement

This specification describes how expansion would be governed if launch ever occurs. Nothing in it authorizes commercial launch, wave expansion, contractor enrollment, marketing representations, or any production operation. The wave ladder, capacity numbers, and telemetry thresholds are planning artifacts requiring replacement by measured actuals and counsel/management disposition. Every wave requires its own separate written authorization; this document is never itself an authorization, and silence or absence of objection is never consent.
