drop policy if exists tenant_isolation on freight_transactions;
drop policy if exists freight_transactions_contractor_isolation on freight_transactions;
create policy freight_transactions_tenant_contractor_isolation on freight_transactions
  using (
    app_actor_type() = 'system'
    or (
      organization_id = app_current_organization_id()
      and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
    )
  )
  with check (
    app_actor_type() = 'system'
    or (
      organization_id = app_current_organization_id()
      and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
    )
  );
