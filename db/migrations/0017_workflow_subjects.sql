-- Concrete workflow subjects avoid unenforced polymorphic references for foundation workflows.

alter table workflow_instances
  add column integration_import_batch_id uuid,
  add column launch_gate_id uuid;

alter table workflow_instances
  add constraint workflow_instances_integration_batch_fk
  foreign key (integration_import_batch_id, organization_id)
  references integration_import_batches(id, organization_id);

alter table workflow_instances
  add constraint workflow_instances_launch_gate_fk
  foreign key (launch_gate_id, organization_id)
  references launch_gates(id, organization_id);

alter table workflow_instances
  add constraint workflow_instances_single_foundation_subject
  check (integration_import_batch_id is null or launch_gate_id is null);

create index workflow_instances_integration_batch on workflow_instances(integration_import_batch_id);
create index workflow_instances_launch_gate on workflow_instances(launch_gate_id);
