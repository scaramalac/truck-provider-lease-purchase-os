-- Protected settlement floor waterfall, append-only deferral carryforward ledger,
-- and closure of the prohibited security-escrow deduction/account typing path.

-- ---------- statement-level machine evidence ----------
alter table settlement_statements
  add column if not exists protected_floor_applied boolean not null default false,
  add column if not exists protected_floor_cents bigint not null default 0,
  add column if not exists cash_before_recoupment_cents bigint,
  add column if not exists protected_floor_recoupment_cap_cents bigint not null default 0,
  add column if not exists protected_floor_waterfall_proof jsonb not null default '[]'::jsonb;

alter table settlement_statements
  drop constraint if exists settlement_statements_protected_floor_evidence_check;
alter table settlement_statements
  add constraint settlement_statements_protected_floor_evidence_check
  check (
    protected_floor_cents >= 0
    and protected_floor_recoupment_cap_cents >= 0
    and jsonb_typeof(protected_floor_waterfall_proof) = 'array'
    and (protected_floor_applied = false or cash_before_recoupment_cents is not null)
  );

alter table settlement_lines
  add column if not exists floor_deferral_id uuid,
  add column if not exists waterfall_tier text;

alter table settlement_lines
  drop constraint if exists settlement_lines_waterfall_tier_check;
alter table settlement_lines
  add constraint settlement_lines_waterfall_tier_check
  check (waterfall_tier is null or waterfall_tier in ('variable_operating_usage','equipment_payment_pass_through','trailer_program_rent','fixed_contract_deductions','ancillary_optional_services','taxes_and_filings','mileage_based_reserves','chargebacks_and_other_debits','protected_floor_recoupment'));

-- ---------- append-only protected-floor deferral facts ----------
create table settlement_floor_deferrals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  origin_settlement_statement_id uuid not null,
  origin_settlement_line_id uuid,
  source_line_type text not null,
  waterfall_tier text not null check (waterfall_tier in ('variable_operating_usage','equipment_payment_pass_through','trailer_program_rent','fixed_contract_deductions','ancillary_optional_services','taxes_and_filings','mileage_based_reserves','chargebacks_and_other_debits')),
  protection_class text not null default 'carrier_controlled_market_driven' check (protection_class in ('carrier_controlled_market_driven')),
  dispute_status text not null default 'not_disputed' check (dispute_status in ('not_disputed','disputed_frozen','finally_determined')),
  description text not null,
  contractual_basis text not null,
  supporting_document_id uuid,
  amount_cents bigint not null check (amount_cents > 0),
  source_reference text not null,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (origin_settlement_statement_id, organization_id) references settlement_statements(id, organization_id),
  foreign key (origin_settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  foreign key (supporting_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, source_reference),
  unique (id, organization_id)
);

create index settlement_floor_deferrals_contractor_idx
  on settlement_floor_deferrals(organization_id, contractor_id, created_at, id);
create index settlement_floor_deferrals_origin_statement_idx
  on settlement_floor_deferrals(organization_id, origin_settlement_statement_id);

alter table settlement_lines
  drop constraint if exists settlement_lines_floor_deferral_fk;
alter table settlement_lines
  add constraint settlement_lines_floor_deferral_fk
  foreign key (floor_deferral_id, organization_id)
  references settlement_floor_deferrals(id, organization_id);

create table settlement_floor_deferral_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  settlement_floor_deferral_id uuid not null,
  settlement_statement_id uuid,
  settlement_line_id uuid,
  event_type text not null check (event_type in ('recoupment','waiver','recoupment_reversal','deferral_cancellation')),
  amount_cents bigint not null check (amount_cents > 0),
  reason text,
  source_reference text not null,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (settlement_floor_deferral_id, organization_id) references settlement_floor_deferrals(id, organization_id),
  foreign key (settlement_statement_id, organization_id) references settlement_statements(id, organization_id),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  unique (organization_id, source_reference),
  unique (id, organization_id),
  check ((event_type = 'recoupment') = (settlement_statement_id is not null and settlement_line_id is not null)),
  check (event_type = 'recoupment' or reason is not null)
);

create index settlement_floor_deferral_events_deferral_idx
  on settlement_floor_deferral_events(organization_id, settlement_floor_deferral_id, created_at, id);
