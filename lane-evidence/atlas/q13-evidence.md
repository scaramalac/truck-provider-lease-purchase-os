# ATLAS Q13 evidence — integration vendor evaluation matrix template

Date: 2026-12-16
Artifact: `docs/integration-vendor-evaluation-template.md`

## Grounding inputs

- `lib/integrations/contracts.ts` inspected directly: IntegrationRecordEnvelope (externalRecordId/revisionIdentifier/occurredAt grain), IntegrationControlTotals (count+sha256), IntegrationFailure retryable/permanent taxonomy, idempotencyRequired/retryOwnership machine flags, webhookAuthentication provider_specific_required, productionActivated:false/productionWritebackEnabled:false machine posture.
- `lib/integrations/mock-providers.ts` capability rows: per-type entity types verified (tms dispatch_order/load_tender/settlement_export; fuel_card incl. settlement_deduction_linkage; eld eld_status/mileage; gps location_event; electronic_signature contract_envelope/signature_evidence; accounting journal_entry/account_mapping/reconciliation).
- TMS edge-case suite (`2edffc9`): revision-distinguished identity, first-wins, cursor integrity, malformed-row surfacing — encoded as universal criteria.
- Fuel-linkage unconditional reconciliation (`7971e57`): positive-control exact-diff anti-vacuity doctrine encoded in conformance tests.
- Migration 0236 + `docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md`: sanctioned vendor-identity location pattern; env-var slot pattern ESIGN_PROVIDER_{A..F}.
- EXT-010 in `docs/REQUIREMENTS_TRACEABILITY.md`: datatruck retirement boundary.
- `docs/contractor-data-privacy-spec.md`: breach-notification vendor dimension, location-data 90-day minimization, GPS counsel flag.
- `docs/phase13-production-infrastructure-spec.md`: secrets trust lanes for webhook-secret exchange.
- 0122-style webhook quarantine and platform UAT terminal-envelope doctrine for e-sign criteria.
- insurance compensation_classification governance (unapproved_modeling default) found in schema during Q11 inspection — used for 4.7.

## Structure verification

- Universal matrix: 7 data-grain fidelity rows, 6 reconciliation-semantics rows, 10 contract-terms rows, 6 certification gates before sandbox access (strict ordering).
- Adapter conformance: 10 machine-verifiable tests including anti-vacuity exact-diff and no-vendor-identity-leakage.
- Per-type matrices: TMS, fuel card, ELD, GPS, e-sign, accounting, insurance — each with type-specific rows grounded in implemented entity types.
- Procurement-time-only doctrine: section 5 vendor-identity governance with scrub-scanner interaction and migration-0111 anti-pattern lesson.
- Non-authorization: opening boundary + section-6 restatement.

## Boundary

Documentation artifact only; no vendor contact, no runtime validation.
