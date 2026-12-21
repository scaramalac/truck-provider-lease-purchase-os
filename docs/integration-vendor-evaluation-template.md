# Integration Vendor Evaluation Matrix Template

Status: ATLAS specification/docs draft
Date: 2026-12-16
Purpose: define the evaluation criteria matrix for selecting real integration vendors per integration type (TMS, fuel card, ELD, GPS, e-signature, accounting, insurance), the certification/evidence requirements before sandbox access, and the adapter conformance tests any vendor integration must pass.
Doctrine: **procurement-time-only.** Vendor identities live in this template's completed instances and procurement records — never in application code, schema, migrations, adapters, tests, operational evidence, or settlement artifacts. Code uses neutral capability keys (`tms_provider`, `fuel_card`, `electronic_signature`, `eld_provider`, `gps_provider`, `accounting_system`) per the provider-neutrality doctrine proven in migrations 0236 and the TMS framework. This document is the sanctioned place for vendor names.
Boundary: this template authorizes no vendor selection, no sandbox access, no production integration, and no live data exchange. It is procurement-planning infrastructure only.

## 1. How to use this template

1. Copy the per-type matrix in section 4 for the integration being procured.
2. Complete one column per candidate vendor. Vendor names go here and only here.
3. Every cell requires evidence or a written gap — no uncorroborated sales-material claims; mark vendor-asserted items `(vendor-asserted)` until independently verified.
4. The completed matrix is a procurement record retained per `docs/contractor-data-privacy-spec.md` retention doctrine and referenced in the weekly operations review when integrations are active.
5. Selection requires written management signoff plus security review of sections 3 and 5 results. Legal review is required where the contract terms touch data ownership, liability allocation, or contractor-facing obligations **[COUNSEL — feed into RR-026 workflow as needed]**.

## 2. Universal evaluation criteria (all integration types)

Score each row: `meets` / `partial` / `fails` / `unverifiable`, with evidence reference.

### 2.1 Data-grain fidelity requirements

| Criterion | Requirement basis |
|---|---|
| Record granularity matches platform grain | the platform reconciles at per-record grain with `externalRecordId` + `revisionIdentifier` identity (see `IntegrationRecordEnvelope` in `lib/integrations/contracts.ts`); vendor must expose stable per-record identifiers, not batch-only aggregates |
| Revision/version semantics | updates must be distinguishable from inserts — revision-distinguished identity keys are required for duplicate detection (proven requirement in the TMS settlement-import edge-case suite) |
| Cursor/pagination integrity | pull operations must support cursor windows that can be reconciled exactly — no loss, no duplication across page boundaries; invalid cursors must reject rather than silently restart |
| Timestamp semantics | `occurredAt` must be event-time, not ingestion-time, with documented timezone/clock-skew behavior |
| Control-totals computability | vendor data must admit exact count+hash control totals per pull window (`IntegrationControlTotals`); a vendor whose API cannot reproduce a stable window cannot support financial reconciliation |
| Mutation/void semantics | if source records can be corrected or voided, the vendor must expose correction/void events explicitly — silent mutation of previously pulled records is disqualifying for financial-grade integration |
| Amount representation | integer minor units or exact decimal with documented rounding; float money is disqualifying |

### 2.2 Reconciliation semantics requirements

| Criterion | Requirement basis |
|---|---|
| Read-only reconciliation compatibility | platform reconciliation never auto-applies diffs; vendor API must not require write-back acknowledgment to remain consistent |
| Diff surfacing | count/hash/projection mismatches must be investigable to per-record resolution through the vendor's API |
| Idempotency support | push operations must support idempotency keys or provide equivalent duplicate-suppression with deterministic references (`idempotencyRequired: true` in platform contracts) |
| Retry-safety | vendor must document which failures are retryable vs permanent — mapping to the platform `IntegrationFailure` taxonomy |
| Webhook/event authenticity | inbound events must support signature/HMAC verification or equivalent authenticity control (`webhookAuthentication: provider_specific_required`); shared-secret-in-URL or unauthenticated webhooks are disqualifying |
| Replay tolerance | duplicate webhook deliveries must be safely ignorable — exactly-once delivery guarantees are not trusted |

### 2.3 Contract terms that matter