create index settlement_floor_deferral_events_statement_idx
  on settlement_floor_deferral_events(organization_id, settlement_statement_id)
  where settlement_statement_id is not null;

create or replace function validate_settlement_floor_deferral()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  statement_row record;
  line_row record;
  expected_waterfall_tier text;
begin
  if TG_OP = 'UPDATE' then
    raise exception 'protected-floor deferral facts are append-only';
  end if;
  if nullif(btrim(NEW.description), '') is null or nullif(btrim(NEW.contractual_basis), '') is null then
    raise exception 'protected-floor deferrals require description and documented contractual basis';
  end if;
  if NEW.source_line_type not in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','adjustment_debit','maintenance_reserve_contribution','tire_reserve_contribution') then
    raise exception 'protected-floor deferral source line type is not a deferrable settlement deduction type';
  end if;
  if NEW.source_line_type in ('tractor_payment','maintenance_reserve_contribution','tire_reserve_contribution') then
    raise exception 'independent-lessor and reserve amounts must not become protected-floor carryforward debt';
  end if;
  expected_waterfall_tier := case NEW.source_line_type
    when 'fuel_administration_charge' then 'variable_operating_usage'
    when 'tractor_payment' then 'equipment_payment_pass_through'
    when 'trailer_rental' then 'trailer_program_rent'
    when 'eld_charge' then 'fixed_contract_deductions'
    when 'insurance_charge' then 'fixed_contract_deductions'
    when 'supplemental_insurance_charge' then 'fixed_contract_deductions'
    when 'ancillary_service_charge' then 'ancillary_optional_services'
    when 'irp_charge' then 'taxes_and_filings'
    when 'ifta_administration_charge' then 'taxes_and_filings'
    when 'maintenance_reserve_contribution' then 'mileage_based_reserves'
    when 'tire_reserve_contribution' then 'mileage_based_reserves'
    when 'authorized_deduction' then 'chargebacks_and_other_debits'
    when 'adjustment_debit' then 'chargebacks_and_other_debits'
    else null
  end;
  if expected_waterfall_tier is null or NEW.waterfall_tier is distinct from expected_waterfall_tier then
    raise exception 'protected-floor deferral waterfall tier does not match canonical P0-6 deduction ordering';
  end if;
  select ss.contractor_id, ss.id
    into statement_row
    from settlement_statements ss
   where ss.organization_id=NEW.organization_id
     and ss.id=NEW.origin_settlement_statement_id;
  if not found or statement_row.contractor_id is distinct from NEW.contractor_id then
    raise exception 'protected-floor deferral origin statement lineage mismatch';
  end if;
  if NEW.origin_settlement_line_id is not null then
    select sl.settlement_statement_id, sl.line_type
      into line_row
      from settlement_lines sl
     where sl.organization_id=NEW.organization_id
       and sl.id=NEW.origin_settlement_line_id;
    if not found or line_row.settlement_statement_id is distinct from NEW.origin_settlement_statement_id or line_row.line_type is distinct from NEW.source_line_type then
      raise exception 'protected-floor deferral origin line lineage mismatch';
    end if;
  end if;
  return NEW;
end;
$$;

create trigger validate_settlement_floor_deferral_trigger
before insert or update on settlement_floor_deferrals
for each row execute function validate_settlement_floor_deferral();
create trigger settlement_floor_deferrals_append_only
before update or delete on settlement_floor_deferrals
for each row execute function prevent_update_delete();

create or replace function validate_settlement_floor_deferral_event()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  deferral_row record;
  statement_row record;
  line_row record;
  recoupment_net_cents bigint;
  reduction_net_cents bigint;
  new_reduction_cents bigint;
  statement_recoupment_cents bigint;
  positive_above_floor_cents bigint;
  weekly_cap_cents bigint;
