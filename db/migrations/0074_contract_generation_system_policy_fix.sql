do $$
declare table_name text;
begin
  foreach table_name in array array['contract_transaction_inputs','contract_template_version_snapshots','contract_generated_documents'] loop
    execute format('drop policy if exists %I on %I', table_name || '_management_tenant_isolation', table_name);
    execute format(
      'create policy %I on %I for all using ((public.app_actor_type() = ''system'' or organization_id = public.app_current_organization_id()) and public.app_actor_type() in (''system'',''management'')) with check ((public.app_actor_type() = ''system'' or organization_id = public.app_current_organization_id()) and public.app_actor_type() in (''system'',''management''))',
      table_name || '_management_tenant_isolation', table_name
    );
  end loop;
end $$;