| Term | Required position | Rationale |
|---|---|---|
| Data ownership | platform/customer owns its data unambiguously; vendor claims no license beyond service provision | settlement and audit evidence must survive vendor relationship |
| Data portability on termination | full export in documented machine-readable format within a defined window (target 30 days), including historical records, at no ransom pricing | exit without data loss is a continuity requirement, not a convenience |
| Uptime/SLA | documented SLA with credits; integration degradation must not block settlement operations (platform-side queuing exists, but vendor chronic degradation is an operational risk) | weekly settlement cycle has hard cadence |
| Breach notification | vendor contractually obligated to notify security incidents affecting platform data within defined time (target ≤72h) — interacts with `docs/contractor-data-privacy-spec.md` section 6 | platform breach obligations depend on vendor timeliness |
| Subprocessor transparency | vendor must disclose material subprocessors; data-residency commitments documented | multi-state/PII compliance |
| Liability and indemnity | allocation reviewed by counsel — particularly for financial-data corruption caused by vendor defects **[COUNSEL]** | reconciliation can detect but not prevent vendor-side corruption |
| Termination for convenience | platform can exit without cause on reasonable notice; no auto-renewal lock-in beyond one year | vendor-neutral architecture loses its value if contracts re-create lock-in |
| API stability/versioning | documented deprecation policy with minimum notice (target 12 months) | adapter maintenance cost control |
| Audit/evidence access | vendor provides access logs or evidence of access to platform data on request | breach investigation capability |
| Pricing-structure independence | no per-transaction pricing that creates incentive misalignment with reconciliation or correction volume | correction-heavy months must not be punitive |

### 2.4 Certification and evidence requirements before sandbox access

Gate order is strict: no sandbox credentials are issued until all items in this section are complete for the candidate.

1. Security documentation: vendor's most recent independent security assurance report (SOC 2 Type II or equivalent), penetration-test attestation, or documented compensating evidence for small vendors. Age limit: 12 months.
2. Data-flow diagram completed: what data leaves the platform, what enters, where it is stored by the vendor, retention by vendor.
3. Privacy review: vendor data handling mapped against `docs/contractor-data-privacy-spec.md` — particularly whether contractor PII enters the vendor's systems at all **[COUNSEL where PII flows]**.
4. Contract terms in section 2.3 at least provisionally acceptable — no sandbox investment for vendors whose terms are disqualifying.
5. Synthetic-only sandbox rule: sandbox access uses exclusively synthetic data; any real-data transmission before production authorization is a reportable control failure. Vendor sandbox environments must be verified non-production on the vendor side as well.
6. Webhook-secret exchange through the secrets-management trust lanes (`docs/phase13-production-infrastructure-spec.md`) — never through email, chat, or tickets.

## 3. Generic-provider adapter conformance tests

Before any vendor integration may activate beyond sandbox, its adapter must pass the platform's synthetic contract suite against the vendor-neutral adapter interface. The existing suite (`tests/unit/integration-provider-contracts.test.ts`, `tests/unit/integration-contract-runner.test.ts`, `scripts/validate-integration-contracts.ts`) is the reference; a vendor adapter must demonstrate equivalent behavior through a vendor-specific implementation of the generic contract:

| Conformance test | Pass requirement |
|---|---|
| Health-check honesty | adapter reports real degraded states; never reports ready when credentials or connectivity fail |
| Pull completeness | cursor-paginated pull reproduces all fixture records exactly once — verified by control totals and per-record hash |
| Reconciliation exactness | matched fixture produces zero diffs; perturbed fixtures produce exact expected diffs — the anti-vacuity positive-control doctrine (proven in the fuel-linkage positive control: exactly one expected diff, not merely `matched === false`) |
| Idempotent replay | replayed operations return deterministic references without re-execution effects |
| Election/consent linkage (where applicable) | deduction-bearing integrations must reconcile signed affirmative election linkage at exact contractor/service grain with amount equality — unconditional, no opt-out |
| Failure taxonomy correctness | injected retryable/permanent failures classify correctly; retryable failures are not cached as permanent |
| Malformed-input handling | malformed rows surface explicit errors; never silently dropped |
| Write-back gating | production write-back remains disabled until separately authorized; adapter must fail closed for non-authorized activation — `productionActivated: false` / `productionWritebackEnabled: false` posture is machine-enforced, not configurational convention |
| Environment honesty | adapter derives environment from server configuration; caller-declared environment is accepted only in synthetic mocks |
| No vendor identity leakage | adapter code, error messages surfaced to users, schema, and evidence artifacts carry no vendor-identifying strings — vendor identity maps to the neutral slot at configuration/procurement time only |

## 4. Per-integration-type evaluation matrices

### 4.1 TMS (transportation management system) — `tms_provider` slot

Entity types: `dispatch_order`, `load_tender`, `settlement_export` (per framework).

| Type-specific criterion | Requirement |
|---|---|
| Settlement-export grain | per-freight-transaction grain with linehaul/accessorial separation — platform percentage-split logic depends on the separation |
| Revision semantics for corrected loads | correction events must be explicit; in-file first-wins semantics already proven necessary |
| Delivery-document linkage | freight rows must carry delivery-document references/dates — settlement `payment_due_date` derivation depends on them |
| Dispatch-order reality | dispatch data is operational, not financial fact — never authoritative for settlement amounts without reconciliation |

### 4.2 Fuel card — `fuel_card` slot

Entity types: `fuel_card_account`, `fuel_transaction`, `fuel_card_status`, `settlement_deduction_linkage`.

