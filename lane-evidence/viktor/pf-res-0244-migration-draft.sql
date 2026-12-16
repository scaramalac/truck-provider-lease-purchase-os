-- PF-RES-1..4 + OBS-V-51-1/51-4 repair packet (CTO frozen scope: c0b8ee3 + cecfc97 + fb1c686 + 650dd93 + 3be30fd)
-- STANDBY DRAFT — not for landing until 14:30Z activation or Arsen cede.

-- ============ PF-RES-3: append-only dispute lifecycle events ============
create table settlement_floor_deferral_dispute_events (
  id uuid primary key default gen_random_uuid(),
  event_seq bigint generated always as identity,
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  settlement_floor_deferral_id uuid not null,
  event_type text not null check (event_type in ('dispute_raised','finally_determined')),
  resolution_outcome text check (resolution_outcome in ('contractor_caused','not_contractor_caused')),
  reason text not null,
  actor_user_id uuid references users(id),
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (settlement_floor_deferral_id, organization_id)
    references settlement_floor_deferrals(id, organization_id),
  unique (id, organization_id),
  check ((event_type = 'finally_determined') = (resolution_outcome is not null))
);

create or replace function validate_settlement_floor_deferral_dispute_event()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  deferral_row record;
  derived_state text;
  actor_lane text;
begin
  if TG_OP = 'UPDATE' then
    raise exception 'protected-floor dispute events are append-only';
  end if;
  if nullif(btrim(coalesce(NEW.reason,'')), '') is null then
    raise exception 'protected-floor dispute events require a documented reason';
  end if;
  select d.id, d.contractor_id into deferral_row
    from settlement_floor_deferrals d
   where d.organization_id=NEW.organization_id and d.id=NEW.settlement_floor_deferral_id;
  if not found or deferral_row.contractor_id is distinct from NEW.contractor_id then
    raise exception 'protected-floor dispute event lineage mismatch';
  end if;
  -- serialize against recoupment-event validation on the same deferral (same key/seed
  -- as validate_settlement_floor_deferral_event) so dispute transitions and recoupment
  -- activations have a single machine order.
  perform pg_advisory_xact_lock(hashtextextended('settlement-floor-deferral:' || NEW.settlement_floor_deferral_id::text, 241));
  select mapping.lane into actor_lane
    from public.runtime_actor_role_policy mapping
   where mapping.role_name = session_user and mapping.enabled limit 1;
  if actor_lane is distinct from 'migration' then
    if public.app_actor_type() <> 'management' then
      raise exception 'protected-floor dispute events require management actor context';
    end if;
    if NEW.actor_user_id is null or NEW.actor_user_id is distinct from public.app_current_user_id() then
      raise exception 'protected-floor dispute event actor must match authenticated user context';
    end if;
  end if;
  select case
           when latest.event_type='dispute_raised' then 'disputed_frozen'
           when latest.event_type='finally_determined' then 'finally_determined'
           else 'not_disputed' end
    into derived_state
    from (select de.event_type
            from settlement_floor_deferral_dispute_events de
           where de.organization_id=NEW.organization_id
             and de.settlement_floor_deferral_id=NEW.settlement_floor_deferral_id
           order by de.event_seq desc
           limit 1) latest;
  derived_state := coalesce(derived_state, 'not_disputed');
  if NEW.event_type='finally_determined' and derived_state <> 'disputed_frozen' then
    raise exception 'protected-floor dispute may be finally determined only while frozen by a raised dispute';
  end if;
  return NEW;
end;
$$;

create trigger validate_settlement_floor_deferral_dispute_event_trigger
before insert or update on settlement_floor_deferral_dispute_events
for each row execute function validate_settlement_floor_deferral_dispute_event();
create trigger settlement_floor_deferral_dispute_events_append_only
before update or delete on settlement_floor_deferral_dispute_events
for each row execute function prevent_update_delete();

