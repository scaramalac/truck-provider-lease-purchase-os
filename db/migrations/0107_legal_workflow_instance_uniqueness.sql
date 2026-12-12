-- Allow one deterministic legal workflow instance per contractor/version even
-- before a contract instance exists, while preserving contract-specific uniqueness.

alter table legal_workflow_instances
  drop constraint if exists legal_workflow_instances_organization_id_contractor_id_contract_ins_key;

alter table legal_workflow_instances
  add column if not exists contract_instance_key uuid generated always as (coalesce(contract_instance_id, '00000000-0000-0000-0000-000000000000'::uuid)) stored;

create unique index if not exists legal_workflow_instances_deterministic_unique
  on legal_workflow_instances(organization_id, contractor_id, contract_instance_key, workflow_version_id);
