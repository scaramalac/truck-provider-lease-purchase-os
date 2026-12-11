select set_config('app.actor_type','system',true);

create table if not exists equipment_market_valuations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  equipment_unit_id uuid,
  valuation_date date not null,
  fair_market_value_cents bigint not null check (fair_market_value_cents >= 0),
  comparable_equipment_description text not null,
  mileage integer not null check (mileage >= 0),
  condition_summary text not null,
  specifications_summary text not null,
  valuation_source text not null,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  unique (id, organization_id)
);

create table if not exists equipment_acquisition_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  equipment_unit_id uuid,
  market_valuation_id uuid not null,
  acquisition_date date not null,
  auction_source text not null,
  fair_market_value_cents bigint not null check (fair_market_value_cents >= 0),
  auction_discount_percent numeric(7,4) not null check (auction_discount_percent >= 0 and auction_discount_percent <= 100),
  auction_purchase_price_cents bigint not null check (auction_purchase_price_cents >= 0),
  auction_buyer_fees_cents bigint not null default 0 check (auction_buyer_fees_cents >= 0),
  transportation_cents bigint not null default 0 check (transportation_cents >= 0),
  inspection_certification_cents bigint not null default 0 check (inspection_certification_cents >= 0),
  reconditioning_repairs_cents bigint not null default 0 check (reconditioning_repairs_cents >= 0),
  taxes_title_cents bigint not null default 0 check (taxes_title_cents >= 0),
  inventory_holding_cents bigint not null default 0 check (inventory_holding_cents >= 0),
  depreciation_before_placement_cents bigint not null default 0 check (depreciation_before_placement_cents >= 0),
  total_landed_cost_cents bigint not null check (total_landed_cost_cents >= 0),
  status text not null default 'inventory' check (status in ('inventory','inspection','reconditioning','ready_for_placement','placed','sold','repossessed','disposed','cancelled')),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (market_valuation_id, organization_id) references equipment_market_valuations(id, organization_id),
  unique (id, organization_id),
  check (total_landed_cost_cents = auction_purchase_price_cents + auction_buyer_fees_cents + transportation_cents + inspection_certification_cents + reconditioning_repairs_cents + taxes_title_cents + inventory_holding_cents + depreciation_before_placement_cents)
);

alter table purchase_schedules
  add column if not exists equipment_acquisition_record_id uuid,
  add column if not exists financing_provider_entity_id uuid,
  add column if not exists effective_annual_rate_equivalent_bps integer check (effective_annual_rate_equivalent_bps is null or effective_annual_rate_equivalent_bps >= 0),
  add column if not exists financing_disclosure_status text not null default 'counsel_review_required' check (financing_disclosure_status in ('counsel_review_required','management_counsel_approved','rejected')),
  add column if not exists contractor_payment_continuation_permitted boolean not null default true,
  add column if not exists related_party_disclosure_required boolean not null default true,
  add column if not exists in_house_financing boolean not null default false;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='purchase_schedules_acquisition_fk') then
    alter table purchase_schedules
      add constraint purchase_schedules_acquisition_fk
      foreign key (equipment_acquisition_record_id, organization_id) references equipment_acquisition_records(id, organization_id);
  end if;
  if not exists (select 1 from pg_constraint where conname='purchase_schedules_financing_provider_fk') then
    alter table purchase_schedules
      add constraint purchase_schedules_financing_provider_fk
      foreign key (financing_provider_entity_id, organization_id) references legal_entities(id, organization_id);
  end if;
end $$;

create table if not exists equipment_financing_delinquency_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  purchase_schedule_id uuid not null,
  purchase_schedule_installment_id uuid,
  event_type text not null check (event_type in ('delinquent','cured','default_notice','default','repossession_review','redemption_period','reinstated')),
  event_date date not null,
  amount_due_cents bigint not null default 0 check (amount_due_cents >= 0),
  days_past_due integer not null default 0 check (days_past_due >= 0),
  cure_deadline date,
  status text not null default 'open' check (status in ('open','cured','defaulted','closed','void')),
  notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id),
  foreign key (purchase_schedule_installment_id, organization_id) references purchase_schedule_installments(id, organization_id),
  unique (id, organization_id)
);

create table if not exists equipment_credit_loss_assessments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  purchase_schedule_id uuid,
  assessment_date date not null,
  outstanding_principal_cents bigint not null check (outstanding_principal_cents >= 0),
  expected_credit_loss_cents bigint not null check (expected_credit_loss_cents >= 0),
  probability_of_default_percent numeric(7,4) not null check (probability_of_default_percent >= 0 and probability_of_default_percent <= 100),
  loss_given_default_percent numeric(7,4) not null check (loss_given_default_percent >= 0 and loss_given_default_percent <= 100),
  methodology text not null,
  accounting_approval_status text not null default 'accounting_review_required' check (accounting_approval_status in ('accounting_review_required','approved_for_modeling','approved_for_operational_reporting','rejected')),
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id),
  unique (id, organization_id)
);

