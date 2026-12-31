-- Cosmetic-governance repair, effect-chain slice (CTO adjudications 2026-12-29/30):
-- the negative-handling election acquires real species semantics. This migration
-- provisions the recovery-tracking plane only — behavior lands in the engine/actions.
--
-- Design ratified by the adjudications:
--  - deduct_future_settlement: negative balances recover across subsequent settlements
--    through the existing waterfall machinery — the sweep consumes the election
--  - carrier_receivable: immediate-receivable posting retained (correct as named) with
--    collection/application machinery closing the receivable — application machinery is
--    the same sweep substance; species differ in ledger-presentation timing
--  - contractor-visible application lines are mandatory — recovery renders on the
--    settlement where it applies, never silent waterfall absorption
--
-- Shape mirrors the protected-floor deferral ledger (obligation row + machine-readable
-- lineage through settlement lines): outstanding balances DERIVE from the obligation row
-- minus recovery lines on posted statements — no mutable outstanding column to drift.

create table if not exists settlement_negative_balances (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null references contractors(id),
  origin_settlement_statement_id uuid not null references settlement_statements(id),
  negative_handling text not null check (negative_handling in ('carrier_receivable','deduct_future_settlement')),
  original_amount_cents integer not null check (original_amount_cents > 0),
  source_reference text not null,
  synthetic boolean not null default false,
  created_at timestamptz not null default now(),
  unique (organization_id, origin_settlement_statement_id)
);

-- Machine-readable lineage on recovery application lines — the same shape as
-- floor_deferral_id on protected_floor_recoupment lines.
alter table settlement_lines
  add column if not exists negative_balance_id uuid references settlement_negative_balances(id);

-- Derived outstanding: original minus the absolute value of recovery application lines
-- on POSTED statements. Voided/reversed/draft texture never counts — the derivation
-- reads only the posted financial record.
create or replace function settlement_negative_balance_outstanding(p_organization_id uuid, p_balance_id uuid)
returns integer
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  -- Origin-status-aware: reversal of the origin settlement (status 'corrected') reverses
  -- the species-account posting journal-exactly, so the obligation zeroes in lockstep with
  -- the ledger. Recovery consumption counts only from POSTED recovering statements — a
  -- corrected recovering statement reopens the obligation in lockstep with its own
  -- journal reversal reinstating the species account. Reversal of an origin AFTER partial
  -- recovery is blocked at the action plane (the arithmetic would otherwise strand).
  select greatest(0,
    (select case when origin_ss.status = 'posted' then b.original_amount_cents else 0 end
       from settlement_negative_balances b
       join settlement_statements origin_ss
         on origin_ss.organization_id = b.organization_id
        and origin_ss.id = b.origin_settlement_statement_id
      where b.organization_id = p_organization_id and b.id = p_balance_id)
    -
    coalesce((select sum(-sl.amount_cents)
       from settlement_lines sl
       join settlement_statements ss on ss.id = sl.settlement_statement_id and ss.organization_id = sl.organization_id
      where sl.organization_id = p_organization_id
        and sl.negative_balance_id = p_balance_id
        and sl.line_type = 'negative_balance_recovery'
        and ss.status = 'posted'), 0)::integer
  );
$$;

revoke execute on function public.settlement_negative_balance_outstanding(uuid, uuid) from public;
grant execute on function public.settlement_negative_balance_outstanding(uuid, uuid) to lpos_runtime_anonymous, lpos_runtime_management, lpos_runtime_contractor, lpos_runtime_system;

-- Tenant isolation with contractor-own visibility: the protected party can SEE their
-- open negative balances — the sleeper-liability texture dies at the visibility plane.
alter table settlement_negative_balances enable row level security;

drop policy if exists settlement_negative_balances_tenant_isolation on settlement_negative_balances;
create policy settlement_negative_balances_tenant_isolation
  on settlement_negative_balances
  for all
  using (
    public.app_actor_type() = 'system'
    or (public.app_actor_type() = 'management' and organization_id = public.app_current_organization_id())
    or (public.app_actor_type() = 'contractor' and organization_id = public.app_current_organization_id() and contractor_id = public.app_current_contractor_id())
  )
  with check (
    public.app_actor_type() = 'system'
    or (public.app_actor_type() = 'management' and organization_id = public.app_current_organization_id())
  );

