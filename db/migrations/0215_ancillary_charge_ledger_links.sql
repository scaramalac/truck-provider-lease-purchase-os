-- Ancillary charge ledger linkage is cyclic financial history. The legacy
-- first-link columns on ancillary_service_charge_events remain immutable,
-- synchronized first-cycle facts; complete settlement/reversal history lives here.
-- supporting_document_id is singular and immutable in the charge schema, so its
-- one-cycle-one-document constraint is intentional until charge evidence becomes multi-document.

select set_config('app.actor_type','system',true);

-- Freight replacements are ordered by actual insertion application order rather
-- than created_at: PostgreSQL now() is transaction-start time, so a replacement
-- import transaction can start before the original row yet still apply after it.
alter table freight_transactions
  add column if not exists revision_application_sequence bigint generated always as identity;

create table if not exists ancillary_charge_ledger_links (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  charge_event_id uuid not null,
  link_type text not null check (link_type in ('settlement_line','journal_entry','reversal_journal_entry','supporting_document')),
  cycle_number integer not null check (cycle_number > 0),
  settlement_line_id uuid,
  journal_entry_id uuid,
  reversal_journal_entry_id uuid,
  document_object_id uuid,
  link_source text not null default 'application',
  synthetic boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, charge_event_id, link_type, cycle_number),
  unique (id, organization_id),
  foreign key (charge_event_id, organization_id) references ancillary_service_charge_events(id, organization_id),
  foreign key (settlement_line_id, organization_id) references settlement_lines(id, organization_id),
  foreign key (journal_entry_id, organization_id) references journal_entries(id, organization_id),
  foreign key (reversal_journal_entry_id, organization_id) references journal_entries(id, organization_id),
  foreign key (document_object_id, organization_id) references document_objects(id, organization_id),
  check (
    (link_type = 'settlement_line' and settlement_line_id is not null and journal_entry_id is null and reversal_journal_entry_id is null and document_object_id is null)
    or (link_type = 'journal_entry' and settlement_line_id is null and journal_entry_id is not null and reversal_journal_entry_id is null and document_object_id is null)
    or (link_type = 'reversal_journal_entry' and settlement_line_id is null and journal_entry_id is null and reversal_journal_entry_id is not null and document_object_id is null)
    or (link_type = 'supporting_document' and settlement_line_id is null and journal_entry_id is null and reversal_journal_entry_id is null and document_object_id is not null)
  )
);

create index if not exists ancillary_charge_ledger_links_charge_cycle_idx
  on ancillary_charge_ledger_links(organization_id, charge_event_id, cycle_number, link_type);
create index if not exists ancillary_charge_ledger_links_settlement_line_idx
  on ancillary_charge_ledger_links(organization_id, settlement_line_id)
  where settlement_line_id is not null;
create index if not exists ancillary_charge_ledger_links_journal_entry_idx
  on ancillary_charge_ledger_links(organization_id, journal_entry_id)
  where journal_entry_id is not null;

create or replace function validate_ancillary_charge_ledger_link()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  expected_cycle_number integer;
  original_journal_entry_id uuid;
