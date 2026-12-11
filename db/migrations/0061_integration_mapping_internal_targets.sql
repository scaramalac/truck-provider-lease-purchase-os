alter table integration_entity_mappings
  add column if not exists internal_equipment_assignment_id uuid,
  add column if not exists internal_settlement_statement_id uuid;

alter table integration_entity_mappings
  drop constraint if exists integration_entity_mappings_check;

alter table integration_entity_mappings
  add constraint integration_entity_mappings_exactly_one_internal_target check (
    num_nonnulls(internal_contractor_id, internal_equipment_unit_id, internal_freight_transaction_id, internal_contract_instance_id, internal_document_object_id, internal_equipment_assignment_id, internal_settlement_statement_id) = 1
  );

do $$
begin
  if not exists (select 1 from pg_constraint where conname='integration_mapping_assignment_fk') then
    alter table integration_entity_mappings
      add constraint integration_mapping_assignment_fk
      foreign key (internal_equipment_assignment_id, organization_id) references equipment_assignments(id, organization_id);
  end if;
  if not exists (select 1 from pg_constraint where conname='integration_mapping_settlement_fk') then
    alter table integration_entity_mappings
      add constraint integration_mapping_settlement_fk
      foreign key (internal_settlement_statement_id, organization_id) references settlement_statements(id, organization_id);
  end if;
end $$;
