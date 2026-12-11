select set_config('app.actor_type','system',true);

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'equipment_market_valuations','equipment_acquisition_records','equipment_financing_delinquency_events',
    'equipment_credit_loss_assessments','equipment_repossession_recovery_events','equipment_financing_portfolio_snapshots'
  ] loop
    execute format('drop policy if exists tenant_isolation on %I', table_name);
    execute format('create policy tenant_management_isolation on %I using (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id())) with check (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()))', table_name);
  end loop;
end $$;