begin
  if NEW.link_type = 'supporting_document' then
    if NEW.cycle_number <> 1 then
      raise exception 'ancillary charge supporting document ledger links are singular first-cycle facts';
    end if;
  else
    select coalesce(max(existing.cycle_number),0)+1 into expected_cycle_number
      from public.ancillary_charge_ledger_links existing
     where existing.organization_id = NEW.organization_id
       and existing.charge_event_id = NEW.charge_event_id
       and existing.link_type = NEW.link_type;
    if NEW.cycle_number <> expected_cycle_number then
      raise exception 'ancillary charge ledger link cycles must increment sequentially without gaps';
    end if;
  end if;

  if NEW.link_type = 'journal_entry' and not exists (
    select 1
      from public.journal_entries journal
     where journal.organization_id = NEW.organization_id
       and journal.id = NEW.journal_entry_id
       and journal.status in ('posted','reversed')
  ) then
    raise exception 'ancillary charge original journal ledger links require a posted or reversed recognition journal';
  end if;

  if NEW.link_type = 'settlement_line' and not exists (
    select 1
      from public.settlement_lines line
     where line.organization_id = NEW.organization_id
       and line.id = NEW.settlement_line_id
       and line.ancillary_service_charge_event_id = NEW.charge_event_id
  ) then
    raise exception 'ancillary charge settlement ledger link must reference a settlement line for the same charge';
  end if;

  if NEW.link_type = 'reversal_journal_entry' then
    select journal_link.journal_entry_id into original_journal_entry_id
      from public.ancillary_charge_ledger_links journal_link
     where journal_link.organization_id = NEW.organization_id
       and journal_link.charge_event_id = NEW.charge_event_id
       and journal_link.link_type = 'journal_entry'
       and journal_link.cycle_number = NEW.cycle_number;
    if original_journal_entry_id is null then
      raise exception 'ancillary charge reversal ledger link requires an original journal link for the same cycle';
    end if;
    if not exists (
      select 1
        from public.journal_entries reversal_journal
       where reversal_journal.organization_id = NEW.organization_id
         and reversal_journal.id = NEW.reversal_journal_entry_id
         and reversal_journal.status = 'posted'
         and reversal_journal.reversal_of_id = original_journal_entry_id
    ) then
      raise exception 'ancillary charge reversal ledger link must reverse the original journal for the same cycle';
    end if;
  end if;

  return NEW;
end;
$$;

drop trigger if exists validate_ancillary_charge_ledger_link_trigger on ancillary_charge_ledger_links;
create trigger validate_ancillary_charge_ledger_link_trigger
before insert on ancillary_charge_ledger_links
for each row execute function validate_ancillary_charge_ledger_link();

drop trigger if exists ancillary_charge_ledger_links_append_only on ancillary_charge_ledger_links;
create trigger ancillary_charge_ledger_links_append_only
before update or delete on ancillary_charge_ledger_links
for each row execute function prevent_update_delete();

alter table ancillary_charge_ledger_links enable row level security;
alter table ancillary_charge_ledger_links force row level security;
drop policy if exists management_only_tenant_isolation on ancillary_charge_ledger_links;
create policy management_only_tenant_isolation on ancillary_charge_ledger_links
  using (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() = 'management'))
  with check (app_actor_type() = 'system' or (organization_id = app_current_organization_id() and app_actor_type() = 'management'));

-- Charges reopened before this migration may have had their first settlement
-- column nulled even though the immutable settlement line still names the charge.
-- Recover exactly one such line; multiple candidates are ambiguous legacy data
-- and must stop the migration rather than fabricate cycle history.
do $$
begin
  if exists (
    select 1
      from ancillary_service_charge_events charge
      join settlement_lines line
        on line.organization_id=charge.organization_id
       and line.ancillary_service_charge_event_id=charge.id
     where charge.settlement_line_id is null
     group by charge.organization_id,charge.id
    having count(distinct line.id)>1
  ) then
    raise exception 'cannot backfill ancillary first-cycle settlement history for charges with multiple candidate settlement lines';
  end if;
end $$;

insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,link_source,synthetic)
select distinct on (charge.organization_id,charge.id)
       charge.organization_id,charge.id,'settlement_line',1,coalesce(charge.settlement_line_id,line.id),
       case when charge.settlement_line_id is not null then 'backfill_0215' else 'backfill_0215_recovered_line' end,charge.synthetic
  from ancillary_service_charge_events charge
  left join settlement_lines line
    on line.organization_id=charge.organization_id
   and line.ancillary_service_charge_event_id=charge.id
   and charge.settlement_line_id is null
 where coalesce(charge.settlement_line_id,line.id) is not null
   and not exists (
     select 1 from ancillary_charge_ledger_links existing
      where existing.organization_id=charge.organization_id and existing.charge_event_id=charge.id
        and existing.link_type='settlement_line' and existing.cycle_number=1
   )
 order by charge.organization_id,charge.id,line.created_at
on conflict do nothing;

update ancillary_service_charge_events charge
   set settlement_line_id=link.settlement_line_id
  from ancillary_charge_ledger_links link
 where link.organization_id=charge.organization_id
   and link.charge_event_id=charge.id
   and link.link_type='settlement_line'
   and link.cycle_number=1
   and charge.settlement_line_id is null
   -- Terminal correction states revalidate their correction evidence on every
   -- update under the pre-existing charge lifecycle trigger. They cannot be
   -- re-settled, so leave any pre-0208 null pointer untouched rather than make
   -- the upgrade depend on legacy correction evidence shape.
   and charge.status not in ('reversed','refunded');

insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,journal_entry_id,link_source,synthetic)
select charge.organization_id,charge.id,'journal_entry',1,charge.journal_entry_id,'backfill_0215',charge.synthetic
  from ancillary_service_charge_events charge
 where charge.journal_entry_id is not null
   and not exists (
     select 1 from ancillary_charge_ledger_links existing
      where existing.organization_id=charge.organization_id and existing.charge_event_id=charge.id
        and existing.link_type='journal_entry' and existing.cycle_number=1
   )
on conflict do nothing;

insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,reversal_journal_entry_id,link_source,synthetic)
select charge.organization_id,charge.id,'reversal_journal_entry',1,charge.reversal_journal_entry_id,'backfill_0215',charge.synthetic
  from ancillary_service_charge_events charge
 where charge.reversal_journal_entry_id is not null
   and not exists (
     select 1 from ancillary_charge_ledger_links existing
      where existing.organization_id=charge.organization_id and existing.charge_event_id=charge.id
        and existing.link_type='reversal_journal_entry' and existing.cycle_number=1
   )
on conflict do nothing;

insert into ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,document_object_id,link_source,synthetic)
select charge.organization_id,charge.id,'supporting_document',1,charge.supporting_document_id,'backfill_0215',charge.synthetic
  from ancillary_service_charge_events charge
 where charge.supporting_document_id is not null
   and not exists (
     select 1 from ancillary_charge_ledger_links existing
      where existing.organization_id=charge.organization_id and existing.charge_event_id=charge.id
        and existing.link_type='supporting_document' and existing.cycle_number=1
   )
on conflict do nothing;

-- Keep the immutable first-link convenience columns synchronized with cycle-one
-- history on every future write. Application settlement code inserts cycle links
-- first; these existence checks make the trigger a consistency backstop rather
-- than a competing writer.
create or replace function sync_ancillary_charge_first_link_history()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.settlement_line_id is not null and not exists (
    select 1 from public.ancillary_charge_ledger_links link
     where link.organization_id=NEW.organization_id and link.charge_event_id=NEW.id
       and link.link_type='settlement_line' and link.cycle_number=1
  ) then
    insert into public.ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,settlement_line_id,link_source,synthetic)
    values(NEW.organization_id,NEW.id,'settlement_line',1,NEW.settlement_line_id,'charge_first_link',NEW.synthetic)
    on conflict do nothing;
  end if;
  if NEW.journal_entry_id is not null and not exists (
    select 1 from public.ancillary_charge_ledger_links link
     where link.organization_id=NEW.organization_id and link.charge_event_id=NEW.id
       and link.link_type='journal_entry' and link.cycle_number=1
  ) then
    insert into public.ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,journal_entry_id,link_source,synthetic)
    values(NEW.organization_id,NEW.id,'journal_entry',1,NEW.journal_entry_id,'charge_first_link',NEW.synthetic)
    on conflict do nothing;
  end if;
  if NEW.reversal_journal_entry_id is not null and not exists (
    select 1 from public.ancillary_charge_ledger_links link
     where link.organization_id=NEW.organization_id and link.charge_event_id=NEW.id
       and link.link_type='reversal_journal_entry' and link.cycle_number=1
  ) then
    insert into public.ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,reversal_journal_entry_id,link_source,synthetic)
    values(NEW.organization_id,NEW.id,'reversal_journal_entry',1,NEW.reversal_journal_entry_id,'charge_first_link',NEW.synthetic)
    on conflict do nothing;
  end if;
  if NEW.supporting_document_id is not null and not exists (
    select 1 from public.ancillary_charge_ledger_links link
     where link.organization_id=NEW.organization_id and link.charge_event_id=NEW.id
       and link.link_type='supporting_document' and link.cycle_number=1
  ) then
    insert into public.ancillary_charge_ledger_links(organization_id,charge_event_id,link_type,cycle_number,document_object_id,link_source,synthetic)
    values(NEW.organization_id,NEW.id,'supporting_document',1,NEW.supporting_document_id,'charge_first_link',NEW.synthetic)
    on conflict do nothing;
  end if;
  return NEW;
