-- PF-RES posting-activation lifecycle repair (frozen packet sections 5/6/9 +
-- OBS-V-51-1/4). Three database-layer repairs:
--
-- 1. PF-RES-1 lighter split, view half: deferral facts persist at draft as
--    intent records with full lineage, but the open-balances economic view only
--    admits deferrals whose origin settlement statement is posted. Draft- (or
--    corrected-/void-) originated facts are economically inert: they cannot be
--    swept, cannot affect portal balances, and never consume capacity. The
--    recoupment-event insertion half of the split lives in the application
--    layer (posting transaction, :posting-activation source references).
--
-- 2. OBS-V-51-1: reconciliation 'open' was an absorbing state — the 0243
--    disposition trigger immutability wall rejects every status transition
--    except exception -> approved_exception, so a settlement-linked 'open' row
--    deadlocked approval with no lawful exit. The repair admits the triage
--    transition open -> exception. It is a triage act, not a disposition: the
--    attribution fields (approved_by / approved_exception_reason /
--    approved_exception_at) must remain NULL across it, exactly as the existing
--    CHECK intends. Once triaged to exception, the existing attributed
--    disposition path governs.
--
-- 3. OBS-V-51-4: the 0243 CHECK left approved_by unbounded on non-approved
--    rows (reason/at were null-constrained, the actor column was not). The
--    constraint is extended so attribution columns are only meaningful on the
--    lawful exception -> approved_exception disposition path.

-- ---------- 1. origin-posted economic view ----------
create or replace view settlement_floor_deferral_open_balances as
select d.organization_id,
       d.contractor_id,
       d.id settlement_floor_deferral_id,
       d.origin_settlement_statement_id,
       d.source_line_type,
       d.waterfall_tier,
       coalesce(latest_dispute.dispute_status, d.dispute_status) dispute_status,
       d.description,
       d.contractual_basis,
       d.amount_cents original_deferral_cents,
       coalesce(events.recouped_cents,0) recouped_cents,
       coalesce(events.waived_or_cancelled_cents,0) waived_or_cancelled_cents,
       d.amount_cents - coalesce(events.reduction_cents,0) amount_outstanding_cents,
       d.created_at
  from settlement_floor_deferrals d
  -- PF-RES-1 lighter split: a deferral becomes economically visible only when
  -- its origin settlement actually posted. Draft/pending/approved origin rows
  -- are intent records; void/corrected origins never activated or stopped
  -- collecting. The fact rows themselves persist as audit-honest evidence.
  join settlement_statements origin_activation
    on origin_activation.organization_id=d.organization_id
   and origin_activation.id=d.origin_settlement_statement_id
   and origin_activation.status='posted'
  cross join lateral (
    select coalesce((
      select mapping.actor_class
        from public.runtime_actor_role_policy mapping
       where mapping.role_name = session_user
         and mapping.enabled
    ), 'anonymous') actor_class
  ) session_actor
  left join lateral (
    select ev.dispute_status
      from settlement_floor_deferral_dispute_events ev
     where ev.organization_id=d.organization_id
       and ev.settlement_floor_deferral_id=d.id
     order by ev.created_at desc, ev.id desc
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

-- ---------- 2/3. reconciliation lifecycle repair ----------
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

create or replace function public.enforce_reconciliation_exception_disposition()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  disposition_transition boolean := false;
  actor_lane text;
begin
  -- session_user, not current_user, identifies the connected credential lane.
  -- This prevents a SECURITY DEFINER function owned by the migration role from
  -- inheriting the migration-lane restore exception for a runtime caller.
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
      and NEW.approved_by is null
      and NEW.approved_exception_reason is null
      and NEW.approved_exception_at is null
    then
      -- OBS-V-51-1 triage transition: lawful, unattributed, narrow. It only
      -- reclassifies the row for human disposition; nothing is approved here.
      disposition_transition := false;
    elsif NEW.status is distinct from OLD.status
      or NEW.approved_by is distinct from OLD.approved_by
      or NEW.approved_exception_reason is distinct from OLD.approved_exception_reason
      or NEW.approved_exception_at is distinct from OLD.approved_exception_at
    then
      raise exception 'reconciliation status and disposition metadata are immutable except open-to-exception triage and exception-to-approved-exception disposition';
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

-- ---------- activation/capacity tightening ----------
-- Recoupment is lawful only against economically active deferrals: the origin
-- settlement must have posted. And canonical-week capacity counts only events
-- whose recouping statement is posted (cash-collection concept per the frozen
-- packet doctrine pin) — the previous void/corrected-only exclusion admitted
-- legacy draft-time events that never represented collected cash.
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
  positive_above_floor_cents bigint;
  weekly_cap_cents bigint;
  origin_period_start date;
  derived_dispute_status text;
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
    select ss.contractor_id,ss.protected_floor_applied,ss.protected_floor_cents,ss.cash_before_recoupment_cents,ss.period_start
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
    derived_dispute_status := settlement_floor_deferral_current_dispute_status(NEW.organization_id, NEW.settlement_floor_deferral_id);
    if derived_dispute_status='disputed_frozen' then
      raise exception 'disputed protected-floor deferral amounts remain frozen and must not be collected';
    end if;
    select origin_ss.period_start
      into origin_period_start
      from settlement_statements origin_ss
     where origin_ss.organization_id=NEW.organization_id
       and origin_ss.id=deferral_row.origin_settlement_statement_id;
    if origin_period_start is null or not (statement_row.period_start > origin_period_start) then
      raise exception 'protected-floor deferral may be recouped only in a settlement week strictly later than its origin week';
    end if;
    -- Activation validation: recoupment is lawful only against economically active
    -- deferrals. Under the posting-activation split the sweep never emits lines for
    -- unposted origins, so this can only be reached by direct-fixture poisoning —
    -- which is exactly the surface this trigger exists to close.
    if (select origin_ss.status from settlement_statements origin_ss
         where origin_ss.organization_id=NEW.organization_id
           and origin_ss.id=deferral_row.origin_settlement_statement_id) is distinct from 'posted' then
      raise exception 'protected-floor deferral is not economically active: its origin settlement has not posted';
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
    -- Canonical week key: the recouping settlement period_start. Capacity aggregates per
    -- contractor per week across every active (non-void, non-corrected) statement sharing
    -- that week key, never per statement row.
    select coalesce(sum(e.amount_cents),0)
      into week_recoupment_cents
      from settlement_floor_deferral_events e
      join settlement_statements s
        on s.organization_id=e.organization_id
       and s.id=e.settlement_statement_id
     where e.organization_id=NEW.organization_id
       and e.contractor_id=NEW.contractor_id
       and e.event_type='recoupment'
       and s.period_start = statement_row.period_start
       and s.status='posted';
    if week_recoupment_cents + NEW.amount_cents > weekly_cap_cents then
      raise exception 'protected-floor recoupment exceeds 25 percent of the positive amount above the weekly floor';
    end if;
  end if;
  return NEW;
end;
$$;
