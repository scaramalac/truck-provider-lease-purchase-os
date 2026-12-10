-- Contractors must be able to create audit evidence for their own portal actions,
-- while remaining unable to read internal audit history.
drop policy if exists audit_events_tenant_internal_contractor_deny on audit_events;
create policy audit_events_select_internal on audit_events
  for select
  using ((app_actor_type() = 'system' or organization_id = app_current_organization_id()) and app_actor_type() <> 'contractor');
create policy audit_events_insert_scoped on audit_events
  for insert
  with check (
    app_actor_type() = 'system'
    or (
      organization_id = app_current_organization_id()
      and (
        app_actor_type() <> 'contractor'
        or contractor_id = app_current_contractor_id()
      )
    )
  );
