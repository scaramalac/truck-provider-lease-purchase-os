-- Contract and settlement launch gates require evidence-backed approvals, not bare approval rows.

create or replace function enforce_contract_execution_gate()
returns trigger
language plpgsql
as $$
begin
  if NEW.status = 'executed' and NEW.synthetic = false then
    if NEW.counsel_approval_reference is null or NEW.executable = false then
      raise exception 'production contract execution blocked without counsel approval and executable package';
    end if;
    if not launch_gate_approved(NEW.organization_id, 'contract_execution') then
      raise exception 'production contract execution blocked by launch gate';
    end if;
  end if;
  return NEW;
end;
$$;

create or replace function enforce_settlement_posting_gate()
returns trigger
language plpgsql
as $$
begin
  if NEW.status = 'posted' and NEW.synthetic = false and not launch_gate_approved(NEW.organization_id, 'settlement_posting') then
    raise exception 'production settlement posting blocked by launch gate';
  end if;
  return NEW;
end;
$$;
