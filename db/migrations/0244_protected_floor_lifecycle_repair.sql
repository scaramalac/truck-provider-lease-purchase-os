-- PF-RES-1..4 repair: lifecycle-aware append-only ledger, strict temporal ordering,
-- canonical week-key capacity aggregation, append-only dispute-status events,
-- and non-overlapping settlement periods per contractor.
--
-- Doctrine sources: lane-evidence/cto/pf-res-repair-routing-2026-12-16.md,
-- lane-evidence/cto/pf-res2-temporal-doctrine-2026-12-16.md.

-- ---------- PF-RES-3: append-only dispute-status events ----------
create table settlement_floor_deferral_dispute_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  contractor_id uuid not null,
  settlement_floor_deferral_id uuid not null,
  dispute_status text not null check (dispute_status in ('disputed_frozen','finally_determined')),
  -- Canon outcome mapping (CTO corrected doctrine 2026-12-16): contractor_caused means
  -- the debt is collectible — never floor-shielded, never good-standing-waived — and
  -- recoupment eligibility is restored at final determination; not_contractor_caused
  -- means the remaining balance is written off via deferral_cancellation, never recouped.
  determination_outcome text check (determination_outcome in ('contractor_caused','not_contractor_caused')),
  reason text not null,
  supporting_document_id uuid,
  source_reference text not null,
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (settlement_floor_deferral_id, organization_id) references settlement_floor_deferrals(id, organization_id),
  foreign key (supporting_document_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, source_reference),
  unique (id, organization_id)
);

create index settlement_floor_deferral_dispute_events_deferral_idx
  on settlement_floor_deferral_dispute_events(organization_id, settlement_floor_deferral_id, created_at, id);

-- Derived current dispute state: latest transition event wins over insert-time state.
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
      order by ev.created_at desc, ev.id desc
      limit 1),
    (select d.dispute_status
       from settlement_floor_deferrals d
      where d.organization_id = p_organization_id
        and d.id = p_deferral_id)
  );
$$;

create or replace function validate_settlement_floor_deferral_dispute_event()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  deferral_row record;
  current_status text;
begin
  if TG_OP = 'UPDATE' then
    raise exception 'protected-floor deferral dispute events are append-only';
  end if;
  if nullif(btrim(NEW.reason), '') is null then
    raise exception 'protected-floor dispute transitions require a documented reason';
  end if;
  select d.id, d.contractor_id, d.dispute_status
    into deferral_row
    from settlement_floor_deferrals d
   where d.organization_id = NEW.organization_id
     and d.id = NEW.settlement_floor_deferral_id;
  if not found or deferral_row.contractor_id is distinct from NEW.contractor_id then
    raise exception 'protected-floor dispute event lineage mismatch';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('settlement-floor-deferral:' || NEW.settlement_floor_deferral_id::text, 241));
  current_status := settlement_floor_deferral_current_dispute_status(NEW.organization_id, NEW.settlement_floor_deferral_id);
  if current_status = 'not_disputed' and NEW.dispute_status <> 'disputed_frozen' then
    raise exception 'protected-floor dispute transition requires an existing good-faith dispute lifecycle';
  end if;
  if current_status = 'disputed_frozen' and NEW.dispute_status <> 'finally_determined' then
    raise exception 'a frozen protected-floor dispute may transition only to final determination';
  end if;
  if current_status = 'finally_determined' then
    raise exception 'a finally determined protected-floor dispute is terminal';
  end if;
  if NEW.dispute_status = 'finally_determined' and NEW.determination_outcome is null then
    raise exception 'final determination of a protected-floor dispute requires a documented outcome: contractor_caused (collectible, recoupment eligibility restored) or not_contractor_caused (remaining balance written off, never recouped)';
  end if;
  if NEW.dispute_status = 'disputed_frozen' and NEW.determination_outcome is not null then
    raise exception 'a dispute freeze event must not carry a determination outcome';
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

-- ---------- PF-RES-2/PF-RES-3: recoupment validation on strict temporal ordering,
-- canonical week-key capacity, and derived dispute state ----------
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
       and s.status not in ('void','corrected');
    if week_recoupment_cents + NEW.amount_cents > weekly_cap_cents then
      raise exception 'protected-floor recoupment exceeds 25 percent of the positive amount above the weekly floor';
    end if;
  end if;
  return NEW;
end;
$$;

-- ---------- PF-RES-2: non-overlapping active settlement periods per contractor ----------
alter table settlement_statements
  drop constraint if exists settlement_statements_no_overlap_per_contractor;
alter table settlement_statements
  add constraint settlement_statements_no_overlap_per_contractor
  exclude using gist (
    organization_id with =,
    contractor_id with =,
    daterange(period_start, period_end, '[]') with &&
  ) where (status not in ('void','corrected'));

-- ---------- derived dispute state in the open-balance view ----------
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

-- ---------- runtime privilege registry ----------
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
    values ('protected-floor dispute transitions are append-only immutable dispute lifecycle evidence')
  ) rationale(rationale)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;