| Type-specific criterion | Requirement |
|---|---|
| Per-transaction grain with cardholder identity | deduction linkage requires exact contractor-grain attribution |
| Signed affirmative election linkage support | deduction-bearing reconciliation requires linkage evidence at exact grain/amount — vendor data must support constructing this projection |
| Real-time vs batch semantics documented | settlement cycle depends on known data-latency characteristics |
| Dispute/chargeback semantics | fuel transactions can be disputed; vendor must expose dispute lifecycle events |
| Card-control capabilities | fleet card controls (product restrictions, limits) affect the ancillary-service value proposition |

### 4.3 ELD — `eld_provider` slot

Entity types: `eld_status`, `mileage`.

| Type-specific criterion | Requirement |
|---|---|
| FMCSA-registered device status | vendor device must appear on the FMCSA registered-ELD list — regulatory requirement, independently verified against the official registry |
| Mileage grain | per-trip or per-day mileage must reconcile to IFTA-relevant jurisdiction granularity if used for IFTA support |
| Duty-status integrity | ELD data is regulated safety data — tamper-evidence and edit-audit-trail exposure required |
| Data-access rights | carrier access to complete ELD records for the mandatory retention period (6 months minimum federally — verify current) **[COUNSEL/compliance verification]** |

### 4.4 GPS — `gps_provider` slot

Entity types: `location_event`.

| Type-specific criterion | Requirement |
|---|---|
| Location-data minimization compatibility | raw location retention is 90-day rolling per privacy spec — vendor retention must permit or support this; vendor-side indefinite retention is a privacy exposure **[COUNSEL — contractor location-tracking disclosure interaction]** |
| Update frequency vs cost grain | telemetry volume pricing must not create incentive to under-collect safety-relevant data |
| Geofence/event semantics | documented accuracy characteristics — location data feeding operational decisions must have known error bounds |

### 4.5 E-signature — `electronic_signature` slot

Entity types: `contract_envelope`, `signature_evidence`. Additional grounding: `docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md` procurement research register (the existing sanctioned vendor-identity location for this type).

| Type-specific criterion | Requirement |
|---|---|
| ESIGN/UETA legal-compliance evidence | vendor's audit-trail construction must support legal enforceability — certificate of completion content, tamper-evident sealing **[COUNSEL — enforceability is a legal judgment; vendor claims are input, not conclusion]** |
| Webhook HMAC authenticity | per-provider webhook secret with rotation capability (platform env-var pattern `ESIGN_PROVIDER_{A..F}_WEBHOOK_MASTER_SECRET` is already slot-neutral) |
| Envelope-state machine completeness | terminal states (declined/cancelled/voided) must be irreversible and distinctly observable — replay safety proven in platform UAT |
| Evidence export completeness | complete execution evidence exportable independent of vendor relationship continuation — termination portability is existential for legal evidence |
| Signer identity metadata | IP/device/timestamp metadata granularity documented — feeds the consent-evidence chain |
| Embedded vs link-based signing | contractor-experience requirements vs evidence-quality tradeoffs documented |

### 4.6 Accounting system — `accounting_system` slot

Entity types: `journal_entry`, `account_mapping`, `reconciliation`.

| Type-specific criterion | Requirement |
|---|---|
| Journal-entry grain with immutable references | pushed entries must carry deterministic platform references; duplication on retry is disqualifying |
| Account-mapping governance | chart-of-accounts mapping must be configurable without vendor professional-services dependency |
| Reconciliation read-back | vendor must expose what it recorded — reconciliation cannot trust write-only acknowledgment |

### 4.7 Insurance integration (future type — no slot yet)

| Type-specific criterion | Requirement |
|---|---|
| Certificate-verification data | coverage amounts, effective/expiration dates, cancellation events — insurer cancellation is already an evidence type in the platform's approval governance |
| Cancellation-event timeliness | contractor insurance lapse is an immediate operational halt trigger; notification latency requirements are strict |
| Compensation-structure transparency | any premium-markup/commission structure intersects the platform's `compensation_classification` governance (`unapproved_modeling` default) **[COUNSEL — insurance licensing/producer compensation is legally constrained]** |

## 5. Vendor-identity governance

1. Completed matrices (with vendor names) live in procurement records — repository placement, if any, is restricted to the designated procurement register pattern (`docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md` is the exemplar) with an explicit header noting its sanctioned status.
2. The scrub-inventory scanner (`docs/scrub-inventory-scanner-spec.md`) treats vendor names outside sanctioned registers as inventory findings.
3. Adapter code review must verify no vendor-identifying string enters code, schema, tests, or evidence — the migration-0111 lesson (vendor names historically embedded in a CHECK constraint, retired by 0236) is the canonical anti-pattern.
4. EXT-010 (`docs/REQUIREMENTS_TRACEABILITY.md`) tracks retirement of the legacy named-vendor `datatruck` key; no new named-vendor key may ever be introduced.

## 6. Non-authorization restatement

This template structures procurement evaluation. Completing it selects nothing, activates nothing, and transmits no data. Sandbox access, pilot data exchange, and production integration each require separate written authorization under the phase-gate structure, and production integration additionally requires the entry criteria of `docs/phase19-extreme-qa-plan.md` section 7.