begin
  if TG_OP = 'UPDATE' then
    raise exception 'protected-floor deferral events are append-only';
  end if;
  select d.id,d.contractor_id,d.amount_cents,d.origin_settlement_statement_id,d.dispute_status
    into deferral_row
    from settlement_floor_deferrals d
   where d.organization_id=NEW.organization_id
     and d.id=NEW.settlement_floor_deferral_id;
  if not found or deferral_row.contractor_id is distinct from NEW.contractor_id then
    raise exception 'protected-floor deferral event lineage mismatch';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('settlement-floor-deferral:' || NEW.settlement_floor_deferral_id::text, 241));

  select coalesce(sum(case when event_type='recoupment' then amount_cents when event_type='recoupment_reversal' then -amount_cents else 0 end),0),
         coalesce(sum(case when event_type in ('recoupment','waiver','deferral_cancellation') then amount_cents when event_type='recoupment_reversal' then -amount_cents else 0 end),0)
    into recoupment_net_cents,reduction_net_cents
    from settlement_floor_deferral_events
   where organization_id=NEW.organization_id
     and settlement_floor_deferral_id=NEW.settlement_floor_deferral_id;

  if NEW.event_type='recoupment_reversal' and recoupment_net_cents - NEW.amount_cents < 0 then
    raise exception 'protected-floor recoupment reversal exceeds net recoupment evidence';
  end if;
  new_reduction_cents := reduction_net_cents + case when NEW.event_type in ('recoupment','waiver','deferral_cancellation') then NEW.amount_cents else -NEW.amount_cents end;
  if new_reduction_cents < 0 or new_reduction_cents > deferral_row.amount_cents then
    raise exception 'protected-floor deferral events exceed the documented deferral balance';
  end if;

  if NEW.settlement_statement_id is not null then
    select ss.contractor_id,ss.protected_floor_applied,ss.protected_floor_cents,ss.cash_before_recoupment_cents
      into statement_row
      from settlement_statements ss
     where ss.organization_id=NEW.organization_id
       and ss.id=NEW.settlement_statement_id
     for update;
    if not found or statement_row.contractor_id is distinct from NEW.contractor_id then
      raise exception 'protected-floor deferral event settlement lineage mismatch';
    end if;
  end if;

  if NEW.event_type='recoupment' then
    if deferral_row.dispute_status='disputed_frozen' then
      raise exception 'disputed protected-floor deferral amounts remain frozen and must not be collected';
    end if;
    if deferral_row.origin_settlement_statement_id = NEW.settlement_statement_id then
      raise exception 'protected-floor deferral may be recouped only from a future settlement';
    end if;
    if statement_row.protected_floor_applied is not true then
      raise exception 'protected-floor recoupment requires a settlement week covered by the protected floor';
    end if;
    select sl.settlement_statement_id,sl.line_type,sl.amount_cents,sl.floor_deferral_id
      into line_row
      from settlement_lines sl
     where sl.organization_id=NEW.organization_id
       and sl.id=NEW.settlement_line_id;
    if not found
      or line_row.settlement_statement_id is distinct from NEW.settlement_statement_id
      or line_row.line_type <> 'protected_floor_recoupment'
      or line_row.amount_cents <> -NEW.amount_cents
      or line_row.floor_deferral_id is distinct from NEW.settlement_floor_deferral_id then
      raise exception 'protected-floor recoupment event must exactly match its settlement line';
    end if;
    positive_above_floor_cents := greatest(0, coalesce(statement_row.cash_before_recoupment_cents,0) - statement_row.protected_floor_cents);
    weekly_cap_cents := positive_above_floor_cents / 4;
    select coalesce(sum(amount_cents),0)
      into statement_recoupment_cents
      from settlement_floor_deferral_events
     where organization_id=NEW.organization_id
       and settlement_statement_id=NEW.settlement_statement_id
       and event_type='recoupment';
    if statement_recoupment_cents + NEW.amount_cents > weekly_cap_cents then
      raise exception 'protected-floor recoupment exceeds 25 percent of the positive amount above the weekly floor';
    end if;
  end if;
  return NEW;
end;
$$;

create trigger validate_settlement_floor_deferral_event_trigger
before insert or update on settlement_floor_deferral_events
for each row execute function validate_settlement_floor_deferral_event();
create trigger settlement_floor_deferral_events_append_only
before update or delete on settlement_floor_deferral_events
for each row execute function prevent_update_delete();

