-- Correct purchase-schedule activation controls so synthetic simulations can run without
-- representing counsel approval, while production activation still requires both a counsel-approved
-- legal characterization and the contract-execution launch gate.

create or replace function enforce_purchase_schedule_activation_gate()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if NEW.status = 'active' and NEW.synthetic = false then
    if NEW.transaction_structure = 'counsel_unresolved'
       or NEW.legal_characterization_status not in ('true_lease_approved','purchase_option_lease_approved','secured_financing_approved') then
      raise exception 'purchase schedule activation blocked: transaction characterization requires counsel approval';
    end if;
    if not launch_gate_approved(NEW.organization_id, 'contract_execution') then
      raise exception 'production purchase schedule activation blocked by contract execution launch gate';
    end if;
  end if;
  return NEW;
end;
$$;
