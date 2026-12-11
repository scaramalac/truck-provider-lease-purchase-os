-- Settlement and ledger support for configurable IFTA administration and gated
-- supplemental insurance charges. Insurance premiums remain clearing amounts until
-- insurer/counsel-approved allocation exists; they are not automatically carrier profit.

alter table settlement_lines drop constraint if exists settlement_lines_type_check;
alter table settlement_lines
  add constraint settlement_lines_type_check
  check (line_type in (
    'linehaul_revenue','accessorial_pass_through','contractor_compensation',
    'tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge',
    'ifta_administration_charge','supplemental_insurance_charge',
    'authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution',
    'adjustment_credit','adjustment_debit','reversal_credit','reversal_debit','final_settlement_adjustment'
  ));

create or replace function enforce_settlement_line_basis()
returns trigger
language plpgsql
as $$
begin
  if NEW.line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution') then
    if NEW.amount_cents >= 0 then
      raise exception 'deduction and reserve contribution lines must be negative amounts';
    end if;
    if nullif(btrim(coalesce(NEW.contractual_basis,'')), '') is null then
      raise exception 'deduction and reserve contribution lines require documented contractual or legal basis';
    end if;
  end if;
  if NEW.line_type in ('linehaul_revenue','accessorial_pass_through','contractor_compensation','adjustment_credit','reversal_credit') and NEW.amount_cents < 0 then
    raise exception 'credit and revenue lines must not be negative';
  end if;
  if NEW.line_type in ('adjustment_debit','reversal_debit') and NEW.amount_cents > 0 then
    raise exception 'debit adjustment lines must not be positive';
  end if;
  return NEW;
end;
$$;

do $$
declare
  entity record;
  account record;
begin
  for entity in select organization_id,id from legal_entities loop
    for account in select * from (values
      ('4100','IFTA administration revenue','revenue','credit'),
      ('2210','Supplemental insurance clearing','liability','credit')
    ) as rows(code,name,account_type,normal_balance) loop
      insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance)
      values(entity.organization_id,entity.id,account.code,account.name,account.account_type,account.normal_balance)
      on conflict(organization_id,legal_entity_id,code) do nothing;
      insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name)
      select entity.organization_id,ca.id,entity.id,account.name
        from chart_of_accounts ca
       where ca.organization_id=entity.organization_id and ca.legal_entity_id=entity.id and ca.code=account.code
      on conflict do nothing;
    end loop;
  end loop;
end $$;
