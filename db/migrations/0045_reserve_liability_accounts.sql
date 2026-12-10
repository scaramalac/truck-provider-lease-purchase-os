-- Separate contractor-owned reserve liabilities in the chart of accounts.

do $$
declare
  entity record;
  account record;
begin
  for entity in select organization_id,id from legal_entities loop
    for account in select * from (values
      ('2120','Maintenance reserve liability'),
      ('2130','Tire reserve liability')
    ) as rows(code,name) loop
      insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance)
      values(entity.organization_id,entity.id,account.code,account.name,'liability','credit')
      on conflict(organization_id,legal_entity_id,code) do nothing;
      insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name)
      select entity.organization_id,ca.id,entity.id,account.name
        from chart_of_accounts ca
       where ca.organization_id=entity.organization_id and ca.legal_entity_id=entity.id and ca.code=account.code
      on conflict do nothing;
    end loop;
  end loop;
end $$;
