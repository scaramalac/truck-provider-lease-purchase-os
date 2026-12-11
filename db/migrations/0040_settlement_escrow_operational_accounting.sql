-- Phase 5 operational settlement, ledger, escrow, and reserve accounting controls.

alter table settlement_statements
  add column if not exists prepared_by uuid references users(id),
  add column if not exists posted_by uuid references users(id),
  add column if not exists posted_at timestamptz,
  add column if not exists payment_due_date date,
  add column if not exists final_settlement boolean not null default false,
  add column if not exists negative_handling text check (negative_handling in ('not_negative','carrier_receivable','deduct_future_settlement','requires_review')),
  add column if not exists journal_entry_id uuid;

alter table settlement_statements
  drop constraint if exists settlement_statements_status_check;
alter table settlement_statements
  add constraint settlement_statements_status_check
  check (status in ('draft','pending_review','approved','posted','corrected','void'));

do $$
begin
  if not exists (select 1 from pg_constraint where conname='settlement_statements_journal_fk') then
    alter table settlement_statements
      add constraint settlement_statements_journal_fk
      foreign key (journal_entry_id, organization_id) references journal_entries(id, organization_id);
  end if;
end $$;

alter table settlement_statements
  add constraint settlement_statements_separation_of_duties
  check (approved_by is null or prepared_by is null or approved_by is distinct from prepared_by);

alter table settlement_lines
  add column if not exists deduction_category text,
  add column if not exists contractual_basis text,
  add column if not exists authorized_by uuid references users(id),
  add column if not exists reversal_of_id uuid;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='settlement_lines_reversal_fk') then
    alter table settlement_lines
      add constraint settlement_lines_reversal_fk
      foreign key (reversal_of_id, organization_id) references settlement_lines(id, organization_id);
  end if;
end $$;

alter table settlement_lines
  add constraint settlement_lines_type_check
  check (line_type in (
    'linehaul_revenue','accessorial_pass_through','contractor_compensation',
    'tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge',
    'authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution',
    'adjustment_credit','adjustment_debit','reversal_credit','reversal_debit','final_settlement_adjustment'
  ));

create unique index if not exists settlement_lines_unique_source_reference
  on settlement_lines(organization_id,line_type,source_reference)
  where source_reference is not null;

create or replace function enforce_settlement_line_basis()
returns trigger
language plpgsql
as $$
begin
  if NEW.line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution') then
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

drop trigger if exists enforce_settlement_line_basis_trigger on settlement_lines;
create trigger enforce_settlement_line_basis_trigger
before insert or update on settlement_lines
for each row execute function enforce_settlement_line_basis();

create table if not exists treasury_rate_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  auction_date date not null,
  security_term text not null,
  yield_percent numeric(10,6) not null check (yield_percent >= 0),
  source_record_identifier text not null,
  source_url text not null,
  retrieval_date date not null,
  supporting_document_id uuid,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (supporting_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, source_record_identifier),
  unique (id, organization_id)
);

alter table escrow_interest_periods
  add column if not exists treasury_rate_record_id uuid,
  add column if not exists interest_cents bigint,
  add column if not exists principal_day_cents bigint,
  add column if not exists calculation_evidence jsonb not null default '{}'::jsonb;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='escrow_interest_periods_rate_fk') then
    alter table escrow_interest_periods
      add constraint escrow_interest_periods_rate_fk
      foreign key (treasury_rate_record_id, organization_id) references treasury_rate_records(id, organization_id);
  end if;
end $$;

create table if not exists escrow_daily_balances (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  escrow_account_id uuid not null,
  balance_date date not null,
  closing_principal_cents bigint not null,
  source_transaction_count integer not null default 0,
  calculation_version text not null default 'daily-closing-principal-v1',
  created_at timestamptz not null default now(),
  foreign key (escrow_account_id, organization_id) references escrow_accounts(id, organization_id),
  unique (organization_id, escrow_account_id, balance_date),
  unique (id, organization_id)
);

create trigger escrow_daily_balances_append_only before update or delete on escrow_daily_balances
for each row execute function prevent_update_delete();

alter table escrow_accounts
  add column if not exists termination_date date,
  add column if not exists internal_refund_due_date date,
  add column if not exists legal_refund_due_date date,
  add column if not exists refund_status text not null default 'not_applicable' check (refund_status in ('not_applicable','pending','paid','overdue','disputed')),
  add column if not exists final_accounting_document_id uuid;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='escrow_accounts_final_document_fk') then
    alter table escrow_accounts
      add constraint escrow_accounts_final_document_fk
      foreign key (final_accounting_document_id, organization_id) references document_objects(id, organization_id);
  end if;
end $$;

create table if not exists external_gl_mappings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  ledger_account_id uuid not null,
  provider text not null,
  environment text not null,
  external_account_code text not null,
  external_account_name text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (ledger_account_id, organization_id) references ledger_accounts(id, organization_id),
  unique (organization_id,provider,environment,external_account_code),
  unique (id, organization_id)
);

do $$
declare table_name text;
begin
  foreach table_name in array array['treasury_rate_records','escrow_daily_balances','external_gl_mappings'] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or organization_id = app_current_organization_id()) with check (app_actor_type() = ''system'' or organization_id = app_current_organization_id())', table_name);
  end loop;
end $$;
