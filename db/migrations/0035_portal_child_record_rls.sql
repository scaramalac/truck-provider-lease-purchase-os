-- Contractor actors may inspect only equipment and ownership child records tied to their own assignments/contracts.

drop policy if exists tenant_isolation on equipment_units;
create policy equipment_units_tenant_contractor_isolation on equipment_units
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists (
      select 1 from equipment_assignments ea
      where ea.equipment_unit_id = equipment_units.id
        and ea.organization_id = equipment_units.organization_id
        and ea.contractor_id = app_current_contractor_id()
    ))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and app_actor_type() <> 'contractor'
  );

drop policy if exists tenant_isolation on equipment_history_events;
create policy equipment_history_events_tenant_contractor_isolation on equipment_history_events
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id() or exists (
      select 1 from equipment_assignments ea
      where ea.equipment_unit_id = equipment_history_events.equipment_unit_id
        and ea.organization_id = equipment_history_events.organization_id
        and ea.contractor_id = app_current_contractor_id()
    ))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and app_actor_type() <> 'contractor'
  );

drop policy if exists tenant_isolation on purchase_schedule_installments;
create policy purchase_installments_tenant_contractor_isolation on purchase_schedule_installments
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists (
      select 1 from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
      where ps.id = purchase_schedule_installments.purchase_schedule_id
        and ps.organization_id = purchase_schedule_installments.organization_id
        and ci.contractor_id = app_current_contractor_id()
    ))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and app_actor_type() <> 'contractor'
  );

drop policy if exists tenant_isolation on title_transfer_events;
create policy title_transfer_events_tenant_contractor_isolation on title_transfer_events
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists (
      select 1 from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
      where ps.id = title_transfer_events.purchase_schedule_id
        and ps.organization_id = title_transfer_events.organization_id
        and ci.contractor_id = app_current_contractor_id()
    ))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and app_actor_type() <> 'contractor'
  );
