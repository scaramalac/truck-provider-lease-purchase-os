do $$
declare table_name text;
begin
  foreach table_name in array array['ancillary_service_price_versions','ancillary_service_financial_events','rental_equipment_items','ancillary_service_charge_events','ancillary_insurance_coverage_details','maintenance_service_orders'] loop
    execute format('drop policy if exists tenant_isolation on %I', table_name);
    execute format('drop policy if exists tenant_contractor_isolation on %I', table_name);
    execute format('create policy management_only_tenant_isolation on %I using (app_actor_type() = ''system'' or (organization_id = app_current_organization_id() and app_actor_type() <> ''contractor'')) with check (app_actor_type() = ''system'' or (organization_id = app_current_organization_id() and app_actor_type() <> ''contractor''))', table_name);
  end loop;
end $$;
