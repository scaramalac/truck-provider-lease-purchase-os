-- Explicit synthetic-data markers and database-backed blockers for purchase/title workflows.

alter table purchase_schedules add column if not exists synthetic boolean not null default true;
alter table purchase_schedule_installments add column if not exists synthetic boolean not null default true;
alter table title_transfer_events add column if not exists synthetic boolean not null default true;

create or replace function enforce_purchase_schedule_activation_gate()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if NEW.status = 'active' then
    if NEW.transaction_structure = 'counsel_unresolved' or NEW.legal_characterization_status <> 'counsel_approved' then
      raise exception 'purchase schedule activation blocked: transaction characterization requires counsel approval';
    end if;
    if NEW.synthetic = false and not launch_gate_approved(NEW.organization_id, 'contract_execution') then
      raise exception 'production purchase schedule activation blocked by contract execution launch gate';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists purchase_schedule_activation_gate on purchase_schedules;
create trigger purchase_schedule_activation_gate
before insert or update on purchase_schedules
for each row execute function enforce_purchase_schedule_activation_gate();

create or replace function enforce_title_transfer_gate()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if NEW.synthetic = false and not launch_gate_approved(NEW.organization_id, 'title_transfer') then
    raise exception 'production title-transfer workflow blocked by launch gate';
  end if;
  return NEW;
end;
$$;

drop trigger if exists title_transfer_events_launch_gate on title_transfer_events;
create trigger title_transfer_events_launch_gate
before insert on title_transfer_events
for each row execute function enforce_title_transfer_gate();
