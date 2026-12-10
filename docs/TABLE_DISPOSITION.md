# Planning-table implementation disposition

The 68-table planning DDL was reviewed as a design input, not copied wholesale. Twenty-eight planned tables were implemented in executable migrations; forty were deferred because their lifecycle, authoritative source, approval model, or phase-specific workflow is not yet sufficiently defined. Nineteen additional foundation tables were implemented for controls missing from the planning draft, especially authentication, immutable configuration, launch gates, and double-entry accounting.

## Implemented planned tables

`organizations`, `users`, `roles`, `permissions`, `role_permissions`, `user_roles`, `contractors`, `contractor_users`, `program_options`, `document_objects`, `contract_instances`, `equipment_units`, `equipment_assignments`, `purchase_schedules`, `purchase_payment_events`, `integration_connections`, `integration_import_batches`, `integration_import_rows`, `settlement_statements`, `settlement_lines`, `escrow_accounts`, `escrow_transactions`, `escrow_interest_periods`, `escrow_interest_postings`, `workflow_definitions`, `workflow_instances`, `workflow_events`, `audit_events`.

Implementation changes include tenant-aware composite foreign keys, row-level security, immutable configuration references, generated-range exclusion constraints, launch-gate triggers, immutable executed-document protections, journal reversal controls, separation-of-duties controls, exact integer-cent controls, and integration replay protection.

## Additional foundation tables implemented

`legal_entities`, `organization_memberships`, `auth_sessions`, `auth_invitations`, `password_reset_tokens`, `mfa_enrollments`, `business_config_versions`, `document_download_tokens`, `launch_gates`, `launch_gate_approvals`, `chart_of_accounts`, `ledger_accounts`, `accounting_periods`, `posting_batches`, `journal_entries`, `journal_lines`, `ledger_transaction_references`, `reconciliation_records`, `auth_login_attempts`.

## Deferred planned tables

| Planned table | Foundation disposition |
|---|---|
| `entity_relationships` | Deferred until independent equipment-ownership evidence and relationship approval lifecycle are implemented. `legal_entities` and `equipment_units.owner_legal_entity_id` preserve the foundation boundary. |
| `departments` | Deferred; RBAC roles currently represent operational responsibility without an unnecessary org-chart model. |
| `contractor_business_entities` | Deferred until contractor entity verification and tax/KYC workflow are designed. |
| `contractor_contacts` | Deferred until contact authority, notification, and privacy lifecycle are designed. |
| `contractor_registrations` | Deferred until authority/registration verification workflow is implemented. |
| `contractor_insurance_policies` | Deferred until insurance evidence, expiration alerts, and compliance review workflow are implemented. |
| `contractor_financial_accounts` | Deferred; real bank data and payment workflows are prohibited before launch gates and secure tokenization design. |
| `contractor_enrollments` | Deferred until production enrollment lifecycle is legally approved. |
| `contractor_enrollment_events` | Deferred with enrollment workflow. |
| `contract_templates` | Deferred until counsel-controlled template lifecycle is implemented. |
| `contract_template_versions` | Deferred with template lifecycle; current contract instances require exact package/version/hash references. |
| `contract_packages` | Deferred until legal document package assembly workflow is implemented. |
| `contract_package_items` | Deferred with package assembly workflow. |
| `contract_signatures` | Deferred; electronic signature integration is disabled and requires legal/security approval. |
| `equipment_acquisitions` | Deferred until independent financing/acquisition workflow is implemented. |
| `equipment_valuations` | Deferred until valuation evidence and approval lifecycle are defined. |
| `equipment_financing_records` | Deferred until genuinely independent third-party financing integration and evidence requirements are designed. |
| `equipment_ownership_events` | Deferred until ownership/title event lifecycle is legally approved. |
| `equipment_lease_histories` | Deferred; assignments already preserve foundational history, but lease-specific lifecycle is incomplete. |
| `equipment_repossessions` | Deferred; repossession/default workflow requires counsel-approved process and evidence. |
| `equipment_dispositions` | Deferred until disposal/sale workflow and accounting treatment are defined. |
| `equipment_utilization_snapshots` | Deferred until Datatruck/TMS utilization ingestion is implemented. |
| `purchase_balance_snapshots` | Deferred until purchase-balance calculation workflow is implemented; snapshots must derive from authoritative posted events. |
| `title_transfers` | Deferred and blocked by launch gate until legal/title workflow is implemented. |
| `freight_transactions` | Deferred until validated Datatruck operational mapping and authoritative reconciliation lifecycle are implemented. |
| `deduction_authorizations` | Deferred until written authorization capture, expiration, revocation, and settlement linkage are implemented. |
| `escrow_reconciliations` | Partially represented by general `reconciliation_records`; dedicated escrow reconciliation lifecycle remains deferred. |
| `maintenance_events` | Deferred until maintenance workflow, vendor evidence, and deduction authorization controls are designed. |
| `equipment_tire_events` | Deferred until trailer-tire responsibility and maintenance evidence workflow are implemented. |
| `disputes` | Deferred; portal shell exposes placeholder only until dispute lifecycle and confidentiality controls are implemented. |
| `dispute_events` | Deferred with dispute workflow. |
| `compliance_controls` | Deferred until compliance control catalog and evidence cadence are approved. |
| `control_evidence` | Deferred with compliance-control catalog; launch-gate evidence currently uses document links. |
| `risk_items` | Deferred until risk governance workflow is approved. |
| `corrective_actions` | Deferred until corrective-action ownership and verification workflow are approved. |
| `litigation_holds` | Deferred until legal-hold lifecycle/custodian notifications are designed; document metadata preserves a legal-hold classification only. |
| `litigation_hold_custodians` | Deferred with litigation-hold workflow. |
| `kpi_definitions` | Deferred until approved KPI catalog is migrated from planning evidence. |
| `kpi_measurements` | Deferred; no fabricated KPI measurements are generated. |
| `report_exports` | Deferred until report approval/classification/export evidence lifecycle is designed. |

This disposition must be revisited before each module phase. A deferred table must not be represented as implemented in navigation, dashboards, or reports.
