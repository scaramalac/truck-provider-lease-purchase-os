-- Scoped role assignments must reference an existing object in the same tenant.
-- This does not make scoped roles organization-wide authority; 0207/0209 keep them fail-closed
-- until object-aware authorization is implemented.

create or replace function validate_user_role_scope_target()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.scope_type='contractor' and not exists(
    select 1 from public.contractors where organization_id=NEW.organization_id and id=NEW.scope_id
  ) then
    raise exception 'contractor-scoped role assignment requires a contractor in the same organization';
  end if;

  if NEW.scope_type='equipment' and not exists(
    select 1 from public.equipment_units where organization_id=NEW.organization_id and id=NEW.scope_id
  ) then
    raise exception 'equipment-scoped role assignment requires equipment in the same organization';
  end if;

  if NEW.scope_type='legal_entity' and not exists(
    select 1 from public.legal_entities where organization_id=NEW.organization_id and id=NEW.scope_id
  ) then
    raise exception 'legal-entity-scoped role assignment requires a legal entity in the same organization';
  end if;

  return NEW;
end;
$$;

drop trigger if exists validate_user_role_scope_target_trigger on user_roles;
create trigger validate_user_role_scope_target_trigger
before insert or update of organization_id,scope_type,scope_id on user_roles
for each row execute function validate_user_role_scope_target();