create table if not exists equipment_repossession_recovery_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  purchase_schedule_id uuid not null,
  equipment_acquisition_record_id uuid,
  event_type text not null check (event_type in ('legal_review','notice','repossession','redemption','inventory_recovery','reconditioning','disposition','deficiency','surplus','closed')),
  event_date date not null,
  cost_cents bigint not null default 0 check (cost_cents >= 0),
  recovery_value_cents bigint not null default 0 check (recovery_value_cents >= 0),
  outstanding_balance_cents bigint not null default 0 check (outstanding_balance_cents >= 0),
  surplus_cents bigint not null default 0 check (surplus_cents >= 0),
  deficiency_cents bigint not null default 0 check (deficiency_cents >= 0),
  status text not null default 'open' check (status in ('open','completed','blocked_legal_review','cancelled')),
  legal_review_status text not null default 'counsel_review_required' check (legal_review_status in ('counsel_review_required','approved','rejected')),
  notes text,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id),
  foreign key (equipment_acquisition_record_id, organization_id) references equipment_acquisition_records(id, organization_id),
  unique (id, organization_id),
  check (cost_cents = 0 or legal_review_status = 'approved' or synthetic = true)
);

create table if not exists equipment_financing_portfolio_snapshots (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  snapshot_month date not null,
  initial_acquisition_capital_cents bigint not null check (initial_acquisition_capital_cents >= 0),
  capital_deployed_cents bigint not null check (capital_deployed_cents >= 0),
  inventory_units integer not null check (inventory_units >= 0),
  outstanding_principal_cents bigint not null check (outstanding_principal_cents >= 0),
  installment_collections_cents bigint not null check (installment_collections_cents >= 0),
  principal_recovered_cents bigint not null check (principal_recovered_cents >= 0),
  financing_income_collected_cents bigint not null check (financing_income_collected_cents >= 0),
  accounts_receivable_cents bigint not null check (accounts_receivable_cents >= 0),
  delinquent_amount_cents bigint not null default 0 check (delinquent_amount_cents >= 0),
  expected_credit_loss_cents bigint not null default 0 check (expected_credit_loss_cents >= 0),
  repossession_recovery_cost_cents bigint not null default 0 check (repossession_recovery_cost_cents >= 0),
  cost_of_capital_cents bigint not null default 0 check (cost_of_capital_cents >= 0),
  operating_cash_flow_cents bigint not null,
  net_operating_profit_cents bigint not null,
  available_capital_cents bigint not null,
  active_financed_units integer not null default 0 check (active_financed_units >= 0),
  assumptions jsonb not null,
  assumptions_hash text not null,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, snapshot_month, assumptions_hash),
  unique (id, organization_id),
  check (jsonb_typeof(assumptions) = 'object')
);

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'equipment_market_valuations','equipment_acquisition_records','equipment_financing_delinquency_events',
    'equipment_credit_loss_assessments','equipment_repossession_recovery_events','equipment_financing_portfolio_snapshots'
  ] loop
    execute format('alter table %I enable row level security', table_name);
    execute format('alter table %I force row level security', table_name);
    execute format('create policy tenant_isolation on %I using (app_actor_type() = ''system'' or organization_id = app_current_organization_id()) with check (app_actor_type() = ''system'' or organization_id = app_current_organization_id())', table_name);
  end loop;
end $$;

do $$
declare
  entity record;
  account record;
begin
  for entity in select organization_id,id from legal_entities loop
    for account in select * from (values
      ('1300','Equipment inventory','asset','debit'),
      ('1310','Equipment financing receivable','asset','debit'),
      ('4300','Equipment sale revenue','revenue','credit'),
      ('4310','Equipment financing income','revenue','credit'),
      ('6300','Equipment expected credit loss expense','expense','debit'),
      ('6310','Equipment repossession and recovery expense','expense','debit'),
      ('6320','Equipment cost of capital expense','expense','debit')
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

create index if not exists equipment_acquisition_records_org_status_idx on equipment_acquisition_records(organization_id,status,acquisition_date);
create index if not exists equipment_financing_delinquency_schedule_idx on equipment_financing_delinquency_events(organization_id,purchase_schedule_id,event_date);
create index if not exists equipment_financing_portfolio_month_idx on equipment_financing_portfolio_snapshots(organization_id,snapshot_month);
