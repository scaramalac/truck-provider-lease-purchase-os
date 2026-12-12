-- Approval lifecycle transitions require exact predecessor lineage, not merely the existence of any prior stage.

drop index if exists approval_events_idempotency_key_idx;
create unique index if not exists approval_events_idempotency_key_idx
  on approval_events(organization_id,subject_type,subject_id,approval_scope,event_type,idempotency_key)
  where idempotency_key is not null;

create or replace function validate_approval_event()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  prior_event record;
  preparation_event record;
begin
  if not exists (
    select 1 from public.organization_memberships om
     where om.organization_id=NEW.organization_id
       and om.user_id=NEW.actor_user_id
       and om.membership_status='active'
  ) then
    raise exception 'approval actor must be an active organization member';
  end if;

  if NEW.event_type in ('prepared','submitted') and NEW.prior_event_id is not null then
    raise exception 'prepared or submitted events cannot reference a prior lifecycle event';
  end if;

  if NEW.event_type not in ('prepared','submitted') then
    if NEW.prior_event_id is null then
      raise exception 'approval lifecycle transition requires exact prior event lineage';
    end if;
    select * into prior_event
      from public.approval_events
     where organization_id=NEW.organization_id
       and id=NEW.prior_event_id;
    if not found then
      raise exception 'prior approval event must belong to the same organization';
    end if;
    if prior_event.subject_type<>NEW.subject_type or prior_event.subject_id<>NEW.subject_id or prior_event.approval_scope<>NEW.approval_scope then
      raise exception 'prior approval event lineage mismatch';
    end if;
  end if;

  if NEW.event_type='reviewed' then
    if prior_event.event_type not in ('prepared','submitted') then
      raise exception 'review must reference a prepared or submitted event';
    end if;
    if prior_event.actor_user_id=NEW.actor_user_id then
      raise exception 'review requires an actor distinct from the preparer';
    end if;
  end if;

  if NEW.event_type in ('approved','rejected') then
    if prior_event.event_type<>'reviewed' then
      raise exception 'approval decision requires exact review lineage';
    end if;
    if prior_event.actor_user_id=NEW.actor_user_id then
      raise exception 'approval decision requires an actor distinct from the reviewer';
    end if;
    select * into preparation_event
      from public.approval_events
     where organization_id=NEW.organization_id
       and id=prior_event.prior_event_id;
    if preparation_event.actor_user_id=NEW.actor_user_id then
      raise exception 'approval decision requires an actor distinct from the preparer';
    end if;
  end if;

  if NEW.event_type in ('verified','posted') and prior_event.event_type<>'approved' then
    raise exception 'posting or verification requires exact approval lineage';
  end if;

  if NEW.event_type in ('corrected','reversed') and prior_event.event_type not in ('approved','verified','posted') then
    raise exception 'correction or reversal must reference an approved, verified, or posted event';
  end if;

  if NEW.event_type='superseded' and prior_event.event_type not in ('approved','rejected','verified','posted') then
    raise exception 'supersession must reference a decided or posted event';
  end if;

  if NEW.event_type = 'approved'
    and NEW.approval_scope in ('evidence','legal','pricing','financial','tax_allocation','payment','custody')
    and NEW.evidence_reference_id is null
  then
    raise exception 'high-impact approval requires typed evidence';
  end if;

  return NEW;
end;
$$;