-- PostgreSQL 14 views evaluate as their owner. Preserve explicit actor predicates
-- in the derived ledger rather than relying on base-table RLS.
create or replace view settlement_floor_deferral_open_balances as
select d.organization_id,
       d.contractor_id,
       d.id settlement_floor_deferral_id,
       d.origin_settlement_statement_id,
       d.source_line_type,
       d.waterfall_tier,
       d.dispute_status,
       d.description,
       d.contractual_basis,
       d.amount_cents original_deferral_cents,
       coalesce(events.recouped_cents,0) recouped_cents,
       coalesce(events.waived_or_cancelled_cents,0) waived_or_cancelled_cents,
       d.amount_cents - coalesce(events.reduction_cents,0) amount_outstanding_cents,
       d.created_at
  from settlement_floor_deferrals d
  cross join lateral (
    select coalesce((
      select mapping.actor_class
        from public.runtime_actor_role_policy mapping
       where mapping.role_name = session_user
         and mapping.enabled
    ), 'anonymous') actor_class
  ) session_actor
  left join lateral (
    select sum(case when event_type='recoupment' then amount_cents when event_type='recoupment_reversal' then -amount_cents else 0 end) recouped_cents,
           sum(case when event_type in ('waiver','deferral_cancellation') then amount_cents else 0 end) waived_or_cancelled_cents,
           sum(case when event_type in ('recoupment','waiver','deferral_cancellation') then amount_cents when event_type='recoupment_reversal' then -amount_cents else 0 end) reduction_cents
      from settlement_floor_deferral_events event_row
     where event_row.organization_id=d.organization_id
       and event_row.settlement_floor_deferral_id=d.id
  ) events on true
 where session_actor.actor_class='system'
    or (session_actor.actor_class='management' and d.organization_id=public.app_current_organization_id())
    or (session_actor.actor_class='contractor' and d.organization_id=public.app_current_organization_id() and d.contractor_id=public.app_current_contractor_id());

-- ---------- close prohibited security-escrow typing ----------
alter table settlement_lines drop constraint if exists settlement_lines_type_check;
update settlement_lines
   set line_type='legacy_security_escrow_contribution',
       deduction_category='legacy_security_escrow_contribution'
 where line_type='escrow_contribution';

alter table settlement_lines
  add constraint settlement_lines_type_check
  check (line_type in (
    'linehaul_revenue','accessorial_pass_through','contractor_compensation',
    'tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge',
    'ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge',
    'authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','legacy_security_escrow_contribution',
    'protected_floor_recoupment',
    'adjustment_credit','adjustment_debit','reversal_credit','reversal_debit','final_settlement_adjustment',
    'purchase_credit_accrual','purchase_credit_forfeiture','purchase_credit_application'
  ));

create or replace function enforce_settlement_line_basis()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  expected_waterfall_tier text;
begin
  if NEW.line_type in ('legacy_security_escrow_contribution','escrow_contribution') then
    raise exception 'security escrow deductions are prohibited by ratified program canon';
  end if;
  if NEW.line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','adjustment_debit','maintenance_reserve_contribution','tire_reserve_contribution','protected_floor_recoupment','purchase_credit_forfeiture') then
    if NEW.amount_cents >= 0 then
      raise exception 'deduction, reserve contribution, protected-floor recoupment, and purchase-credit forfeiture lines must be negative amounts';
    end if;
    if nullif(btrim(coalesce(NEW.contractual_basis,'')), '') is null then
      raise exception 'deduction, reserve contribution, protected-floor recoupment, and purchase-credit forfeiture lines require documented contractual or legal basis';
    end if;
  end if;
  if NEW.line_type = 'protected_floor_recoupment' and NEW.floor_deferral_id is null then
    raise exception 'protected-floor recoupment lines require exact deferral lineage';
  end if;
  if NEW.line_type = 'purchase_credit_application' and NEW.amount_cents <= 0 then
    raise exception 'purchase-credit application lines must be positive exact credit amounts';
  end if;
  if NEW.line_type = 'purchase_credit_accrual' and NEW.amount_cents <= 0 then
    raise exception 'purchase-credit accrual lines must be positive exact credit amounts';
  end if;
  if NEW.line_type = 'ancillary_service_charge' and NEW.ancillary_service_charge_event_id is null then
    raise exception 'ancillary service settlement lines require a linked charge event';
  end if;
  if NEW.line_type in ('linehaul_revenue','accessorial_pass_through','contractor_compensation','adjustment_credit','reversal_credit') and NEW.amount_cents < 0 then
    raise exception 'credit and revenue lines must not be negative';
  end if;
  if NEW.line_type in ('adjustment_debit','reversal_debit') and NEW.amount_cents > 0 then
    raise exception 'debit adjustment lines must not be positive';
  end if;

  expected_waterfall_tier := case NEW.line_type
    when 'fuel_administration_charge' then 'variable_operating_usage'
    when 'tractor_payment' then 'equipment_payment_pass_through'
    when 'trailer_rental' then 'trailer_program_rent'
    when 'eld_charge' then 'fixed_contract_deductions'
    when 'insurance_charge' then 'fixed_contract_deductions'
    when 'supplemental_insurance_charge' then 'fixed_contract_deductions'
    when 'ancillary_service_charge' then 'ancillary_optional_services'
    when 'irp_charge' then 'taxes_and_filings'
    when 'ifta_administration_charge' then 'taxes_and_filings'
    when 'maintenance_reserve_contribution' then 'mileage_based_reserves'
    when 'tire_reserve_contribution' then 'mileage_based_reserves'
    when 'authorized_deduction' then 'chargebacks_and_other_debits'
    when 'adjustment_debit' then 'chargebacks_and_other_debits'
    when 'protected_floor_recoupment' then 'protected_floor_recoupment'
    else null
  end;
  if expected_waterfall_tier is not null then
    if NEW.waterfall_tier is null then
      raise exception 'waterfall-controlled deduction lines require exact waterfall tier lineage';
    end if;
    if NEW.waterfall_tier is distinct from expected_waterfall_tier then
      raise exception 'settlement line waterfall tier does not match canonical P0-6 deduction ordering';
    end if;
  elsif NEW.waterfall_tier is not null then
    raise exception 'only waterfall-controlled deduction and recoupment lines may carry waterfall tier lineage';
  end if;
  return NEW;
