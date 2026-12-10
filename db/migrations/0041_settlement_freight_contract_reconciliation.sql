-- Freight-source settlement reconciliation and exact program linkage.

alter table contract_instances
  add column if not exists program_option_code text check (program_option_code is null or program_option_code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'));

alter table settlement_statements
  add column if not exists delivery_documents_submitted_at date,
  add column if not exists source_linehaul_control_cents bigint,
  add column if not exists source_accessorial_control_cents bigint;

create table if not exists freight_transactions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  contract_instance_id uuid,
  settlement_statement_id uuid,
  provider text not null default 'synthetic',
  external_record_id text not null,
  revision_identifier text not null default 'original',
  freight_date date not null,
  linehaul_cents bigint not null check (linehaul_cents >= 0),
  accessorial_cents bigint not null default 0 check (accessorial_cents >= 0),
  loaded_miles numeric(12,2),
  empty_miles numeric(12,2),
  delivery_documents_submitted_at date,
  status text not null default 'imported_needs_review' check (status in ('imported_needs_review','approved_for_settlement','settled','void')),
  voided_by_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (settlement_statement_id, organization_id) references settlement_statements(id, organization_id),
  foreign key (voided_by_id, organization_id) references freight_transactions(id, organization_id),
  unique (organization_id, provider, contractor_id, external_record_id, revision_identifier),
  unique (id, organization_id),
  check (status <> 'void' or voided_by_id is not null)
);

create index if not exists freight_transactions_settlement_window
  on freight_transactions(organization_id,contractor_id,freight_date,status);

alter table settlement_lines
  add column if not exists freight_transaction_id uuid;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='settlement_lines_freight_fk') then
    alter table settlement_lines
      add constraint settlement_lines_freight_fk
      foreign key (freight_transaction_id, organization_id) references freight_transactions(id, organization_id);
  end if;
end $$;

alter table freight_transactions enable row level security;
alter table freight_transactions force row level security;
create policy tenant_isolation on freight_transactions
  using (app_actor_type() = 'system' or organization_id = app_current_organization_id())
  with check (app_actor_type() = 'system' or organization_id = app_current_organization_id());

create policy freight_transactions_contractor_isolation on freight_transactions
  for select
  using (
    app_actor_type() <> 'contractor'
    or (organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id())
  );
