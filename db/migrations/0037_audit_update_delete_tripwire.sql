-- Make append-only mutation attempts reach the database trigger even when row-level security is forced.
create policy audit_events_update_append_only_tripwire on audit_events
  for update
  using (app_actor_type() = 'system' or organization_id = app_current_organization_id())
  with check (false);
create policy audit_events_delete_append_only_tripwire on audit_events
  for delete
  using (app_actor_type() = 'system' or organization_id = app_current_organization_id());
