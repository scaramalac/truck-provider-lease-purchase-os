# Phase 10 provider and integration requirements

Status: synthetic-development requirements only. No production provider connection, import, write-back, scoring activation or adverse action is authorized.

## Required integration posture

Every provider integration must be ingest-only unless separately authorized in writing. The platform must preserve provider payload hashes, received timestamps, source identifiers, data-quality state, outage windows and permissible-use metadata. Provider records must be normalized into canonical incidents before scoring; one physical event must not become multiple penalties merely because it appears in telematics, roadside and citation feeds.

## ELD/GPS/telematics providers

Potential implementation targets include Samsara, Motive, Geotab, Lytx or Netradyne after management procurement, security review, DPA review and driver/contractor notice review.

Required controls:

- OAuth or scoped service credentials stored in approved secrets management, never source control.
- Sandbox-first validation with synthetic assets/drivers.
- Cursor/checkpoint-based incremental ingestion with replay protection.
- Exact provider event identifiers and payload hashes for duplicate detection.
- Speed-limit confidence, GPS accuracy, operational status and posted/observed speed retained.
- Harsh-event thresholds documented as provider-specific and not treated as official safety determinations.
- Outage/latency/backfill windows recorded; missing provider data creates provisional confidence, never zero violations or perfect conduct.
- Off-duty precise location minimization and configurable retention/generalization.
- Webhook signature verification, timestamp tolerance, secret rotation and replay rejection.
- No production write-back to provider systems.

## FMCSA/CSA/SMS and inspection sources

Public or licensed inspection data may inform internal evidence review only where legally and contractually permitted. The application must not represent its proprietary score as FMCSA, CSA, SMS, insurance or government rating. Official severity weights/versions must be stored separately from internal configurable weights. DataQs status, citation disposition, conviction/dismissal/correction, preventability and responsible-party review must be manual-evidence workflows.

## PSP, MVR and qualification sources

PSP is limited to lawful pre-employment screening with required written authorization and provider-term compliance. Raw PSP/MVR/screening reports must not be stored in the operational performance scoring database or combined into ongoing scorecards. Only restricted status metadata, purpose, retention and access logs may exist in the restricted workspace. Production use requires counsel-approved retention/deletion, access, disclosure and adverse-action procedures.

## Financial and operational systems

Settlement, mileage, load, equipment and maintenance data must come from authoritative internal records or approved ingestion adapters. Deferred, disputed, carrier-error, improper, refunded or refundable amounts must be excluded or separately represented. Negative settlements and overdue balances are review indicators, not automatic penalties. No automated credit underwriting or financing decision use is authorized.

## Mobile application data

Mobile inspection, document, cargo-securement and defect workflows must capture evidence type, due/completion time, device/system availability, verification status and exemption reason. Company-system outages are missing-data/provisional states and must not be converted into contractor violations.

## Production activation prerequisites

- Signed provider agreements and security/privacy review.
- Documented field mapping and permissible-use approval.
- Scoped sandbox credentials and successful synthetic end-to-end validation.
- Counsel-approved driver/contractor notices, consents, retention and dispute procedures.
- Management-approved scoring policy version and separate production-activation gate.
- Monitoring, ingestion failure alerts, reconciliation reports and rollback/disable procedure.
- Explicit production write authorization, if any is ever requested; none exists now.
