-- Launch-gate approvals are consequential governance evidence. A single active
-- approver/domain identity must not be able to accumulate multiple approval rows
-- for the same gate through direct SQL or a raced application submission.
-- Expired approvals remain reusable so governed re-approval can proceed after
-- the approved evidence window ends.

create or replace function enforce_launch_gate_approval_identity()
returns trigger
language plpgsql
as $$
declare
  conflicting_id uuid;
begin
  if NEW.approver_user_id is null or NEW.status not in ('approved','approved_with_conditions') then
    return NEW;
  end if;

  perform 1
    from launch_gates
   where id = NEW.launch_gate_id
     and organization_id = NEW.organization_id
     for update;
  if not found then
    raise exception 'launch gate approval parent not found';
  end if;

  select id into conflicting_id
    from launch_gate_approvals
   where organization_id = NEW.organization_id
     and launch_gate_id = NEW.launch_gate_id
     and approver_user_id = NEW.approver_user_id
     and approver_role = NEW.approver_role
     and status in ('approved','approved_with_conditions')
     and (expires_at is null or expires_at > now())
     and id <> NEW.id
   limit 1;

  if conflicting_id is not null then
    raise exception 'duplicate active launch gate approval identity for approver role';
  end if;
  return NEW;
end;
$$;

drop trigger if exists launch_gate_approval_identity on launch_gate_approvals;
create trigger launch_gate_approval_identity
before insert or update on launch_gate_approvals
for each row execute function enforce_launch_gate_approval_identity();
