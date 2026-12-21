-- RR-061 purchase-credit deferred-application accounting.
-- Receipts create a liability-class purchase-credit obligation.  The obligation
-- is applied to the financing receivable only at completion/early payoff, or is
-- reversed into contractually retained income only on an actual equipment-
-- transaction termination.  All facts are append-only and strictly per unit.

alter table settlement_lines drop constraint if exists settlement_lines_type_check;
alter table settlement_lines
  add constraint settlement_lines_type_check
  check (line_type in (
    'linehaul_revenue','accessorial_pass_through','contractor_compensation',
    'tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge',
    'ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge',
    'authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution',
    'adjustment_credit','adjustment_debit','reversal_credit','reversal_debit','final_settlement_adjustment',
    'purchase_credit_accrual','purchase_credit_forfeiture','purchase_credit_application'
  ));

create or replace function enforce_settlement_line_basis()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if NEW.line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution','purchase_credit_forfeiture') then
    if NEW.amount_cents >= 0 then
      raise exception 'deduction, reserve contribution, and purchase-credit forfeiture lines must be negative amounts';
    end if;
    if nullif(btrim(coalesce(NEW.contractual_basis,'')), '') is null then
      raise exception 'deduction, reserve contribution, and purchase-credit forfeiture lines require documented contractual or legal basis';
    end if;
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
  return NEW;
end;
$$;

-- ---------- canonical accrual facts ----------
create table purchase_credit_accruals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  equipment_unit_id uuid not null,
  purchase_schedule_id uuid not null,
  purchase_schedule_installment_id uuid not null,
  payment_event_id uuid not null,
  payment_application_id uuid not null,
  settlement_line_id uuid,
  accrual_event_type text not null check (accrual_event_type in ('accrual','accrual_reversal')),
  amount_cents bigint not null check (amount_cents > 0),
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id),
  foreign key (purchase_schedule_installment_id, organization_id) references purchase_schedule_installments(id, organization_id),
  foreign key (payment_event_id, organization_id) references purchase_payment_events(id, organization_id),
  foreign key (payment_application_id, organization_id) references purchase_payment_applications(id, organization_id),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  unique (organization_id, payment_application_id),
  unique (id, organization_id)
);

create index purchase_credit_accruals_key_idx
  on purchase_credit_accruals(organization_id, contractor_id, equipment_unit_id, purchase_schedule_id, purchase_schedule_installment_id);
create index purchase_credit_accruals_payment_idx
  on purchase_credit_accruals(organization_id, payment_event_id);
create index purchase_credit_accruals_settlement_line_idx
  on purchase_credit_accruals(organization_id, settlement_line_id)
  where settlement_line_id is not null;

create or replace function validate_purchase_credit_accrual()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  fact record;
  active_forfeited_cents bigint;
