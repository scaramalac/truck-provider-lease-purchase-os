-- Non-contractor role assignment must make MFA mandatory and force existing sessions through MFA verification.

create or replace function enforce_noncontractor_role_mfa()
returns trigger
language plpgsql
as $$
begin
  if NEW.role_code <> 'contractor' and NEW.revoked_at is null then
    update users set mfa_required=true,updated_at=now() where id=NEW.user_id;
    update auth_sessions set mfa_verified=false where user_id=NEW.user_id and revoked_at is null and expires_at>now();
  end if;
  return NEW;
end;
$$;

create trigger enforce_noncontractor_role_mfa_trigger
before insert or update on user_roles
for each row execute function enforce_noncontractor_role_mfa();