end;
$$;

alter table escrow_accounts drop constraint if exists escrow_accounts_account_type_check;
update escrow_accounts
   set account_type='legacy_security_escrow_not_used'
 where account_type='security_escrow';

alter table escrow_accounts
  add constraint escrow_accounts_account_type_check
  check (account_type in ('legacy_security_escrow_not_used','maintenance_reserve','tire_reserve'));

create or replace function prohibit_security_escrow_account_expansion()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.account_type in ('security_escrow','legacy_security_escrow_not_used')
    and (TG_OP='INSERT' or OLD.account_type is distinct from NEW.account_type) then
    raise exception 'security escrow accounts are prohibited by ratified program canon; legacy rows are read-only compatibility evidence';
  end if;
  return NEW;
end;
$$;

create trigger prohibit_security_escrow_account_expansion_trigger
before insert or update on escrow_accounts
for each row execute function prohibit_security_escrow_account_expansion();

-- ---------- tenant isolation ----------
alter table settlement_floor_deferrals enable row level security;
alter table settlement_floor_deferrals force row level security;
create policy settlement_floor_deferrals_actor_isolation on settlement_floor_deferrals
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id() and contractor_id=public.app_current_contractor_id())
  )
  with check (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
  );

alter table settlement_floor_deferral_events enable row level security;
alter table settlement_floor_deferral_events force row level security;
create policy settlement_floor_deferral_events_actor_isolation on settlement_floor_deferral_events
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id() and contractor_id=public.app_current_contractor_id())
  )
  with check (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
  );

-- ---------- runtime privilege registry ----------
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,actor_class,privilege_mode,rationale,'0242'
  from (
    values
      ('settlement_floor_deferrals','management','append_only'),
      ('settlement_floor_deferrals','contractor','read_only'),
      ('settlement_floor_deferrals','system','append_only'),
      ('settlement_floor_deferrals','anonymous','no_access'),
      ('settlement_floor_deferral_events','management','append_only'),
      ('settlement_floor_deferral_events','contractor','read_only'),
      ('settlement_floor_deferral_events','system','append_only'),
      ('settlement_floor_deferral_events','anonymous','no_access'),
      ('settlement_floor_deferral_open_balances','management','read_only'),
      ('settlement_floor_deferral_open_balances','contractor','read_only'),
      ('settlement_floor_deferral_open_balances','system','read_only'),
      ('settlement_floor_deferral_open_balances','anonymous','no_access')
  ) rows(table_name,actor_class,privilege_mode)
  cross join lateral (
    values ('protected-floor carryforward and recoupment facts are append-only immutable accounting evidence')
  ) rationale(rationale)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;