begin
  if TG_OP = 'UPDATE' then
    raise exception 'purchase-credit accrual facts are append-only';
  end if;
  select pe.payment_event_type,
         pe.purchase_schedule_id,
         pe.settlement_line_id payment_settlement_line_id,
         ps.equipment_unit_id,
         ps.in_house_financing,
         ci.contractor_id,
         application.purchase_schedule_installment_id,
         application.payment_event_id application_payment_event_id,
         application.settlement_line_id application_settlement_line_id,
         application.principal_cents,
         installment.purchase_schedule_id installment_purchase_schedule_id
    into fact
    from purchase_payment_events pe
    join purchase_schedules ps
      on ps.organization_id=pe.organization_id
     and ps.id=pe.purchase_schedule_id
    join contract_instances ci
      on ci.organization_id=ps.organization_id
     and ci.id=ps.contract_instance_id
    join purchase_payment_applications application
      on application.organization_id=pe.organization_id
     and application.id=NEW.payment_application_id
    join purchase_schedule_installments installment
      on installment.organization_id=application.organization_id
     and installment.id=application.purchase_schedule_installment_id
   where pe.organization_id=NEW.organization_id
     and pe.id=NEW.payment_event_id
   for update of ps;
  if not found then
    raise exception 'purchase-credit accrual requires same-organization payment application lineage';
  end if;
  if fact.in_house_financing is not true then
    raise exception 'purchase-credit accrual requires in-house Equipment Group financing';
  end if;
  if fact.application_payment_event_id is distinct from NEW.payment_event_id
    or fact.purchase_schedule_id is distinct from NEW.purchase_schedule_id
    or fact.installment_purchase_schedule_id is distinct from NEW.purchase_schedule_id
    or fact.purchase_schedule_installment_id is distinct from NEW.purchase_schedule_installment_id
    or fact.contractor_id is distinct from NEW.contractor_id
    or fact.equipment_unit_id is distinct from NEW.equipment_unit_id then
    raise exception 'purchase-credit accrual grain does not exactly match contractor, equipment unit, schedule, installment, and payment lineage';
  end if;
  if fact.application_settlement_line_id is distinct from NEW.settlement_line_id then
    raise exception 'purchase-credit accrual settlement lineage does not match its payment application';
  end if;
  if fact.payment_event_type='payment' and NEW.accrual_event_type <> 'accrual' then
    raise exception 'purchase-credit payment applications require accrual facts';
  end if;
  if fact.payment_event_type='reversal' and NEW.accrual_event_type <> 'accrual_reversal' then
    raise exception 'purchase-credit reversal applications require accrual-reversal facts';
  end if;
  if NEW.amount_cents <> fact.principal_cents then
    raise exception 'purchase-credit accrual must equal exact applied principal cents';
  end if;
  select coalesce(sum(case
                        when events.resolution_event_type='forfeiture' then events.amount_cents
                        when events.resolution_event_type='resolution_reversal' and original.resolution_event_type='forfeiture' then -events.amount_cents
                        else 0
                      end),0)
    into active_forfeited_cents
    from purchase_credit_resolution_events events
    left join purchase_credit_resolution_events original
      on original.organization_id=events.organization_id
     and original.id=events.reversal_of_id
   where events.organization_id=NEW.organization_id
     and events.purchase_schedule_id=NEW.purchase_schedule_id;
  if fact.payment_event_type='payment' and active_forfeited_cents > 0 then
    raise exception 'purchase-credit payment accrual is closed after active equipment-transaction termination forfeiture';
  end if;
  return NEW;
end;
$$;

create trigger validate_purchase_credit_accrual_trigger
before insert or update on purchase_credit_accruals
for each row execute function validate_purchase_credit_accrual();
create trigger purchase_credit_accruals_append_only
before update or delete on purchase_credit_accruals
for each row execute function prevent_update_delete();

-- ---------- exactly-once resolution events ----------
create table purchase_credit_resolution_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  equipment_unit_id uuid not null,
  purchase_schedule_id uuid not null,
  resolution_event_type text not null check (resolution_event_type in ('completion_application','forfeiture','resolution_reversal')),
  amount_cents bigint not null check (amount_cents > 0),
  settlement_line_id uuid,
  journal_entry_id uuid not null,
  reversal_of_id uuid,
  source_reference text not null,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (purchase_schedule_id, organization_id) references purchase_schedules(id, organization_id),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  foreign key (journal_entry_id, organization_id) references journal_entries(id, organization_id),
  foreign key (reversal_of_id, organization_id) references purchase_credit_resolution_events(id, organization_id),
  unique (organization_id, source_reference),
  unique (id, organization_id),
  check ((resolution_event_type='resolution_reversal') = (reversal_of_id is not null))
);

create unique index purchase_credit_resolution_one_reversal
  on purchase_credit_resolution_events(organization_id, reversal_of_id)
  where reversal_of_id is not null;
create index purchase_credit_resolution_key_idx
  on purchase_credit_resolution_events(organization_id, contractor_id, equipment_unit_id, purchase_schedule_id);

create or replace function validate_purchase_credit_resolution()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  schedule_fact record;
  original record;
  accrued_cents bigint;
  resolved_cents bigint;
  open_balance_cents bigint;