-- backfill legacy dispute_status into events (migration lane: actor null)
-- dispute_raised first for every non-not_disputed legacy row so derived state reproduces;
-- finally_determined rows then receive their resolution event on top.
insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,resolution_outcome,reason,actor_user_id,created_at)
select d.organization_id, d.contractor_id, d.id, 'dispute_raised', null,
       'migration 0244 backfill of legacy dispute_status=' || d.dispute_status, null, d.created_at
  from settlement_floor_deferrals d
 where d.dispute_status in ('disputed_frozen','finally_determined');
insert into settlement_floor_deferral_dispute_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,resolution_outcome,reason,actor_user_id,created_at)
select d.organization_id, d.contractor_id, d.id, 'finally_determined', 'contractor_caused',
       'migration 0244 backfill of legacy dispute_status=finally_determined (legacy finally_determined restored collectibility unconditionally; contractor_caused is the collectible outcome)', null, d.created_at
  from settlement_floor_deferrals d
 where d.dispute_status='finally_determined';

-- ============ PF-RES-1 support: event<->reversal pairing ============
alter table settlement_floor_deferral_events
  add column if not exists reverses_event_id uuid;
alter table settlement_floor_deferral_events
  drop constraint if exists settlement_floor_deferral_events_reverses_fk;
alter table settlement_floor_deferral_events
  add constraint settlement_floor_deferral_events_reverses_fk
  foreign key (reverses_event_id, organization_id)
  references settlement_floor_deferral_events(id, organization_id);
alter table settlement_floor_deferral_events
  drop constraint if exists settlement_floor_deferral_events_reverses_ck;
alter table settlement_floor_deferral_events
  add constraint settlement_floor_deferral_events_reverses_ck
  check (reverses_event_id is null or event_type='recoupment_reversal');
create index settlement_floor_deferral_events_reverses_idx
  on settlement_floor_deferral_events(organization_id, reverses_event_id)
  where reverses_event_id is not null;

-- backfill reverses_event_id from deterministic source_reference suffix ':floor-recoupment-<uuid>'.
-- settlement_floor_deferral_events is append-only and its row-validation trigger also rejects
-- UPDATE; disable USER triggers (internal FK triggers preserved) for this one-time
-- migration-owner column backfill — same disable/enable idiom as 0064/0139/0234.
alter table settlement_floor_deferral_events disable trigger user;
update settlement_floor_deferral_events reversal
   set reverses_event_id = substring(reversal.source_reference from ':floor-recoupment-([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$')::uuid
 where reversal.event_type='recoupment_reversal'
   and reversal.reverses_event_id is null
   and reversal.source_reference ~* ':floor-recoupment-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
   and exists (
     select 1 from settlement_floor_deferral_events original
      where original.organization_id=reversal.organization_id
        and original.id = substring(reversal.source_reference from ':floor-recoupment-([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$')::uuid
        and original.event_type='recoupment'
   );
alter table settlement_floor_deferral_events enable trigger user;

-- ============ PF-RES-3/RLS + privilege registry for dispute events ============
alter table settlement_floor_deferral_dispute_events enable row level security;
alter table settlement_floor_deferral_dispute_events force row level security;
create policy settlement_floor_deferral_dispute_events_actor_isolation on settlement_floor_deferral_dispute_events
  using (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
    or (public.app_actor_type()='contractor' and organization_id=public.app_current_organization_id() and contractor_id=public.app_current_contractor_id())
  )
  with check (
    public.app_actor_type()='system'
    or (public.app_actor_type()='management' and organization_id=public.app_current_organization_id())
  );

insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,actor_class,privilege_mode,rationale,'0244'
  from (
    values
      ('settlement_floor_deferral_dispute_events','management','append_only'),
      ('settlement_floor_deferral_dispute_events','contractor','read_only'),
      ('settlement_floor_deferral_dispute_events','system','append_only'),
      ('settlement_floor_deferral_dispute_events','anonymous','no_access')
  ) rows(table_name,actor_class,privilege_mode)
  cross join lateral (
    values ('protected-floor dispute lifecycle events are append-only immutable control evidence')
  ) rationale(rationale)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

