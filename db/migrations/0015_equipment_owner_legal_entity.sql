-- Track which legal entity owns each equipment unit. Nullable during the foundation
-- because ownership evidence collection is a later controlled onboarding workflow.

alter table equipment_units
  add column owner_legal_entity_id uuid;

alter table equipment_units
  add constraint equipment_units_owner_legal_entity_fk
  foreign key (owner_legal_entity_id, organization_id)
  references legal_entities(id, organization_id);

create index equipment_units_owner_legal_entity on equipment_units(owner_legal_entity_id);
