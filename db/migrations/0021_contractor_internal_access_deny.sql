-- Contractors may use their own operational portal records, but internal integration,
-- accounting, launch-gate, RBAC, and configuration tables are not contractor-visible.

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'legal_entities','organization_memberships','user_roles','auth_invitations',
    'business_config_versions','program_options','launch_gates','launch_gate_approvals','workflow_definitions',
    'integration_connections','integration_import_batches','integration_import_rows',
    'chart_of_accounts','ledger_accounts','accounting_periods','posting_batches','journal_entries','journal_lines',
    'ledger_transaction_references','reconciliation_records'
  ] loop
    execute format('drop policy if exists tenant_isolation on %I', table_name);
    execute format('create policy tenant_internal_contractor_deny on %I using ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and app_actor_type() <> ''contractor'') with check ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and app_actor_type() <> ''contractor'')', table_name);
  end loop;
end $$;

drop policy if exists audit_events_tenant_isolation on audit_events;
create policy audit_events_tenant_internal_contractor_deny on audit_events
  using ((app_actor_type() = 'system' or organization_id = app_current_organization_id()) and app_actor_type() <> 'contractor')
  with check ((app_actor_type() = 'system' or organization_id = app_current_organization_id()) and app_actor_type() <> 'contractor');

drop policy if exists tenant_isolation on equipment_units;
create policy equipment_units_tenant_contractor_assignment_isolation on equipment_units
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (
      app_actor_type() <> 'contractor'
      or exists(
        select 1 from equipment_assignments ea
        where ea.equipment_unit_id = equipment_units.id
          and ea.organization_id = equipment_units.organization_id
          and ea.contractor_id = app_current_contractor_id()
          and ea.status in ('pending','active')
      )
    )
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and app_actor_type() <> 'contractor'
  );

drop policy if exists tenant_isolation on settlement_statements;
drop policy if exists settlement_statements_tenant_contractor_isolation on settlement_statements;
create policy settlement_statements_tenant_contractor_isolation on settlement_statements
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and contractor_visible(contractor_id)
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and contractor_visible(contractor_id)
  );

drop policy if exists tenant_isolation on workflow_events;
create policy workflow_events_tenant_contractor_isolation on workflow_events
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (
      app_actor_type() <> 'contractor'
      or exists(
        select 1 from workflow_instances wi
        where wi.id = workflow_events.workflow_instance_id
          and wi.organization_id = workflow_events.organization_id
          and wi.contractor_id = app_current_contractor_id()
      )
    )
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (
      app_actor_type() <> 'contractor'
      or exists(
        select 1 from workflow_instances wi
        where wi.id = workflow_events.workflow_instance_id
          and wi.organization_id = workflow_events.organization_id
          and wi.contractor_id = app_current_contractor_id()
      )
    )
  );