-- ============ PF-RES-1: deferral facts are draft-era artifacts ============
-- 0242 version plus origin-status gate: a deferral fact may only be recorded while its
-- origin settlement is still pre-posting. Once the origin posts/corrects/voids, its
-- deduction facts are frozen — no retroactive deferral injection against finalized rows.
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
    raise exception 'protected-floor deferral facts may only be recorded before the origin settlement posts';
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

-- ============ PF-RES-1: open-balances view — posted-origin activation + derived dispute state ============
create or replace view settlement_floor_deferral_open_balances as
select d.organization_id,
       d.contractor_id,
       d.id settlement_floor_deferral_id,
       d.origin_settlement_statement_id,
       d.source_line_type,
       d.waterfall_tier,
       coalesce(case latest_dispute.event_type
                  when 'dispute_raised' then 'disputed_frozen'
                  when 'finally_determined' then 'finally_determined'
                end, 'not_disputed') dispute_status,
       d.description,
       d.contractual_basis,
       d.amount_cents original_deferral_cents,
       coalesce(events.recouped_cents,0) recouped_cents,
       coalesce(events.waived_or_cancelled_cents,0) waived_or_cancelled_cents,
       d.amount_cents - coalesce(events.reduction_cents,0) amount_outstanding_cents,
       d.created_at
  from settlement_floor_deferrals d
  join settlement_statements origin_statement
    on origin_statement.organization_id=d.organization_id
   and origin_statement.id=d.origin_settlement_statement_id
   and origin_statement.status='posted'
  cross join lateral (
    select coalesce((
      select mapping.actor_class
        from public.runtime_actor_role_policy mapping
       where mapping.role_name = session_user
         and mapping.enabled
    ), 'anonymous') actor_class
  ) session_actor
  left join lateral (
    select de.event_type
      from settlement_floor_deferral_dispute_events de
     where de.organization_id=d.organization_id
       and de.settlement_floor_deferral_id=d.id
     order by de.event_seq desc
     limit 1
  ) latest_dispute on true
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

-- ============ PF-RES-1/2/3/4: event trigger — posted-activation, chronology, derived dispute, canonical-week cap ============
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
  origin_period_start date;
  origin_status text;
  latest_dispute_event text;
  latest_dispute_outcome text;
  recoupment_net_cents bigint;
  reduction_net_cents bigint;
  new_reduction_cents bigint;
  week_recoupment_cents bigint;
  week_positive_above_floor_cents bigint;
  weekly_cap_cents bigint;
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
    if statement_row.status <> 'posted' then
      raise exception 'protected-floor recoupment events activate only at settlement posting';
    end if;
  end if;

  if NEW.event_type='recoupment' then
    select de.event_type, de.resolution_outcome into latest_dispute_event, latest_dispute_outcome
      from settlement_floor_deferral_dispute_events de
     where de.organization_id=NEW.organization_id
       and de.settlement_floor_deferral_id=NEW.settlement_floor_deferral_id
     order by de.event_seq desc
     limit 1;
    if latest_dispute_event='dispute_raised' then
      raise exception 'disputed protected-floor deferral amounts remain frozen and must not be collected';
    end if;
    if latest_dispute_event='finally_determined' and latest_dispute_outcome='not_contractor_caused' then
      raise exception 'protected-floor deferral resolved not contractor-caused is cancelled and must not be collected';
    end if;
    -- origin activation is enforced here, not only in the view: a recoupment event may
    -- never attach to a deferral whose origin settlement has not posted, even via
    -- direct-SQL/app-bypass insert (view filtering alone would let it activate retroactively).
    select ss.status, ss.period_start into origin_status, origin_period_start
      from settlement_statements ss
     where ss.organization_id=NEW.organization_id
       and ss.id=deferral_row.origin_settlement_statement_id;
    if origin_status is distinct from 'posted' then
      raise exception 'protected-floor deferral recoupment requires the origin settlement to be posted';
    end if;
    if origin_period_start is null or statement_row.period_start <= origin_period_start then
      raise exception 'protected-floor deferral may be recouped only from a strictly later settlement week';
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
    -- canonical-week capacity is shared across all of a contractor's statements in the
    -- period; serialize concurrent postings on (org, contractor, period_start) so the
    -- 25% cap cannot be exceeded by interleaved transactions.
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
    select coalesce(sum(e.amount_cents),0)
      into week_recoupment_cents
      from settlement_floor_deferral_events e
      join settlement_statements rs
        on rs.organization_id=e.organization_id
       and rs.id=e.settlement_statement_id
     where e.organization_id=NEW.organization_id
       and e.event_type='recoupment'
       and rs.contractor_id=NEW.contractor_id
       and rs.period_start=statement_row.period_start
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

