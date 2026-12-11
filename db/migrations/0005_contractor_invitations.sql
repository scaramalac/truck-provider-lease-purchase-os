-- Contractor-scoped invitation ownership.

alter table auth_invitations add column contractor_id uuid;

alter table auth_invitations
  add constraint auth_invitations_contractor_tenant_fk
  foreign key (contractor_id, organization_id) references contractors(id, organization_id);

create or replace function validate_invitation_contractor_scope()
returns trigger
language plpgsql
as $$
begin
  if NEW.role_code = 'contractor' and NEW.contractor_id is null then
    raise exception 'contractor invitations require contractor ownership scope';
  end if;
  if NEW.role_code <> 'contractor' and NEW.contractor_id is not null then
    raise exception 'only contractor invitations may carry contractor ownership scope';
  end if;
  return NEW;
end;
$$;

create trigger auth_invitations_contractor_scope
before insert or update on auth_invitations
for each row execute function validate_invitation_contractor_scope();
