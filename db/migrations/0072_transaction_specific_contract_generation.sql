-- Transaction-specific contract preparation inputs, immutable generated documents,
-- and template-version snapshots. Generated artifacts remain synthetic and non-executable.

alter table program_options
  add constraint program_options_id_organization_unique unique (id, organization_id);

create table contract_transaction_inputs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contract_instance_id uuid not null,
  contractor_id uuid not null,
  program_option_id uuid not null,
  tractor_equipment_unit_id uuid not null,
  trailer_equipment_unit_id uuid,
  field_dictionary_version text not null,
  payload jsonb not null,
  payload_hash text not null check (payload_hash ~ '^[0-9a-f]{64}$'),
  purchase_price_cents bigint not null check (purchase_price_cents >= 0),
  down_payment_cents bigint not null check (down_payment_cents >= 0),
  weekly_payment_cents bigint not null check (weekly_payment_cents > 0),
  payment_term_months integer not null check (payment_term_months in (12,18,24,30)),
  startup_deferral_weeks integer not null default 0 check (startup_deferral_weeks between 0 and 8),
  residual_amount_cents bigint not null default 0 check (residual_amount_cents >= 0),
  locked_at timestamptz,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (program_option_id, organization_id) references program_options(id, organization_id),
  foreign key (tractor_equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (trailer_equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  unique (organization_id, contract_instance_id),
  unique (id, organization_id),
  check (down_payment_cents <= purchase_price_cents),
  check (jsonb_typeof(payload) = 'object')
);

create or replace function prevent_locked_contract_transaction_input_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if OLD.locked_at is not null and TG_OP in ('UPDATE','DELETE') then
    if TG_OP = 'DELETE' then
      raise exception 'locked transaction input cannot be deleted';
    end if;
    if NEW.locked_at is not distinct from OLD.locked_at then
      raise exception 'locked transaction input is immutable';
    end if;
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create trigger contract_transaction_inputs_locked_immutable
before update or delete on contract_transaction_inputs
for each row execute function prevent_locked_contract_transaction_input_mutation();

create table contract_template_version_snapshots (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contract_instance_id uuid not null,
  template_id uuid not null,
  version_id uuid not null,
  document_identifier text not null,
  slug text not null,
  title text not null,
  version text not null,
  html_sha256 text not null check (html_sha256 ~ '^[0-9a-f]{64}$'),
  docx_sha256 text not null check (docx_sha256 ~ '^[0-9a-f]{64}$'),
  pdf_sha256 text check (pdf_sha256 is null or pdf_sha256 ~ '^[0-9a-f]{64}$'),
  captured_by uuid references users(id),
  captured_at timestamptz not null default now(),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (template_id, organization_id) references legal_document_templates(id, organization_id),
  foreign key (version_id, organization_id) references legal_document_versions(id, organization_id),
  unique (organization_id, contract_instance_id, template_id),
  unique (id, organization_id)
);

create trigger contract_template_version_snapshots_append_only
before update or delete on contract_template_version_snapshots
for each row execute function prevent_update_delete();

create table contract_generated_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contract_instance_id uuid not null,
  transaction_input_id uuid not null,
  template_snapshot_id uuid not null,
  package_assembly_id uuid,
  document_identifier text not null,
  slug text not null,
  title text not null,
  applicability_reason text not null,
  populated_sections jsonb not null,
  html_content text not null,
  html_sha256 text not null check (html_sha256 ~ '^[0-9a-f]{64}$'),
  docx_bytes bytea not null,
  docx_sha256 text not null check (docx_sha256 ~ '^[0-9a-f]{64}$'),
  pdf_bytes bytea not null,
  pdf_sha256 text not null check (pdf_sha256 ~ '^[0-9a-f]{64}$'),
  generated_by uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (transaction_input_id, organization_id) references contract_transaction_inputs(id, organization_id),
  foreign key (template_snapshot_id, organization_id) references contract_template_version_snapshots(id, organization_id),
  foreign key (package_assembly_id, organization_id) references contract_package_assemblies(id, organization_id),
  unique (organization_id, contract_instance_id, package_assembly_id, slug),
  unique (id, organization_id)
);

create or replace function prevent_generated_contract_document_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'generated contract documents are immutable; create a new package assembly';
end;
$$;

create trigger contract_generated_documents_immutable
before update or delete on contract_generated_documents
for each row execute function prevent_generated_contract_document_mutation();

do $$
declare table_name text;
begin
  foreach table_name in array array['contract_transaction_inputs','contract_template_version_snapshots','contract_generated_documents'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format(
      'create policy %I on %I for all using (organization_id::text = current_setting(''app.organization_id'', true) and current_setting(''app.actor_type'', true) in (''management'',''system'')) with check (organization_id::text = current_setting(''app.organization_id'', true) and current_setting(''app.actor_type'', true) in (''management'',''system''))',
      table_name || '_management_tenant_isolation', table_name
    );
    execute format(
      'create policy %I on %I for select using (current_setting(''app.actor_type'', true) = ''contractor'' and organization_id::text = current_setting(''app.organization_id'', true) and exists(select 1 from contract_instances ci where ci.id = %s.contract_instance_id and ci.organization_id = %s.organization_id and ci.contractor_id::text = current_setting(''app.contractor_id'', true)))',
      table_name || '_contractor_read', table_name, table_name, table_name
    );
  end loop;
end $$;