-- ============ PF-RES-2: non-overlapping settlement periods per contractor ============
create or replace function enforce_settlement_period_non_overlap()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.status not in ('draft','pending_review','approved','posted') then
    return NEW;
  end if;
  -- serialize concurrent period claims for the same contractor: under READ COMMITTED
  -- two inserts could otherwise both pass the overlap exists() check before either
  -- commits. The xact-scoped advisory lock makes the check-then-insert atomic.
  perform pg_advisory_xact_lock(hashtextextended(
    'settlement-period:' || NEW.organization_id::text || ':' || NEW.contractor_id::text, 243));
  if exists (
    select 1
      from settlement_statements other
     where other.organization_id=NEW.organization_id
       and other.contractor_id=NEW.contractor_id
       and other.id is distinct from NEW.id
       and other.status in ('draft','pending_review','approved','posted')
       and other.period_start <= NEW.period_end
       and other.period_end >= NEW.period_start
  ) then
    raise exception 'settlement periods for the same contractor must not overlap';
  end if;
  return NEW;
end;
$$;

create trigger settlement_period_non_overlap_trigger
before insert or update of organization_id,contractor_id,period_start,period_end,status
on settlement_statements
for each row execute function enforce_settlement_period_non_overlap();

-- fail loudly if pre-0244 data already contains overlapping active periods; the trigger
-- only guards future writes, so surface dirty legacy state at migration time instead of
-- letting it surface as a blocked status transition later.
do $$
declare
  overlap_pairs bigint;
begin
  select count(*) into overlap_pairs
    from settlement_statements a
    join settlement_statements b
      on b.organization_id=a.organization_id
     and b.contractor_id=a.contractor_id
     and b.id > a.id
     and b.status in ('draft','pending_review','approved','posted')
     and a.status in ('draft','pending_review','approved','posted')
     and a.period_start <= b.period_end
     and a.period_end >= b.period_start;
  if overlap_pairs > 0 then
    raise exception 'migration 0244 blocked: % overlapping active settlement period pairs exist for the same contractor; reconcile before applying', overlap_pairs;
  end if;
end;
$$;

-- ============ PF-RES-4: posting-time line/event exact-one integrity ============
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

-- ============ A.6: neutralize legacy draft-era recoupment events ============
-- Events written at draft time by pre-0244 code for statements not yet posted.
-- Compensating recoupment_reversal restores balances; when the statement later
-- posts, postSettlementAction writes fresh events and the assert sees exactly
-- one ACTIVE event per line (old pair is reversal-linked and invisible).
insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
select e.organization_id, e.contractor_id, e.settlement_floor_deferral_id, 'recoupment_reversal', e.amount_cents,
       'migration 0244: neutralize draft-era recoupment pending post-time activation',
       'migration-0244-neutralize:' || e.id::text, e.id, e.synthetic
  from settlement_floor_deferral_events e
  join settlement_statements ss
    on ss.organization_id=e.organization_id and ss.id=e.settlement_statement_id
 where e.event_type='recoupment'
   and ss.status in ('draft','pending_review','approved')
   and not exists (
     select 1 from settlement_floor_deferral_events prior
      where prior.organization_id=e.organization_id and prior.reverses_event_id=e.id
   );

