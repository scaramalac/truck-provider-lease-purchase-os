-- Contractor-facing disclosure projections are read-only for contractor actors.
-- Internal synchronization may write them only in system/management contexts; contractors
-- receive explicit FOR SELECT visibility and no direct insert/update/delete policy.

do $$
declare table_name text;
begin
  foreach table_name in array array['contractor_ancillary_price_options','contractor_ancillary_charge_disclosures','contractor_rental_equipment_disclosures','contractor_maintenance_service_disclosures'] loop
    execute format('drop policy if exists tenant_isolation on %I', table_name);
    execute format('drop policy if exists tenant_contractor_isolation on %I', table_name);
    execute format('drop policy if exists tenant_contractor_current_price_option_isolation on %I', table_name);
    execute format('drop policy if exists contractor_projection_read on %I', table_name);
    execute format('drop policy if exists contractor_projection_internal_insert on %I', table_name);
    execute format('drop policy if exists contractor_projection_internal_update on %I', table_name);
    execute format('drop policy if exists contractor_projection_internal_delete on %I', table_name);
    execute format('revoke insert, update, delete on %I from public', table_name);
  end loop;
end $$;

create policy contractor_projection_read on contractor_ancillary_price_options
  for select using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (
      app_actor_type() <> 'contractor'
      or (
        effective_from <= current_date
        and (effective_to is null or effective_to > current_date)
        and exists(
          select 1 from ancillary_service_catalog service
           where service.organization_id=contractor_ancillary_price_options.organization_id
             and service.id=contractor_ancillary_price_options.service_catalog_id
             and service.active=true
             and (service.required_legal_approval=false or service.legal_approval_status='approved')
        )
      )
    )
  );
create policy contractor_projection_internal_insert on contractor_ancillary_price_options
  for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy contractor_projection_internal_update on contractor_ancillary_price_options
  for update using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy contractor_projection_internal_delete on contractor_ancillary_price_options
  for delete using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));

create policy contractor_projection_read on contractor_ancillary_charge_disclosures
  for select using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (
      app_actor_type() <> 'contractor'
      or (contractor_id = app_current_contractor_id() and contractor_publication_state = 'published')
    )
  );
create policy contractor_projection_internal_insert on contractor_ancillary_charge_disclosures
  for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy contractor_projection_internal_update on contractor_ancillary_charge_disclosures
  for update using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy contractor_projection_internal_delete on contractor_ancillary_charge_disclosures
  for delete using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));

create policy contractor_projection_read on contractor_rental_equipment_disclosures
  for select using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  );
create policy contractor_projection_internal_insert on contractor_rental_equipment_disclosures
  for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy contractor_projection_internal_update on contractor_rental_equipment_disclosures
  for update using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy contractor_projection_internal_delete on contractor_rental_equipment_disclosures
  for delete using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));

create policy contractor_projection_read on contractor_maintenance_service_disclosures
  for select using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  );
create policy contractor_projection_internal_insert on contractor_maintenance_service_disclosures
  for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy contractor_projection_internal_update on contractor_maintenance_service_disclosures
  for update using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
create policy contractor_projection_internal_delete on contractor_maintenance_service_disclosures
  for delete using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
