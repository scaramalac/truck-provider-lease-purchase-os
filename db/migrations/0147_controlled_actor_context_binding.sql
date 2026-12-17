-- Bind controlled evidence/approval actor attribution to authenticated database context.

create or replace function app_current_user_id()
returns uuid
language sql
stable
set search_path = pg_catalog
as $$
  select nullif(current_setting('app.user_id', true), '')::uuid;
$$;

create or replace function validate_controlled_actor_identity()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  actor_id uuid;
begin
  if TG_TABLE_NAME = 'approval_events' then
    actor_id := NEW.actor_user_id;
  elsif TG_TABLE_NAME = 'evidence_references' then
    actor_id := NEW.submitted_by;
  else
    return NEW;
  end if;

  if current_setting('app.actor_type', true) = 'management'
    and (app_current_user_id() is null or app_current_user_id() is distinct from actor_id)
  then
    raise exception 'controlled evidence actor must match the authenticated user context';
  end if;
  return NEW;
end;
$$;

drop trigger if exists evidence_references_actor_identity on evidence_references;
create trigger evidence_references_actor_identity
before insert on evidence_references
for each row execute function validate_controlled_actor_identity();

drop trigger if exists approval_events_actor_identity on approval_events;
create trigger approval_events_actor_identity
before insert on approval_events
for each row execute function validate_controlled_actor_identity();