begin
  if TG_OP = 'UPDATE' then
    raise exception 'purchase-credit resolution facts are append-only';
  end if;
  select ps.equipment_unit_id,ps.in_house_financing,ci.contractor_id
    into schedule_fact
    from purchase_schedules ps
    join contract_instances ci
      on ci.organization_id=ps.organization_id
     and ci.id=ps.contract_instance_id
   where ps.organization_id=NEW.organization_id
     and ps.id=NEW.purchase_schedule_id
   for update of ps;
  if not found then
    raise exception 'purchase-credit resolution requires same-organization purchase schedule lineage';
  end if;
  if schedule_fact.in_house_financing is not true then
    raise exception 'purchase-credit resolution requires in-house Equipment Group financing';
  end if;
  if schedule_fact.contractor_id is distinct from NEW.contractor_id
    or schedule_fact.equipment_unit_id is distinct from NEW.equipment_unit_id then
    raise exception 'purchase-credit resolution grain does not exactly match contractor, equipment unit, and schedule';
  end if;

  select coalesce(sum(case when accrual_event_type='accrual' then amount_cents else -amount_cents end),0)
    into accrued_cents
    from purchase_credit_accruals
   where organization_id=NEW.organization_id
     and purchase_schedule_id=NEW.purchase_schedule_id;
  select coalesce(sum(case when resolution_event_type='resolution_reversal' then -amount_cents else amount_cents end),0)
    into resolved_cents
    from purchase_credit_resolution_events
   where organization_id=NEW.organization_id
     and purchase_schedule_id=NEW.purchase_schedule_id;
  open_balance_cents := accrued_cents - resolved_cents;

  if NEW.resolution_event_type in ('completion_application','forfeiture') then
    if NEW.resolution_event_type='completion_application' and exists (
      select 1
        from purchase_schedule_installments installment
       where installment.organization_id=NEW.organization_id
         and installment.purchase_schedule_id=NEW.purchase_schedule_id
         and installment.status not in ('paid','waived_approved','void')
    ) then
      raise exception 'purchase-credit completion application requires all non-waived scheduled installments to be fully paid';
    end if;
    if open_balance_cents <= 0 or NEW.amount_cents <> open_balance_cents then
      raise exception 'purchase-credit resolution amount must equal the exact open accrued balance and cannot be zero or over-accrued';
    end if;
    if NEW.settlement_line_id is not null then
      if not exists (
        select 1
          from settlement_lines sl
         where sl.organization_id=NEW.organization_id
           and sl.id=NEW.settlement_line_id
           and sl.line_type = case when NEW.resolution_event_type='forfeiture' then 'purchase_credit_forfeiture' else 'purchase_credit_application' end
           and abs(sl.amount_cents)=NEW.amount_cents
      ) then
        raise exception 'purchase-credit resolution settlement line must exactly match the resolution type and amount';
      end if;
    end if;
  else
    select * into original
      from purchase_credit_resolution_events
     where organization_id=NEW.organization_id
       and id=NEW.reversal_of_id;
    if not found then
      raise exception 'purchase-credit resolution reversal requires same-organization original resolution lineage';
    end if;
    if original.resolution_event_type='resolution_reversal'
      or original.amount_cents <> NEW.amount_cents
      or original.purchase_schedule_id is distinct from NEW.purchase_schedule_id
      or original.contractor_id is distinct from NEW.contractor_id
      or original.equipment_unit_id is distinct from NEW.equipment_unit_id then
      raise exception 'purchase-credit resolution reversal must exactly mirror the original resolution';
    end if;
  end if;
  return NEW;
end;
$$;

create trigger validate_purchase_credit_resolution_trigger
before insert or update on purchase_credit_resolution_events
for each row execute function validate_purchase_credit_resolution();
create trigger purchase_credit_resolution_events_append_only
before update or delete on purchase_credit_resolution_events
for each row execute function prevent_update_delete();

