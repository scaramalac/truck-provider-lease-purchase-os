-- 0247_pfres_final_closure_origin_gate_lineage_orphan_symmetry.sql
--
-- PF-RES final closure pass — CTO adjudication ef7ac3f: Alva residual findings
-- F-1/F-2/F-3 ALL IMPLEMENT, additive over 0246.
--
-- F-1 (frozen contract blueprint 1.6): validate_settlement_floor_deferral rejects
--   new deferral facts whose origin statement is already finalized
--   (posted/corrected/void). Direct-SQL manufacture of recoupable balances on
--   finalized origins is precisely the facts-at-post violation class the machine
--   layer exists to close. Deferral facts are created at draft time in every
--   lawful flow, so the gate cannot reject a lawful insert.
--
-- F-2 (structured lineage MANDATORY): validate_settlement_floor_deferral_event
--   rejects recoupment_reversal rows without reverses_event_id lineage. Every
--   lawful reversal path (correction, void, 0246 migration neutralization)
--   populates lineage; no migration-lane exception is required because 0246's
--   DML is complete before this trigger shape installs and populates lineage.
--
-- F-3 (one coherent rule fd11384): assert_settlement_floor_posting_integrity's
--   orphan_events query gains the reversal-paired exclusion — reversal-paired
--   rows are economically inert everywhere events are counted, assert included.
--
-- Advisory-lock keyspace note: the week-scoped recoupment lock remains seed 242
-- (0246); this migration adds no locks.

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
  select ss.contractor_id, ss.id, ss.status
    into statement_row
    from settlement_statements ss
   where ss.organization_id=NEW.organization_id
     and ss.id=NEW.origin_settlement_statement_id;
  if not found or statement_row.contractor_id is distinct from NEW.contractor_id then
    raise exception 'protected-floor deferral origin statement lineage mismatch';
  end if;
  if statement_row.status in ('posted','corrected','void') then
    raise exception 'protected-floor deferral facts cannot be created against a finalized origin statement';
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
  week_recoupment_cents bigint;
  week_positive_above_floor_cents bigint;
  weekly_cap_cents bigint;
  origin_period_start date;
  origin_status text;
  latest_dispute_status text;
  latest_determination_outcome text;
begin
  if TG_OP = 'UPDATE' then
    raise exception 'protected-floor deferral events are append-only';
  end if;
  select d.id,d.contractor_id,d.amount_cents,d.origin_settlement_statement_id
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

  if NEW.event_type='recoupment_reversal' then
    if NEW.reverses_event_id is null then
      raise exception 'protected-floor recoupment reversals require structured reverses_event_id lineage';
    end if;
    if NEW.reverses_event_id is not null then
      if not exists (
        select 1 from settlement_floor_deferral_events original
         where original.organization_id=NEW.organization_id
           and original.id=NEW.reverses_event_id
           and original.settlement_floor_deferral_id=NEW.settlement_floor_deferral_id
           and original.event_type='recoupment'
      ) then
        raise exception 'protected-floor recoupment reversal must reference a recoupment event on the same deferral';
      end if;
      if exists (
        select 1 from settlement_floor_deferral_events prior
         where prior.organization_id=NEW.organization_id
           and prior.reverses_event_id=NEW.reverses_event_id
      ) then
        raise exception 'protected-floor recoupment event already has a reversal';
      end if;
      if not exists (
        select 1 from settlement_floor_deferral_events original
         where original.organization_id=NEW.organization_id
           and original.id=NEW.reverses_event_id
           and original.amount_cents=NEW.amount_cents
      ) then
        raise exception 'protected-floor recoupment reversal amount must exactly equal the reversed recoupment amount';
      end if;
    end if;
    if recoupment_net_cents - NEW.amount_cents < 0 then
      raise exception 'protected-floor recoupment reversal exceeds net recoupment evidence';
    end if;
  end if;
  new_reduction_cents := reduction_net_cents + case when NEW.event_type in ('recoupment','waiver','deferral_cancellation') then NEW.amount_cents else -NEW.amount_cents end;
  if new_reduction_cents < 0 or new_reduction_cents > deferral_row.amount_cents then
    raise exception 'protected-floor deferral events exceed the documented deferral balance';
  end if;

  if NEW.settlement_statement_id is not null then
    select ss.contractor_id,ss.status,ss.period_start,ss.protected_floor_applied,ss.protected_floor_cents,ss.cash_before_recoupment_cents
      into statement_row
      from settlement_statements ss
     where ss.organization_id=NEW.organization_id
       and ss.id=NEW.settlement_statement_id
     for update;
    if not found or statement_row.contractor_id is distinct from NEW.contractor_id then
      raise exception 'protected-floor deferral event settlement lineage mismatch';
    end if;
    -- posting gate: economic events exist only once the recouping statement is posted.
    -- insertion happens inside the posting transaction after the status update, so lawful
    -- activation passes; every pre-posting direct or application write is impossible.
    if statement_row.status <> 'posted' then
      raise exception 'protected-floor recoupment events activate only at settlement posting';
    end if;
  end if;

  if NEW.event_type='recoupment' then
    select ev.dispute_status, ev.determination_outcome
      into latest_dispute_status, latest_determination_outcome
      from settlement_floor_deferral_dispute_events ev
     where ev.organization_id=NEW.organization_id
       and ev.settlement_floor_deferral_id=NEW.settlement_floor_deferral_id
     order by ev.event_seq desc
     limit 1;
    if latest_dispute_status is null then
      select d.dispute_status into latest_dispute_status
        from settlement_floor_deferrals d
       where d.organization_id=NEW.organization_id
         and d.id=NEW.settlement_floor_deferral_id;
    end if;
    if latest_dispute_status='disputed_frozen' then
      raise exception 'disputed protected-floor deferral amounts remain frozen and must not be collected';
    end if;
    -- C-1: a final not-contractor-caused determination permanently retires collectibility
    -- independent of whether the application already wrote the cancellation event.
    if latest_dispute_status='finally_determined' and latest_determination_outcome='not_contractor_caused' then
      raise exception 'protected-floor deferral resolved not contractor-caused is cancelled and must not be collected';
    end if;
    select origin_ss.status, origin_ss.period_start
      into origin_status, origin_period_start
      from settlement_statements origin_ss
     where origin_ss.organization_id=NEW.organization_id
       and origin_ss.id=deferral_row.origin_settlement_statement_id;
    if origin_status is distinct from 'posted' then
      raise exception 'protected-floor deferral is not economically active: its origin settlement has not posted';
    end if;
    if origin_period_start is null or not (statement_row.period_start > origin_period_start) then
      raise exception 'protected-floor deferral may be recouped only in a settlement week strictly later than its origin week';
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
    -- canonical-week capacity: serialize concurrent postings sharing the week key so the
    -- 25 percent cap cannot be defeated by interleaved transactions.
    perform pg_advisory_xact_lock(hashtextextended(
      'settlement-floor-week:' || NEW.organization_id::text || ':' || NEW.contractor_id::text || ':' || statement_row.period_start::text, 242));
    select coalesce(sum(greatest(0, coalesce(ss.cash_before_recoupment_cents,0) - coalesce(ss.protected_floor_cents,0))),0)
      into week_positive_above_floor_cents
      from settlement_statements ss
     where ss.organization_id=NEW.organization_id
       and ss.contractor_id=NEW.contractor_id
       and ss.period_start=statement_row.period_start
       and ss.status='posted'
       and ss.protected_floor_applied is true;
    weekly_cap_cents := week_positive_above_floor_cents / 4;
    -- consumed capacity counts only ACTIVE economic facts: events whose recouping
    -- statement is currently posted and which carry no paired reversal.
    select coalesce(sum(e.amount_cents),0)
      into week_recoupment_cents
      from settlement_floor_deferral_events e
      join settlement_statements rs
        on rs.organization_id=e.organization_id
       and rs.id=e.settlement_statement_id
     where e.organization_id=NEW.organization_id
       and e.contractor_id=NEW.contractor_id
       and e.event_type='recoupment'
       and rs.period_start = statement_row.period_start
       and rs.status='posted'
       and not exists (
         select 1 from settlement_floor_deferral_events reversal
          where reversal.organization_id=e.organization_id
            and reversal.reverses_event_id=e.id
       );
    if week_recoupment_cents + NEW.amount_cents > weekly_cap_cents then
      raise exception 'protected-floor recoupment exceeds 25 percent of the positive amount above the weekly floor';
    end if;
  end if;
  return NEW;
