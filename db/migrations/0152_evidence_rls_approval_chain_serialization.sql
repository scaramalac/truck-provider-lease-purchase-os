-- Close contractor evidence policy OR-bypass and serialize approval roots/chain consumption.

drop policy if exists evidence_references_contractor_write_boundary on evidence_references;
drop policy if exists evidence_references_contractor_read_boundary on evidence_references;
drop policy if exists evidence_references_tenant_isolation on evidence_references;
create policy evidence_references_actor_isolation on evidence_references
  using (
    app_actor_type() = 'system'
    or (app_actor_type() = 'management' and organization_id = app_current_organization_id())
    or (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id())
  )
  with check (
    app_actor_type() = 'system'
    or (app_actor_type() = 'management' and organization_id = app_current_organization_id())
    or (app_actor_type() = 'contractor' and organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id())
  );

create unique index if not exists approval_events_single_root_idx
  on approval_events(organization_id,subject_type,subject_id,approval_scope)
  where event_type in ('prepared','submitted');

create unique index if not exists approval_events_prior_event_consumed_idx
  on approval_events(organization_id,prior_event_id)
  where prior_event_id is not null;