-- PostgreSQL 14 views evaluate as their owner.  Because the migration owner is a
-- controlled-system role, these derived views carry an explicit session-user
-- actor predicate instead of relying on base-table RLS for tenant isolation.
-- Derived per-unit open purchase-credit obligation balance.  Settlement-line
-- totals are projections only; this view is rooted in immutable application facts.
create or replace view purchase_credit_open_balances as
select accrual.organization_id,
       accrual.contractor_id,
       accrual.equipment_unit_id,
       accrual.purchase_schedule_id,
       sum(case when accrual.accrual_event_type='accrual' then accrual.amount_cents else -accrual.amount_cents end)
         - coalesce(resolution.resolved_cents,0) as open_accrual_cents,
       sum(case when accrual.accrual_event_type='accrual' then accrual.amount_cents else -accrual.amount_cents end) as net_accrued_cents,
       coalesce(resolution.resolved_cents,0) as resolved_cents
  from purchase_credit_accruals accrual
  cross join lateral (
    select coalesce((
      select mapping.actor_class
        from public.runtime_actor_role_policy mapping
       where mapping.role_name = session_user
         and mapping.enabled
    ), 'anonymous') actor_class
  ) session_actor
  left join lateral (
    select sum(case when events.resolution_event_type='resolution_reversal' then -events.amount_cents else events.amount_cents end) resolved_cents
      from purchase_credit_resolution_events events
     where events.organization_id=accrual.organization_id
       and events.purchase_schedule_id=accrual.purchase_schedule_id
  ) resolution on true
 where session_actor.actor_class='system'
    or (session_actor.actor_class='management' and accrual.organization_id=public.app_current_organization_id())
    or (session_actor.actor_class='contractor' and accrual.organization_id=public.app_current_organization_id() and accrual.contractor_id=public.app_current_contractor_id())
 group by accrual.organization_id,accrual.contractor_id,accrual.equipment_unit_id,accrual.purchase_schedule_id,resolution.resolved_cents;

-- TP-LP-019 sec.4 machine projection.  Payments and accruals derive from the
-- immutable payment-application grain; resolution amounts derive only from
-- active resolution lineage.  Escrow/reserve refunds are intentionally absent
-- here and remain in their own machinery without offset or netting.
create or replace view purchase_credit_final_settlement_projection as
select ps.organization_id,
       ci.contractor_id,
       ps.equipment_unit_id,
       ps.id purchase_schedule_id,
       coalesce(applications.payments_made_toward_equipment_cents,0) payments_made_toward_equipment_cents,
       coalesce(accruals.purchase_credit_accrued_cents,0) purchase_credit_accrued_cents,
       coalesce(resolutions.purchase_credit_forfeited_cents,0) purchase_credit_forfeited_cents,
       coalesce(resolutions.purchase_credit_applied_cents,0) purchase_credit_applied_cents,
       coalesce(accruals.purchase_credit_accrued_cents,0)
         - coalesce(resolutions.purchase_credit_forfeited_cents,0)
         - coalesce(resolutions.purchase_credit_applied_cents,0) open_purchase_credit_cents
  from purchase_schedules ps
  join contract_instances ci
    on ci.organization_id=ps.organization_id
   and ci.id=ps.contract_instance_id
  cross join lateral (
    select coalesce((
      select mapping.actor_class
        from public.runtime_actor_role_policy mapping
       where mapping.role_name = session_user
         and mapping.enabled
    ), 'anonymous') actor_class
  ) session_actor
  left join lateral (
    select sum(case when pe.payment_event_type='reversal' then -application.amount_cents else application.amount_cents end) payments_made_toward_equipment_cents
      from purchase_payment_applications application
      join purchase_payment_events pe
        on pe.organization_id=application.organization_id
       and pe.id=application.payment_event_id
     where application.organization_id=ps.organization_id
       and pe.purchase_schedule_id=ps.id
  ) applications on true
  left join lateral (
    select sum(case when accrual.accrual_event_type='accrual' then accrual.amount_cents else -accrual.amount_cents end) purchase_credit_accrued_cents
      from purchase_credit_accruals accrual
     where accrual.organization_id=ps.organization_id
       and accrual.purchase_schedule_id=ps.id
  ) accruals on true
  left join lateral (
    select sum(case
                 when events.resolution_event_type='forfeiture' then events.amount_cents
                 when events.resolution_event_type='resolution_reversal' and original.resolution_event_type='forfeiture' then -events.amount_cents
                 else 0
               end) purchase_credit_forfeited_cents,
           sum(case
                 when events.resolution_event_type='completion_application' then events.amount_cents
                 when events.resolution_event_type='resolution_reversal' and original.resolution_event_type='completion_application' then -events.amount_cents
                 else 0
               end) purchase_credit_applied_cents
      from purchase_credit_resolution_events events
      left join purchase_credit_resolution_events original
        on original.organization_id=events.organization_id
       and original.id=events.reversal_of_id
     where events.organization_id=ps.organization_id
       and events.purchase_schedule_id=ps.id
  ) resolutions on true
 where session_actor.actor_class='system'
    or (session_actor.actor_class='management' and ps.organization_id=public.app_current_organization_id())
    or (session_actor.actor_class='contractor' and ps.organization_id=public.app_current_organization_id() and ci.contractor_id=public.app_current_contractor_id());

