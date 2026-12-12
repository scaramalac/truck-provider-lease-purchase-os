# Infrastructure skeleton

This directory contains provider-neutral Phase 13 infrastructure artifacts.

- `terraform/modules/environment`: reusable environment specification and validation contract;
- `terraform/environments/staging`: staging instantiation using synthetic/non-production values;
- `monitoring/alerts.yml`: provider-neutral alert intent for future monitoring implementation.

No real infrastructure is represented as deployed. Provider-specific resources should be added only after management selects and approves services.

Related scripts live in `deploy/scripts/` and related runbooks live in:

- `docs/PHASE13_INFRASTRUCTURE_ARCHITECTURE.md`
- `docs/PHASE13_STAGING_DEPLOYMENT.md`
- `docs/PHASE13_SECRETS_MONITORING_COST.md`
