-- Database enforcement for consequential production activation boundaries.

create or replace function launch_gate_approved(p_organization_id uuid, p_code text)
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from launch_gate_approvals lga
    join launch_gates lg on lg.id = lga.launch_gate_id and lg.organization_id = lga.organization_id
    where lg.organization_id = p_organization_id
      and lg.code = p_code
      and lga.status = 'approved'
      and (lga.expires_at is null or lga.expires_at > now())
      and (lga.evidence_document_id is not null or lga.artifact_hash is not null)
  )
$$;

create or replace function enforce_contractor_activation_gate()
returns trigger
language plpgsql
as $$
begin
  if NEW.status = 'active' and NEW.synthetic = false and not launch_gate_approved(NEW.organization_id, 'production_enrollment') then
    raise exception 'production contractor activation blocked by launch gate';
  end if;
  return NEW;
end;
$$;

create trigger contractor_activation_launch_gate
before insert or update on contractors
for each row execute function enforce_contractor_activation_gate();

create or replace function enforce_escrow_launch_gate()
returns trigger
language plpgsql
as $$
begin
  if NEW.synthetic = false then
    if NEW.transaction_type in ('contribution','deposit') and not launch_gate_approved(NEW.organization_id, 'escrow_contributions') then
      raise exception 'production escrow contribution blocked by launch gate';
    end if;
    if NEW.transaction_type in ('authorized_deduction','maintenance_disbursement','refund','withdrawal') and not launch_gate_approved(NEW.organization_id, 'escrow_disbursements') then
      raise exception 'production escrow disbursement blocked by launch gate';
    end if;
  end if;
  return NEW;
end;
$$;

create trigger escrow_transactions_launch_gate
before insert on escrow_transactions
for each row execute function enforce_escrow_launch_gate();

alter table purchase_payment_events add column synthetic boolean not null default true;

create or replace function enforce_purchase_payment_gate()
returns trigger
language plpgsql
as $$
begin
  if NEW.synthetic = false and not launch_gate_approved(NEW.organization_id, 'bank_payments') then
    raise exception 'production purchase/bank payment recording blocked by launch gate';
  end if;
  return NEW;
end;
$$;

create trigger purchase_payment_events_launch_gate
before insert on purchase_payment_events
for each row execute function enforce_purchase_payment_gate();