-- Registry classification: obligation rows are append-only financial evidence.
-- Contractor class read_only — visibility without write depth, exactly the dispute-table posture.
insert into runtime_table_privilege_policy (table_name, actor_class, privilege_mode, rationale, migration_version)
values
  ('settlement_negative_balances','anonymous','no_access','negative-balance recovery ledger is tenant-scoped financial evidence; anonymous actors have no access','0291'),
  ('settlement_negative_balances','contractor','read_only','protected party visibility into own negative-balance recovery obligations; write depth serves no legitimate contractor flow','0291'),
  ('settlement_negative_balances','management','append_only','obligation rows are append-only financial evidence written at settlement posting; derivation never mutates','0291'),
  ('settlement_negative_balances','system','append_only','obligation rows are append-only financial evidence written at settlement posting; derivation never mutates','0291')
on conflict (table_name, actor_class) do nothing;

-- Line-enforcement extension: negative_balance_recovery joins the canonical waterfall
-- disciplines — negative-amount and documented-basis enforcement, exact balance lineage,
-- canonical tier mapping. Insertion-only shape: create-or-replace of the live 0242 body
-- with exactly three additions; every pre-existing discipline byte-preserved.
CREATE OR REPLACE FUNCTION public.enforce_settlement_line_basis()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  expected_waterfall_tier text;
begin
  if NEW.line_type in ('legacy_security_escrow_contribution','escrow_contribution') then
    raise exception 'security escrow deductions are prohibited by ratified program canon';
  end if;
  if NEW.line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','adjustment_debit','maintenance_reserve_contribution','tire_reserve_contribution','protected_floor_recoupment','negative_balance_recovery','purchase_credit_forfeiture') then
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
  if NEW.line_type = 'negative_balance_recovery' and NEW.negative_balance_id is null then
    raise exception 'negative-balance recovery lines require exact balance lineage';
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
    when 'negative_balance_recovery' then 'negative_balance_recovery'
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
$function$;

-- Species-differentiated journal presentation: the deduct_future species recovers through
-- settlement sweep rather than immediate-demand receivable. Account 1110 carries the
-- deferred-recognition carryforward; 1100 remains the immediate receivable for the
-- carrier_receivable species. The divergence is visible in journal construction exactly
-- as the adjudication requires.
do $$
declare
  entity record;
begin
  for entity in select organization_id,id from legal_entities loop
    insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance)
    values(entity.organization_id,entity.id,'1110','Negative settlement carryforward for settlement recovery','asset','debit')
    on conflict(organization_id,legal_entity_id,code) do nothing;
    insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name)
    select entity.organization_id,ca.id,entity.id,'Negative settlement carryforward for settlement recovery'
      from chart_of_accounts ca
     where ca.organization_id=entity.organization_id and ca.legal_entity_id=entity.id and ca.code='1110'
    on conflict do nothing;
  end loop;
end $$;

-- Closed-enumeration extension: settlement line typing and waterfall tiering are
-- check-constrained closed sets; the recovery line type and tier join both
-- enumerations. Byte-shape mirrors the 0242 lineage (drop-if-exists + re-add).
alter table settlement_lines drop constraint if exists settlement_lines_type_check;

alter table settlement_lines
  add constraint settlement_lines_type_check
  check (line_type in (
    'linehaul_revenue','accessorial_pass_through','contractor_compensation','tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','legacy_security_escrow_contribution','protected_floor_recoupment','negative_balance_recovery','adjustment_credit','adjustment_debit','reversal_credit','reversal_debit','final_settlement_adjustment','purchase_credit_accrual','purchase_credit_forfeiture','purchase_credit_application'
  ));

alter table settlement_lines drop constraint if exists settlement_lines_waterfall_tier_check;

alter table settlement_lines
  add constraint settlement_lines_waterfall_tier_check
  check (waterfall_tier is null or waterfall_tier in ('variable_operating_usage','equipment_payment_pass_through','trailer_program_rent','fixed_contract_deductions','ancillary_optional_services','taxes_and_filings','mileage_based_reserves','chargebacks_and_other_debits','protected_floor_recoupment','negative_balance_recovery'));

-- Execution-policy registration for the definer derivation function — the alignment
-- governance gate refuses unregistered security-definer functions. Policy mirrors the
-- grant texture: all authenticated runtime lanes may derive outstanding balances.
insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.settlement_negative_balance_outstanding(uuid, uuid)',false,true,true,true,false,'negative-balance outstanding derivation is read-only evidence arithmetic granted to the authenticated runtime lanes; anonymous never derives recovery posture','0291')
on conflict(function_identity) do nothing;

-- Realignment atomic with the registry rows.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;
