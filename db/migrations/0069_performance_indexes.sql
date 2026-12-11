-- Tenant-aware performance indexes for high-volume operational access paths.
-- Ordinary indexes are acceptable in this pre-production migration; production rollout
-- of a large table should use a reviewed online-indexing runbook rather than blind rollout.

create index if not exists settlement_statements_org_period_idx
  on settlement_statements(organization_id, period_start desc, period_end desc);

create index if not exists settlement_statements_contractor_period_idx
  on settlement_statements(organization_id, contractor_id, period_start desc);

create index if not exists settlement_lines_statement_idx
  on settlement_lines(organization_id, settlement_statement_id);

create index if not exists journal_entries_org_date_idx
  on journal_entries(organization_id, entry_date desc);

create index if not exists journal_entries_org_status_idx
  on journal_entries(organization_id, status, entry_date desc);

create index if not exists journal_lines_entry_idx
  on journal_lines(organization_id, journal_entry_id);

create index if not exists journal_lines_account_idx
  on journal_lines(organization_id, ledger_account_id);

create index if not exists journal_lines_contractor_idx
  on journal_lines(organization_id, contractor_id)
  where contractor_id is not null;

create index if not exists escrow_transactions_account_date_idx
  on escrow_transactions(organization_id, escrow_account_id, transaction_date, sequence_number);

create index if not exists escrow_transactions_org_date_idx
  on escrow_transactions(organization_id, transaction_date);

create index if not exists purchase_payment_events_schedule_date_idx
  on purchase_payment_events(organization_id, purchase_schedule_id, payment_date);

create index if not exists purchase_schedule_installments_schedule_due_idx
  on purchase_schedule_installments(organization_id, purchase_schedule_id, due_date);

create index if not exists audit_events_org_created_idx
  on audit_events(organization_id, created_at desc);

create index if not exists audit_events_org_entity_idx
  on audit_events(organization_id, entity_type, entity_id);

create index if not exists integration_import_rows_batch_idx
  on integration_import_rows(organization_id, batch_id);

create index if not exists contractor_service_elections_contractor_status_idx
  on contractor_service_elections(organization_id, contractor_id, status);

create index if not exists ancillary_charge_events_contractor_date_idx
  on ancillary_service_charge_events(organization_id, contractor_id, service_date);

create index if not exists ancillary_charge_events_service_date_idx
  on ancillary_service_charge_events(organization_id, service_catalog_id, service_date);

create index if not exists kpi_snapshots_org_period_idx
  on kpi_snapshots(organization_id, period_start desc, period_end desc);

create index if not exists document_objects_contractor_idx
  on document_objects(organization_id, contractor_id)
  where contractor_id is not null;

create index if not exists document_objects_owner_idx
  on document_objects(organization_id, owner_type, owner_id);
