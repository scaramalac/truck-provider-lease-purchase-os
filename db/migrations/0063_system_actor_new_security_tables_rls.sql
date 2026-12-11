drop policy if exists integration_entity_mappings_tenant_isolation on integration_entity_mappings;
create policy integration_entity_mappings_tenant_isolation on integration_entity_mappings
  using (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() = 'management'))
  with check (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() = 'management'));

drop policy if exists document_scan_events_management_tenant on document_scan_events;
create policy document_scan_events_management_tenant on document_scan_events
  using (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() = 'management'))
  with check (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() = 'management'));
