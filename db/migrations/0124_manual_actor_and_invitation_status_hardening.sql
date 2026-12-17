create table if not exists legacy_manual_execution_records_missing_submitter (like manual_execution_records);
alter table legacy_manual_execution_records_missing_submitter add column if not exists archived_at timestamptz;
alter table legacy_manual_execution_records_missing_submitter add column if not exists archive_reason text;

insert into legacy_manual_execution_records_missing_submitter
select mer.*,now(),'Legacy synthetic manual execution record archived because submitter evidence was missing; it is not operational execution evidence and a new independently reviewed record is required.'
  from manual_execution_records mer
  left join legacy_manual_execution_records_missing_submitter legacy on legacy.id=mer.id and legacy.organization_id=mer.organization_id
 where mer.submitted_by_user_id is null
   and legacy.id is null;

delete from manual_execution_records
 where submitted_by_user_id is null;

alter table manual_execution_records
  alter column submitted_by_user_id set not null;

alter table manual_execution_records
  validate constraint manual_execution_independent_review;

create or replace function validate_manual_execution_actor_independence()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if NEW.submitted_by_user_id is null then
    raise exception 'manual execution submitter evidence is required';
  end if;
  if not exists(
    select 1 from organization_memberships
     where organization_id=NEW.organization_id
       and user_id=NEW.submitted_by_user_id
       and membership_status='active'
  ) then
    raise exception 'manual execution submitter must be an active member of the organization';
  end if;
  if NEW.verification_status='verified' then
    if NEW.reviewer_user_id is null or NEW.reviewer_user_id=NEW.submitted_by_user_id then
      raise exception 'manual execution verification requires a different independent reviewer user';
    end if;
    if not exists(
      select 1 from organization_memberships
       where organization_id=NEW.organization_id
         and user_id=NEW.reviewer_user_id
         and membership_status='active'
    ) then
      raise exception 'manual execution reviewer must be an active member of the organization';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists manual_execution_actor_independence on manual_execution_records;
create trigger manual_execution_actor_independence before insert or update on manual_execution_records
for each row execute function validate_manual_execution_actor_independence();

create or replace function revoke_auth_invitations_when_user_not_invited()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if NEW.status <> 'invited' and OLD.status is distinct from NEW.status then
    update auth_invitations
       set revoked_at=now()
     where email=NEW.email
       and accepted_at is null
       and revoked_at is null;
  end if;
  return NEW;
end;
$$;

drop trigger if exists users_revoke_invitations_when_not_invited on users;
create trigger users_revoke_invitations_when_not_invited after update of status on users
for each row execute function revoke_auth_invitations_when_user_not_invited();