end;
$$;

create or replace function assert_settlement_floor_posting_integrity(p_statement_id uuid)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  statement_row record;
  orphan_lines bigint;
  orphan_events bigint;
  mismatched bigint;
begin
  select ss.organization_id, ss.contractor_id into statement_row
    from settlement_statements ss
   where ss.id=p_statement_id;
  if not found then
    raise exception 'settlement statement not found for floor integrity assertion';
  end if;
  select count(*) into orphan_lines
    from settlement_lines sl
   where sl.organization_id=statement_row.organization_id
     and sl.settlement_statement_id=p_statement_id
     and sl.line_type='protected_floor_recoupment'
     and not exists (
       select 1 from settlement_floor_deferral_events e
        where e.organization_id=sl.organization_id
          and e.settlement_line_id=sl.id
          and e.event_type='recoupment'
          and e.settlement_floor_deferral_id=sl.floor_deferral_id
          and e.amount_cents=-sl.amount_cents
          and not exists (
            select 1 from settlement_floor_deferral_events reversal
             where reversal.organization_id=e.organization_id
               and reversal.reverses_event_id=e.id
          )
     );
  if orphan_lines > 0 then
    raise exception 'settlement posting blocked: % protected-floor recoupment lines lack an active matching recoupment event', orphan_lines;
  end if;
  select count(*) into orphan_events
    from settlement_floor_deferral_events e
   where e.organization_id=statement_row.organization_id
     and e.settlement_statement_id=p_statement_id
     and e.event_type='recoupment'
     and not exists (
       select 1 from settlement_lines sl
        where sl.organization_id=e.organization_id
          and sl.id=e.settlement_line_id
          and sl.settlement_statement_id=p_statement_id
          and sl.line_type='protected_floor_recoupment'
          and sl.floor_deferral_id=e.settlement_floor_deferral_id
          and sl.amount_cents=-e.amount_cents
     )
     and not exists (
       select 1 from settlement_floor_deferral_events paired
        where paired.organization_id=e.organization_id
          and paired.reverses_event_id=e.id
          and paired.event_type='recoupment_reversal'
     );
  if orphan_events > 0 then
    raise exception 'settlement posting blocked: % protected-floor recoupment events lack a matching settlement line', orphan_events;
  end if;
  select count(*) into mismatched
    from settlement_lines sl
   where sl.organization_id=statement_row.organization_id
     and sl.settlement_statement_id=p_statement_id
     and sl.line_type='protected_floor_recoupment'
     and (select count(*) from settlement_floor_deferral_events e
           where e.organization_id=sl.organization_id
             and e.settlement_line_id=sl.id
             and e.event_type='recoupment'
             and not exists (select 1 from settlement_floor_deferral_events r where r.organization_id=e.organization_id and r.reverses_event_id=e.id)) <> 1;
  if mismatched > 0 then
    raise exception 'settlement posting blocked: % protected-floor recoupment lines do not have exactly one active recoupment event', mismatched;
  end if;
end;
$$;