end;
$$;

drop trigger if exists sync_ancillary_charge_first_link_history_trigger on ancillary_service_charge_events;
create trigger sync_ancillary_charge_first_link_history_trigger
after insert or update of settlement_line_id,journal_entry_id,reversal_journal_entry_id,supporting_document_id on ancillary_service_charge_events
for each row execute function sync_ancillary_charge_first_link_history();

drop function if exists ancillary_charge_cycle_journal_lineage(uuid,uuid);
create or replace function ancillary_charge_cycle_journal_lineage(
  p_organization_id uuid,
  p_charge_event_id uuid,
  out settlement_cycle_number integer,
  out original_journal_entry_id uuid,
  out reversal_journal_entry_id uuid
)
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  select max(link.cycle_number) into settlement_cycle_number
    from public.ancillary_charge_ledger_links link
   where link.organization_id = p_organization_id
     and link.charge_event_id = p_charge_event_id
     and link.link_type = 'settlement_line';

  if settlement_cycle_number is null then
    original_journal_entry_id := null;
    reversal_journal_entry_id := null;
    return;
  end if;

  select link.journal_entry_id into original_journal_entry_id
    from public.ancillary_charge_ledger_links link
   where link.organization_id = p_organization_id
     and link.charge_event_id = p_charge_event_id
     and link.link_type = 'journal_entry'
     and link.cycle_number = settlement_cycle_number;

  select link.reversal_journal_entry_id into reversal_journal_entry_id
    from public.ancillary_charge_ledger_links link
   where link.organization_id = p_organization_id
     and link.charge_event_id = p_charge_event_id
     and link.link_type = 'reversal_journal_entry'
     and link.cycle_number = settlement_cycle_number;
end;
$$;

-- Repeat-cycle exact reversal validation uses ledger links when they exist.

create or replace function ancillary_reversal_journal_exact(
  p_organization_id uuid,
  p_original_journal_entry_id uuid,
  p_reversal_journal_entry_id uuid,
  p_charge_event_id uuid
)
returns boolean
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  original_journal record;
  reversal_journal record;
  original_batch record;
  reversal_batch record;
  original_period_status text;
  compared_line_count integer;
  exact_inverse_line_count integer;
