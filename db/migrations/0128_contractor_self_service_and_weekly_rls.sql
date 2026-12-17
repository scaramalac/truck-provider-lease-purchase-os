-- Contractor self-service mutation authority and weekly-record contractor isolation.

insert into permissions(code,description) values
  ('ancillary.elect_self','contractor self-election for approved optional services')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code) values
  ('contractor','ancillary.elect_self')
on conflict do nothing;

drop policy if exists tenant_isolation on contractor_weekly_operating_records;
create policy contractor_weekly_operating_records_tenant_contractor_isolation on contractor_weekly_operating_records
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())
  );
