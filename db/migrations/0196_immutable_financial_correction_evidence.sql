-- Financial corrections must be represented by immutable typed artifacts and, for
-- settlement reopening, a posted reversal journal linked to the original recognition.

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
begin
  if TG_OP='UPDATE' and NEW.status is distinct from OLD.status then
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
           and financial.amount_cents>0
           and financial.status not in ('cancelled','reversed')
      ) then
        raise exception 'reversal status requires immutable reversal correction evidence';
      end if;
    end if;

    if NEW.status='authorized' and OLD.status in ('settled','paid') then
      if OLD.journal_entry_id is null or NEW.reversal_journal_entry_id is null then
        raise exception 'settlement reopening requires a linked posted reversal journal';
      end if;
      select journal.status,journal.reversal_of_id into reversal_journal
        from public.journal_entries journal
       where journal.organization_id=NEW.organization_id
         and journal.id=NEW.reversal_journal_entry_id;
      if reversal_journal.status is distinct from 'posted'
        or reversal_journal.reversal_of_id is distinct from OLD.journal_entry_id then
        raise exception 'settlement reopening requires a linked posted reversal journal';
      end if;
    end if;
  end if;

  select status into election_status
    from public.contractor_service_elections
   where organization_id=NEW.organization_id
     and id=NEW.contractor_service_election_id;
  if election_status is null then
    raise exception 'ancillary charge election must belong to the same organization';
  end if;
  if election_status = 'legacy_evidence_required' then
    if TG_OP = 'UPDATE' and NEW.status in ('cancelled','disputed','reversed','refunded') then
      return NEW;
    end if;
    raise exception 'ancillary charges cannot be created or advanced for quarantined consent lineage';
  end if;
  if election_status <> 'active' then
    if TG_OP='INSERT' and NEW.status in ('authorized','invoiced','settled','paid') then
      raise exception 'ancillary charges require an active service election before authorization or settlement advancement';
    end if;
    if TG_OP='UPDATE' then
      if NEW.status in ('cancelled','disputed','reversed','refunded') then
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

create or replace function protect_ancillary_financial_event_immutability()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  raise exception 'ancillary financial events are immutable; record a correction or reversal event instead';
end;
$$;

drop trigger if exists protect_ancillary_financial_event_immutability on ancillary_service_financial_events;
create trigger protect_ancillary_financial_event_immutability
  before update or delete on ancillary_service_financial_events
  for each row execute function protect_ancillary_financial_event_immutability();