begin
  if p_original_journal_entry_id is null or p_reversal_journal_entry_id is null then
    return false;
  end if;
  select * into original_journal
    from public.journal_entries
   where organization_id=p_organization_id
     and id=p_original_journal_entry_id;
  select * into reversal_journal
    from public.journal_entries
   where organization_id=p_organization_id
     and id=p_reversal_journal_entry_id;
  if original_journal.id is null or reversal_journal.id is null
    or reversal_journal.status is distinct from 'posted'
    or reversal_journal.reversal_of_id is distinct from original_journal.id
    or reversal_journal.legal_entity_id is distinct from original_journal.legal_entity_id then
    return false;
  end if;

  select * into original_batch
    from public.posting_batches
   where organization_id=p_organization_id
     and id=original_journal.posting_batch_id;
  select * into reversal_batch
    from public.posting_batches
   where organization_id=p_organization_id
     and id=reversal_journal.posting_batch_id;
  if original_batch.id is null or reversal_batch.id is null
    or reversal_batch.legal_entity_id is distinct from original_batch.legal_entity_id
    or reversal_batch.source_type is distinct from original_batch.source_type then
    return false;
  end if;

  if reversal_journal.accounting_period_id is distinct from original_journal.accounting_period_id then
    select status into original_period_status
      from public.accounting_periods
     where organization_id=p_organization_id
       and id=original_journal.accounting_period_id;
    if original_period_status is distinct from 'closed' then
      return false;
    end if;
  end if;

  if exists (
    select 1
      from public.ancillary_service_charge_events other_charge
     where other_charge.organization_id=p_organization_id
       and other_charge.id<>p_charge_event_id
       and other_charge.status not in ('reversed','cancelled')
       and (
         other_charge.journal_entry_id=p_original_journal_entry_id
         or exists (
           select 1
             from public.ancillary_charge_ledger_links other_link
            where other_link.organization_id=p_organization_id
              and other_link.charge_event_id=other_charge.id
              and other_link.link_type='journal_entry'
              and other_link.journal_entry_id=p_original_journal_entry_id
         )
       )
       and not exists (
         select 1
           from public.ancillary_charge_ledger_links other_original_link
           join public.ancillary_charge_ledger_links other_reversal_link
             on other_reversal_link.organization_id=other_original_link.organization_id
            and other_reversal_link.charge_event_id=other_original_link.charge_event_id
            and other_reversal_link.cycle_number=other_original_link.cycle_number
            and other_reversal_link.link_type='reversal_journal_entry'
          where other_original_link.organization_id=p_organization_id
            and other_original_link.charge_event_id=other_charge.id
            and other_original_link.link_type='journal_entry'
            and other_original_link.journal_entry_id=p_original_journal_entry_id
            and other_reversal_link.reversal_journal_entry_id=p_reversal_journal_entry_id
       )
  ) then
    return false;
  end if;

  with original_lines as (
    select ledger_account_id,contractor_id,sum(debit_cents) debits,sum(credit_cents) credits
      from public.journal_lines
     where organization_id=p_organization_id and journal_entry_id=p_original_journal_entry_id
     group by ledger_account_id,contractor_id
  ), reversal_lines as (
    select ledger_account_id,contractor_id,sum(debit_cents) debits,sum(credit_cents) credits
      from public.journal_lines
     where organization_id=p_organization_id and journal_entry_id=p_reversal_journal_entry_id
     group by ledger_account_id,contractor_id
  ), compared as (
    select coalesce(original_lines.debits,0) original_debits,
           coalesce(original_lines.credits,0) original_credits,
           coalesce(reversal_lines.debits,0) reversal_debits,
           coalesce(reversal_lines.credits,0) reversal_credits
      from original_lines
      full join reversal_lines
        on reversal_lines.ledger_account_id=original_lines.ledger_account_id
       and reversal_lines.contractor_id is not distinct from original_lines.contractor_id
  )
  select count(*),count(*) filter (where original_debits=reversal_credits and original_credits=reversal_debits)
    into compared_line_count,exact_inverse_line_count
    from compared;
  return compared_line_count>0 and exact_inverse_line_count=compared_line_count;
end;
$$;

create or replace function validate_ancillary_charge_consent_lineage()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  election_status text;
  refund_evidence_total bigint;
  reversal_journal record;
  resolution_count integer;
  compared_line_count integer;
  exact_inverse_line_count integer;
  cycle_lineage record;
  effective_original_journal_entry_id uuid;
  effective_reversal_journal_entry_id uuid;
