-- Mandatory attributed human disposition for reconciliation exceptions.
-- Existing approved_exception rows without attribution intentionally make this
-- migration fail closed; synthetic/legacy rows must be dispositioned or reset
-- before the constraint is applied rather than silently repaired.
-- Approved exceptions are the controlled human-disposition lane: the reason,
-- actor, and timestamp are required at write time, bound to the authenticated
-- management database context, and immutable once accepted. Migration-owner
-- restore inserts may reinstate already-attributed rows, but cannot update or
-- delete control evidence.

alter table reconciliation_records
  add column if not exists approved_exception_reason text,
  add column if not exists approved_exception_at timestamptz;

alter table reconciliation_records
  drop constraint if exists reconciliation_records_approved_exception_disposition_ck;

alter table reconciliation_records
  add constraint reconciliation_records_approved_exception_disposition_ck
  check (
    (
      status = 'approved_exception'
      and nullif(btrim(coalesce(approved_exception_reason, '')), '') is not null
      and approved_by is not null
      and approved_exception_at is not null
    )
    or (
      status <> 'approved_exception'
      and approved_exception_reason is null
      and approved_exception_at is null
    )
  );

create or replace function public.enforce_reconciliation_exception_disposition()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  disposition_transition boolean := false;
  actor_lane text;
begin
  -- session_user, not current_user, identifies the connected credential lane.
  -- This prevents a SECURITY DEFINER function owned by the migration role from
  -- inheriting the migration-lane restore exception for a runtime caller.
  select mapping.lane into actor_lane
    from public.runtime_actor_role_policy mapping
   where mapping.role_name = session_user
     and mapping.enabled
   limit 1;
  if TG_OP = 'DELETE' then
    raise exception 'reconciliation records are append-only control evidence';
  end if;

  if TG_OP = 'UPDATE' then
    if NEW.id is distinct from OLD.id
      or NEW.organization_id is distinct from OLD.organization_id
      or NEW.legal_entity_id is distinct from OLD.legal_entity_id
      or NEW.reconciliation_type is distinct from OLD.reconciliation_type
      or NEW.period_start is distinct from OLD.period_start
      or NEW.period_end is distinct from OLD.period_end
      or NEW.source_control_total_cents is distinct from OLD.source_control_total_cents
      or NEW.ledger_control_total_cents is distinct from OLD.ledger_control_total_cents
      or NEW.evidence_document_id is distinct from OLD.evidence_document_id
      or NEW.settlement_statement_id is distinct from OLD.settlement_statement_id
      or NEW.created_at is distinct from OLD.created_at
    then
      raise exception 'reconciliation control evidence is immutable';
    end if;

    if OLD.status = 'exception' and NEW.status = 'approved_exception' then
      disposition_transition := true;
    elsif NEW.status is distinct from OLD.status
      or NEW.approved_by is distinct from OLD.approved_by
      or NEW.approved_exception_reason is distinct from OLD.approved_exception_reason
      or NEW.approved_exception_at is distinct from OLD.approved_exception_at
    then
      raise exception 'reconciliation status and disposition metadata are immutable except exception-to-approved-exception disposition';
    end if;
  elsif TG_OP = 'INSERT' then
    disposition_transition := true;
  end if;

  if NEW.status = 'approved_exception' and disposition_transition then
    if nullif(btrim(coalesce(NEW.approved_exception_reason, '')), '') is null
      or NEW.approved_by is null
      or NEW.approved_exception_at is null
    then
      raise exception 'approved reconciliation exception dispositions require reason, actor, and timestamp';
    end if;
    if actor_lane is distinct from 'migration' then
      if public.app_actor_type() <> 'management' then
        raise exception 'approved reconciliation exception dispositions require management actor context';
      end if;
      if public.app_current_user_id() is null or NEW.approved_by is distinct from public.app_current_user_id() then
        raise exception 'approved reconciliation exception disposition actor must match authenticated user context';
      end if;
    end if;
  end if;

  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end;
$$;

drop trigger if exists reconciliation_exception_disposition_enforcement on reconciliation_records;
create trigger reconciliation_exception_disposition_enforcement
before insert or update or delete on reconciliation_records
for each row execute function public.enforce_reconciliation_exception_disposition();