-- ============ OBS-V-51-1: lawful open->exception triage transition (no attribution) ============
create or replace function public.enforce_reconciliation_exception_disposition()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  disposition_transition boolean := false;
  triage_transition boolean := false;
  actor_lane text;
begin
  select mapping.lane into actor_lane
    from public.runtime_actor_role_policy mapping
   where mapping.role_name = session_user
     and mapping.enabled
   limit 1;
  if TG_OP = 'DELETE' then
    raise exception 'reconciliation records are append-only control evidence';
  end if;

  if TG_OP = 'UPDATE' then
    if NEW.id is distinct from OLD.id
      or NEW.organization_id is distinct from OLD.organization_id
      or NEW.legal_entity_id is distinct from OLD.legal_entity_id
      or NEW.reconciliation_type is distinct from OLD.reconciliation_type
      or NEW.period_start is distinct from OLD.period_start
      or NEW.period_end is distinct from OLD.period_end
      or NEW.source_control_total_cents is distinct from OLD.source_control_total_cents
      or NEW.ledger_control_total_cents is distinct from OLD.ledger_control_total_cents
      or NEW.evidence_document_id is distinct from OLD.evidence_document_id
      or NEW.settlement_statement_id is distinct from OLD.settlement_statement_id
      or NEW.created_at is distinct from OLD.created_at
    then
      raise exception 'reconciliation control evidence is immutable';
    end if;

    if OLD.status = 'exception' and NEW.status = 'approved_exception' then
      disposition_transition := true;
    elsif OLD.status = 'open' and NEW.status = 'exception'
      and NEW.approved_by is not distinct from OLD.approved_by
      and NEW.approved_exception_reason is not distinct from OLD.approved_exception_reason
      and NEW.approved_exception_at is not distinct from OLD.approved_exception_at
    then
      triage_transition := true;
      if actor_lane is distinct from 'migration' and public.app_actor_type() <> 'management' then
        raise exception 'reconciliation triage transitions require management actor context';
      end if;
    elsif NEW.status is distinct from OLD.status
      or NEW.approved_by is distinct from OLD.approved_by
      or NEW.approved_exception_reason is distinct from OLD.approved_exception_reason
      or NEW.approved_exception_at is distinct from OLD.approved_exception_at
    then
      raise exception 'reconciliation status and disposition metadata are immutable except exception-to-approved-exception disposition and open-to-exception triage';
    end if;
  elsif TG_OP = 'INSERT' then
    disposition_transition := true;
  end if;

  if NEW.status = 'approved_exception' and disposition_transition then
    if nullif(btrim(coalesce(NEW.approved_exception_reason, '')), '') is null
      or NEW.approved_by is null
      or NEW.approved_exception_at is null
    then
      raise exception 'approved reconciliation exception dispositions require reason, actor, and timestamp';
    end if;
    if actor_lane is distinct from 'migration' then
      if public.app_actor_type() <> 'management' then
        raise exception 'approved reconciliation exception dispositions require management actor context';
      end if;
      if public.app_current_user_id() is null or NEW.approved_by is distinct from public.app_current_user_id() then
        raise exception 'approved reconciliation exception disposition actor must match authenticated user context';
      end if;
    end if;
  end if;

  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end;
$$;

-- ============ OBS-V-51-4: attribution columns bounded on all statuses ============
alter table reconciliation_records
  drop constraint if exists reconciliation_records_approved_exception_disposition_ck;
alter table reconciliation_records
  add constraint reconciliation_records_approved_exception_disposition_ck
  check (
    (
      status = 'approved_exception'
      and nullif(btrim(coalesce(approved_exception_reason, '')), '') is not null
      and approved_by is not null
      and approved_exception_at is not null
    )
    or (
      status <> 'approved_exception'
      and approved_by is null
      and approved_exception_reason is null
      and approved_exception_at is null
    )
  );
