-- Performance intelligence write hardening: contractors may read their own
-- performance evidence and submit their own disputes/access-log entries, but
-- cannot create or manipulate scores, policies, source evidence, alerts or
-- operational adjudication records through RLS-enabled database access.

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'performance_scorecard_policies','performance_scorecard_policy_versions','performance_metric_definitions',
    'performance_compliance_requirements','performance_ingestion_runs','performance_alert_rules'
  ] loop
    execute format('drop policy if exists tenant_isolation on %I', table_name);
    execute format('drop policy if exists tenant_contractor_isolation on %I', table_name);
    execute format('drop policy if exists performance_management_all on %I', table_name);
    execute format('create policy performance_management_all on %I using (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id())) with check (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()))', table_name);
  end loop;

  foreach table_name in array array[
    'performance_drivers','performance_driver_contractor_assignments','performance_canonical_events','performance_event_source_records',
    'performance_event_adjudications','performance_exposure_records','performance_roadside_inspections','performance_violations',
    'performance_telematics_events','performance_load_offers','performance_availability_records','performance_equipment_incidents',
    'performance_complaints','performance_financial_obligations','performance_compliance_records','performance_safety_gates',
    'performance_score_snapshots','performance_metric_results','performance_metric_observations','performance_data_quality_assessments','performance_coaching_plans',
    'performance_alert_events'
  ] loop
    execute format('drop policy if exists tenant_contractor_isolation on %I', table_name);
    execute format('drop policy if exists performance_contractor_read on %I', table_name);
    execute format('drop policy if exists performance_management_insert on %I', table_name);
    execute format('drop policy if exists performance_management_update on %I', table_name);
    execute format('drop policy if exists performance_management_delete on %I', table_name);
    execute format('create policy performance_contractor_read on %I for select using (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()) or (app_actor_type() = ''contractor'' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id()))', table_name);
    execute format('create policy performance_management_insert on %I for insert with check (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()))', table_name);
    execute format('create policy performance_management_update on %I for update using (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id())) with check (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()))', table_name);
    execute format('create policy performance_management_delete on %I for delete using (app_actor_type() = ''system'' or (app_actor_type() = ''management'' and organization_id = app_current_organization_id()))', table_name);
  end loop;

  drop policy if exists tenant_contractor_isolation on performance_score_disputes;
  drop policy if exists performance_disputes_contractor_read on performance_score_disputes;
  drop policy if exists performance_disputes_contractor_insert on performance_score_disputes;
  drop policy if exists performance_disputes_management_update on performance_score_disputes;
  drop policy if exists performance_disputes_management_delete on performance_score_disputes;
  create policy performance_disputes_contractor_read on performance_score_disputes
    for select using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()) or (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id()));
  create policy performance_disputes_contractor_insert on performance_score_disputes
    for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()) or (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id()));
  create policy performance_disputes_management_update on performance_score_disputes
    for update using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id())) with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
  create policy performance_disputes_management_delete on performance_score_disputes
    for delete using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));

  drop policy if exists tenant_contractor_isolation on performance_access_logs;
  drop policy if exists performance_access_logs_contractor_read on performance_access_logs;
  drop policy if exists performance_access_logs_actor_insert on performance_access_logs;
  drop policy if exists performance_access_logs_management_update on performance_access_logs;
  drop policy if exists performance_access_logs_management_delete on performance_access_logs;
  create policy performance_access_logs_contractor_read on performance_access_logs
    for select using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()) or (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id()));
  create policy performance_access_logs_actor_insert on performance_access_logs
    for insert with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()) or (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id()));
  create policy performance_access_logs_management_update on performance_access_logs
    for update using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id())) with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
  create policy performance_access_logs_management_delete on performance_access_logs
    for delete using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
end $$;
