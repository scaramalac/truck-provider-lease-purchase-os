-- Resolve controlled actor identity helpers explicitly under trigger search-path hardening.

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
    and (public.app_current_user_id() is null or public.app_current_user_id() is distinct from actor_id)
  then
    raise exception 'controlled evidence actor must match the authenticated user context';
  end if;
  return NEW;
end;
$$;
