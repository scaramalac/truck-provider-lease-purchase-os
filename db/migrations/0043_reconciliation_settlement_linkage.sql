-- Link reconciliation records to the settlement they control without weakening existing period/entity controls.

alter table reconciliation_records
  add column settlement_statement_id uuid;

alter table reconciliation_records
  add constraint reconciliation_records_settlement_fk
  foreign key (settlement_statement_id, organization_id)
  references settlement_statements(id, organization_id);

create index reconciliation_records_settlement_idx on reconciliation_records(organization_id, settlement_statement_id, reconciliation_type);
