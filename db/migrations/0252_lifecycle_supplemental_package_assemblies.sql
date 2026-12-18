select set_config('app.actor_type','system',true);

alter table contract_package_assemblies
  add column if not exists package_kind text;

update contract_package_assemblies
   set package_kind = case
     when manifest->>'package_type' = 'lifecycle_triggered_supplemental_synthetic_contract_package' then 'lifecycle_supplement'
     else 'initial_transaction'
   end
 where package_kind is null;

alter table contract_package_assemblies
  alter column package_kind set not null;

alter table contract_package_assemblies
  drop constraint if exists contract_package_assemblies_package_kind_check;
alter table contract_package_assemblies
  add constraint contract_package_assemblies_package_kind_check
  check (package_kind in ('initial_transaction','lifecycle_supplement'));

drop index if exists contract_package_assemblies_one_per_transaction_input_idx;

create unique index if not exists contract_package_assemblies_initial_per_transaction_input_idx
  on contract_package_assemblies (organization_id, contract_instance_id, transaction_input_id)
  where transaction_input_id is not null and package_kind = 'initial_transaction';

create unique index if not exists contract_generated_documents_one_per_contract_slug_idx
  on contract_generated_documents (organization_id, contract_instance_id, slug);
