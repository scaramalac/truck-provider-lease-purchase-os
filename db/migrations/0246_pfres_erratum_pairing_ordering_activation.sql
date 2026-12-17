-- PF-RES erratum completion (CTO 99b0b68 ratification erratum + Pluto c66a637 blueprint
-- as amended by 604dd14 — the frozen implementation contract):
--   * structured reverses_event_id lineage with fail-loud backfill (MANDATORY)
--   * legacy neutralization of unposted draft-era recoupment rows (MANDATORY, C-3 corrected)
--   * exact-one / exact-amount reversal pairing enforcement (MANDATORY)
--   * deterministic dispute-event ordering via event_seq (MANDATORY)
--   * week-scoped advisory lock + posted-only active-event canonical-week capacity
--   * recouping-statement posted gate and C-1 not_contractor_caused trigger rejection
--   * posting-integrity assertion function for the posting-time exact-one validation
-- 0242-0245 are immutable; this migration is purely additive.

-- ============ 1. deterministic dispute-event ordering ============
alter table settlement_floor_deferral_dispute_events
  add column if not exists event_seq bigint generated always as identity;

-- the derived-state machine must order by the machine sequence, not created_at ties
create or replace function settlement_floor_deferral_current_dispute_status(p_organization_id uuid, p_deferral_id uuid)
returns text
language sql
stable
security invoker
set search_path = pg_catalog, public
as $$
  select coalesce(
    (select ev.dispute_status
       from settlement_floor_deferral_dispute_events ev
      where ev.organization_id = p_organization_id
        and ev.settlement_floor_deferral_id = p_deferral_id
      order by ev.event_seq desc
      limit 1),
    (select d.dispute_status
       from settlement_floor_deferrals d
      where d.organization_id = p_organization_id
        and d.id = p_deferral_id)
  );
$$;

-- ============ 2. structured reversal pairing lineage ============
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
create index if not exists settlement_floor_deferral_events_reverses_idx
  on settlement_floor_deferral_events(organization_id, reverses_event_id)
  where reverses_event_id is not null;

-- ============ 3. fail-loud backfill of pre-existing reversal rows ============
-- correction rows carry the parseable suffix ':floor-recoupment-<event-id>'; void rows
-- carry the original source_reference plus terminal ':void-reversal'. Rows whose pairing
-- cannot be determined exactly fail the migration rather than gaining approximate lineage.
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
        and original.settlement_floor_deferral_id=reversal.settlement_floor_deferral_id
   );

update settlement_floor_deferral_events reversal
   set reverses_event_id = original.id
  from settlement_floor_deferral_events original
 where reversal.event_type='recoupment_reversal'
   and reversal.reverses_event_id is null
   and reversal.source_reference like '%:void-reversal'
   and original.organization_id=reversal.organization_id
   and original.settlement_floor_deferral_id=reversal.settlement_floor_deferral_id
   and original.event_type='recoupment'
   and original.source_reference = left(reversal.source_reference, -length(':void-reversal'));

do $$
declare
  unpaired_count bigint;
begin
  select count(*) into unpaired_count
    from settlement_floor_deferral_events reversal
   where reversal.event_type='recoupment_reversal'
     and reversal.reverses_event_id is null;
  if unpaired_count > 0 then
    raise exception 'migration 0246 fail-loud: % pre-existing recoupment reversal rows have no derivable exact pairing; manual lineage repair required before this migration can apply', unpaired_count;
  end if;
  if exists (
    select 1
      from settlement_floor_deferral_events reversal
      join settlement_floor_deferral_events original
        on original.organization_id=reversal.organization_id
       and original.id=reversal.reverses_event_id
     where reversal.event_type='recoupment_reversal'
       and (original.event_type<>'recoupment'
         or original.settlement_floor_deferral_id is distinct from reversal.settlement_floor_deferral_id
         or original.amount_cents is distinct from reversal.amount_cents)
  ) then
    raise exception 'migration 0246 fail-loud: pre-existing reversal rows pair to non-recoupment, cross-deferral, or amount-mismatched originals; manual lineage repair required';
  end if;
end $$;

alter table settlement_floor_deferral_events enable trigger user;

-- ============ 4. neutralize legacy unposted draft-era recoupment rows ============
-- Pre-repair code inserted recoupment events at draft time. Those rows are economically
-- inert while unposted but would doubly activate alongside posting-time reconstruction
-- when the statement later posts. Neutralize them unconditionally with exact compensating
-- reversals carrying deterministic migration marker lineage. The reversal rows carry no
-- statement linkage, so the posting gate cannot fire on them; when the statement later
-- posts, postSettlementAction writes fresh ':posting-activation' events and the
-- exact-one assertion sees exactly one ACTIVE event per line because neutralized pairs
-- are reversal-linked and invisible to active-event semantics.
insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,event_type,amount_cents,reason,source_reference,reverses_event_id,synthetic)
select e.organization_id, e.contractor_id, e.settlement_floor_deferral_id, 'recoupment_reversal', e.amount_cents,
       'migration 0246: neutralize draft-era recoupment pending post-time activation',
       'migration-0246-neutralize:' || e.id::text, e.id, e.synthetic
  from settlement_floor_deferral_events e
  join settlement_statements ss
    on ss.organization_id=e.organization_id and ss.id=e.settlement_statement_id
 where e.event_type='recoupment'
   and ss.status in ('draft','pending_review','approved')
   and not exists (
     select 1 from settlement_floor_deferral_events prior
      where prior.organization_id=e.organization_id and prior.reverses_event_id=e.id
   );

-- ============ 5. posting-integrity assertion (posting-time exact-one validation) ============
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

-- ============ 6. event trigger: posted gate + C-1 + week lock + active capacity + pairing ============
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

-- ============ 7. open-balances view: deterministic dispute derivation ordering ============
-- exact 0245 shape preserved (activation join, actor-class visibility filtering, event
-- netting); the only amendment is ordering the latest-dispute derivation by the machine
-- sequence event_seq instead of created_at ties.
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
     order by ev.event_seq desc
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
