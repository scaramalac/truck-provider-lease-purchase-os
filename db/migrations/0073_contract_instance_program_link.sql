alter table contract_instances
  add column program_option_id uuid,
  add constraint contract_instances_program_option_fk
    foreign key (program_option_id, organization_id) references program_options(id, organization_id);