create or replace function protect_purchase_credit_settlement_line()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if OLD.line_type in ('purchase_credit_accrual','purchase_credit_forfeiture','purchase_credit_application') then
    raise exception 'purchase-credit settlement lines are append-only; use settlement reversal correction evidence';
  end if;
  if TG_OP='DELETE' then return OLD; end if;
  return NEW;
end;
$$;

create trigger purchase_credit_settlement_line_append_only
before update or delete on settlement_lines
for each row execute function protect_purchase_credit_settlement_line();

-- ---------- tenant isolation ----------
alter table purchase_credit_accruals enable row level security;
alter table purchase_credit_accruals force row level security;
create policy purchase_credit_accruals_actor_isolation on purchase_credit_accruals
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id() and contractor_id=public.app_current_contractor_id())
  )
  with check (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
  );

alter table purchase_credit_resolution_events enable row level security;
alter table purchase_credit_resolution_events force row level security;
create policy purchase_credit_resolution_events_actor_isolation on purchase_credit_resolution_events
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id() and contractor_id=public.app_current_contractor_id())
  )
  with check (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
  );

-- ---------- liability-class obligation and retained-income accounts ----------
insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance,status)
select le.organization_id,le.id,'2320','Purchase-credit obligation','liability','credit','active'
  from legal_entities le
on conflict (organization_id,legal_entity_id,code) do nothing;

insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name,status)
select ca.organization_id,ca.id,ca.legal_entity_id,'Purchase-credit obligation','active'
  from chart_of_accounts ca
 where ca.code='2320'
on conflict (organization_id,legal_entity_id,name) do nothing;

insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance,status)
select le.organization_id,le.id,'4320','Contractually retained purchase-credit income','revenue','credit','active'
  from legal_entities le
on conflict (organization_id,legal_entity_id,code) do nothing;

insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name,status)
select ca.organization_id,ca.id,ca.legal_entity_id,'Contractually retained purchase-credit income','active'
  from chart_of_accounts ca
 where ca.code='4320'
on conflict (organization_id,legal_entity_id,name) do nothing;

-- ---------- runtime privilege registry ----------
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,actor_class,privilege_mode,rationale,'0235'
  from (
    values
      ('purchase_credit_accruals','management','append_only'),
      ('purchase_credit_accruals','contractor','read_only'),
      ('purchase_credit_accruals','system','append_only'),
      ('purchase_credit_accruals','anonymous','no_access'),
      ('purchase_credit_resolution_events','management','append_only'),
      ('purchase_credit_resolution_events','contractor','read_only'),
      ('purchase_credit_resolution_events','system','append_only'),
      ('purchase_credit_resolution_events','anonymous','no_access'),
      ('purchase_credit_open_balances','management','read_only'),
      ('purchase_credit_open_balances','contractor','read_only'),
      ('purchase_credit_open_balances','system','read_only'),
      ('purchase_credit_open_balances','anonymous','no_access'),
      ('purchase_credit_final_settlement_projection','management','read_only'),
      ('purchase_credit_final_settlement_projection','contractor','read_only'),
      ('purchase_credit_final_settlement_projection','system','read_only'),
      ('purchase_credit_final_settlement_projection','anonymous','no_access')
  ) rows(table_name,actor_class,privilege_mode)
  cross join lateral (
    values ('purchase-credit accrual and exit-resolution evidence is append-only immutable accounting fact')
  ) rationale(rationale)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;