begin
  if TG_OP='INSERT' and NEW.status in ('refunded','reversed','held') then
    raise exception 'financial correction statuses cannot be inserted directly; record the original charge then immutable correction evidence';
  end if;
  if TG_OP='UPDATE' then
    select * into cycle_lineage
      from public.ancillary_charge_cycle_journal_lineage(NEW.organization_id,NEW.id);
    if cycle_lineage.settlement_cycle_number is null then
      effective_original_journal_entry_id := OLD.journal_entry_id;
      effective_reversal_journal_entry_id := NEW.reversal_journal_entry_id;
    else
      effective_original_journal_entry_id := cycle_lineage.original_journal_entry_id;
      effective_reversal_journal_entry_id := cycle_lineage.reversal_journal_entry_id;
    end if;

    if NEW.status='refunded' then
      if OLD.status not in ('invoiced','settled','paid','refunded') then
        raise exception 'refund status requires an invoiced, settled, paid, or previously refunded charge';
      end if;
      select coalesce(sum(financial.amount_cents),0) into refund_evidence_total
        from public.ancillary_service_financial_events financial
       where financial.organization_id=NEW.organization_id
         and financial.charge_event_id=NEW.id
         and financial.event_type='refund'
         and financial.status not in ('cancelled','reversed');
      if NEW.refund_cents<=0 or refund_evidence_total<NEW.refund_cents then
        raise exception 'refund status requires immutable refund correction evidence covering the refunded amount';
      end if;
    end if;

    if NEW.status='reversed' then
      if OLD.status in ('pending_authorization','cancelled','reversed') then
        raise exception 'reversal status requires a financial charge that was authorized or later';
      end if;
      if not exists (
        select 1
          from public.ancillary_service_financial_events financial
         where financial.organization_id=NEW.organization_id
           and financial.charge_event_id=NEW.id
           and financial.event_type='reversal'
           and financial.amount_cents=NEW.contractor_charge_cents
           and financial.status not in ('cancelled','reversed')
      ) then
        raise exception 'reversal status requires exact immutable reversal correction evidence';
      end if;
      if effective_original_journal_entry_id is not null
        and not public.ancillary_reversal_journal_exact(NEW.organization_id,effective_original_journal_entry_id,effective_reversal_journal_entry_id,NEW.id) then
        raise exception 'reversal status requires an exact posted reversal journal with matching entity, period, batch, and charge lineage';
      end if;
    end if;

    if NEW.status='authorized' and OLD.status in ('settled','paid') then
      -- Pass-through-only charges can settle without a recognition journal. Those
      -- cycles have no journal to reverse; journal-bearing cycles remain exact.
      -- Boundary: exact reversal linkage is database-enforced only for cycles
      -- with a recognition journal. Pass-through-only reopening is currently
      -- application-controlled because those cycles have no journal to reverse.
      -- HIGH-PRIORITY PRODUCTION FOLLOW-UP: classify pass-through positively
      -- and require an immutable reopening/correction artifact before production use.
      if effective_original_journal_entry_id is not null then
        if effective_reversal_journal_entry_id is null then
          raise exception 'settlement reopening requires a linked posted reversal journal';
        end if;
        if not public.ancillary_reversal_journal_exact(NEW.organization_id,effective_original_journal_entry_id,effective_reversal_journal_entry_id,NEW.id) then
          raise exception 'settlement reopening requires an exact posted reversal journal with matching entity, period, batch, and charge lineage';
        end if;
      end if;
    end if;
  end if;

  if TG_OP='UPDATE' and OLD.status='held' and NEW.status is distinct from OLD.status then
    select count(*) into resolution_count
      from public.ancillary_service_financial_events financial
      join public.approval_events approval
        on approval.organization_id=financial.organization_id
       and approval.id=financial.approval_event_id
     where financial.organization_id=NEW.organization_id
       and financial.charge_event_id=NEW.id
       and financial.event_type='hold_resolution'
       and financial.amount_cents=NEW.contractor_charge_cents
       and financial.status='approved'
       and public.ancillary_financial_approval_current(NEW.organization_id,NEW.id,approval.id);
    if resolution_count=0 then
      raise exception 'held ancillary charges require exact independently approved hold-resolution evidence before status advancement';
    end if;
  end if;

  select status into election_status
    from public.contractor_service_elections
   where organization_id=NEW.organization_id
     and id=NEW.contractor_service_election_id
   for update;
  if election_status is null then
    raise exception 'ancillary charge election must belong to the same organization';
  end if;
  if election_status = 'legacy_evidence_required' then
    if TG_OP = 'UPDATE' and NEW.status in ('cancelled','disputed','reversed','refunded','held') then
      return NEW;
    end if;
    raise exception 'ancillary charges cannot be created or advanced for quarantined consent lineage';
  end if;
  if election_status <> 'active' then
    if TG_OP='INSERT' then
      raise exception 'ancillary charges require an active service election before charge creation or advancement';
    end if;
    if TG_OP='UPDATE' then
      if NEW.status in ('cancelled','disputed','reversed','refunded','held') then
        return NEW;
      end if;
      if NEW.status in ('authorized','invoiced','settled','paid') then
        -- Already-invoiced financial facts must remain correctable and payable through their
        -- original settlement/reversal lifecycle; only new authorization or draft inclusion is blocked.
        if OLD.status = NEW.status
          or (OLD.status='invoiced' and NEW.status in ('settled','paid'))
          or (OLD.status='settled' and NEW.status in ('paid','authorized'))
          or (OLD.status='paid' and NEW.status='authorized') then
          return NEW;
        end if;
        raise exception 'ancillary charges require an active service election before authorization or settlement advancement';
      end if;
    end if;
  end if;
  return NEW;
end;
$$;
