select set_config('app.actor_type','system',true);

do $$
declare
  entity record;
begin
  for entity in select organization_id,id from legal_entities loop
    insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance)
    values(entity.organization_id,entity.id,'5200','Equipment cost of sales','expense','debit')
    on conflict(organization_id,legal_entity_id,code) do nothing;
    insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name)
    select entity.organization_id,ca.id,entity.id,'Equipment cost of sales'
      from chart_of_accounts ca
     where ca.organization_id=entity.organization_id and ca.legal_entity_id=entity.id and ca.code='5200'
    on conflict do nothing;
  end loop;
end $$;
