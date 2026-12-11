# Integration, Security and Infrastructure Hardening

This document distinguishes implemented synthetic-development controls from external services that remain unconfigured. It does not claim live synchronization, production delivery, production storage or legal/financial activation.

## Datatruck CSV integration implemented

The Datatruck adapter currently supports versioned synthetic CSV files for:

- contractors;
- trucks/tractors;
- trailers;
- equipment assignments;
- freight transactions, including linehaul, accessorial compensation, loaded/empty mileage and delivery-document dates;
- settlement-line staging rows;
- delivery-document staging rows.

Implemented controls include malformed-CSV rejection, required identity headers, entity-specific validation, integer-cent validation, date validation, mileage precision validation, duplicate detection within and across batches, batch replay prevention, control totals, approval workflow records, audit events and tenant isolation.

Approved contractor, truck, trailer, equipment-assignment and freight rows are linked through typed `integration_entity_mappings` foreign keys rather than free-form polymorphic references. Freight corrections void eligible earlier unsettled revisions without deleting history. No production write-back exists; the database enforces `production_writeback_enabled = false` for registered development adapters.

## Additional adapter registry implemented

Development adapter registrations exist for:

- accounting/general ledger export;
- bank statement import;
- fuel-card transactions;
- ELD telemetry;
- maintenance systems;
- electronic signature envelopes;
- official Treasury reference data;
- insurance providers;
- registration/permit service providers;
- transactional email;
- SMS notifications;
- private object storage;
- monitoring/observability export.

Management can save adapter configuration JSON and credential *references* using only `env:UPPERCASE_NAME` or `secretref:UPPERCASE_NAME`. Raw credential values are rejected by application validation and database constraints. Saving configuration does not activate a service.

## Exact remaining connection steps

Before any live connection is represented as operational, management must complete all applicable steps:

1. Obtain official vendor/API documentation and confirm permitted use.
2. Create the external account or approve the vendor agreement.
3. Provision least-privilege credentials outside source control.
4. Store credentials in the approved secret manager under the referenced uppercase name.
5. Confirm environment, organization, entity-mapping and write-back permissions.
6. Complete legal/security/vendor review where required.
7. Run a synthetic or sandbox validation and record evidence.
8. Separately approve production activation and update launch-gate evidence.
9. Implement and test provider-specific API calls only after credentials and documentation exist.

Until then adapters are interfaces/placeholders, not completed integrations.

## Document storage and malware scanning boundary

Implemented locally:

- private filesystem storage outside public static assets;
- backend authorization before download-token issuance;
- short-lived one-time download URLs;
- content-type, extension, size and file-signature validation;
- path traversal protection;
- SHA-256 integrity verification;
- append-only scan-event records;
- local development heuristic scanner for executable signatures, active PDF content and executable-looking archive filenames;
- quarantine fields and download denial for quarantined files;
- storage-backend abstraction with `local_private_development` implemented.

Not implemented or not configured:

- managed production object storage;
- independent malware-scanning engine;
- cloud retention locks/versioning;
- production storage credentials or buckets.

A non-local `PRIVATE_OBJECT_STORAGE_BACKEND` fails closed because the production adapter is not configured.

## Audit tamper evidence

New audit events receive `previous_chain_hash`, `chain_hash`, and monotonically assigned chain-order values inside the database. `npm run verify:audit-chain` independently recomputes the canonical hash payload and validates chain continuity/fork structure outside the trigger implementation; CI runs the verifier. The audit CSV export includes both hash values. This provides tamper evidence for ordinary application-layer modification, but it is not independent immutable storage: a sufficiently privileged database administrator could recompute a chain. Legacy development records created before monotonic chain ordering may contain disclosed fork structure and are not rewritten; the verifier applies strict fork rejection only after the recorded migration cutoff. Production deployment still requires independent export/immutable evidence storage.

## Security scanning and CI

CI includes dependency audit, a tracked-file high-confidence secret scan, migration repeatability, least-privilege runtime role validation, coordinated database/document restoration, lint, typecheck, unit tests, build and browser tests.

## Production boundary

No external service is purchased, configured for production, activated for live delivery, or represented as operationally complete. Production write-back, signature sending, real filings, real payments, real insurance activity and real contractor activation remain disabled.
