-- Correction evidence must be exact and reversal journals must be true inverse postings,
-- not merely posted entries loosely linked by reversal_of_id.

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
  compared_line_count integer;
  exact_inverse_line_count integer;
begin
  if TG_OP='INSERT' and NEW.status in ('refunded','reversed') then
    raise exception 'financial correction statuses cannot be inserted directly; record the original charge then immutable correction evidence';
  end if;
  if TG_OP='UPDATE' then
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
      with original_lines as (
        select ledger_account_id,contractor_id,sum(debit_cents) debits,sum(credit_cents) credits
          from public.journal_lines
         where organization_id=NEW.organization_id and journal_entry_id=OLD.journal_entry_id
         group by ledger_account_id,contractor_id
      ), reversal_lines as (
        select ledger_account_id,contractor_id,sum(debit_cents) debits,sum(credit_cents) credits
          from public.journal_lines
         where organization_id=NEW.organization_id and journal_entry_id=NEW.reversal_journal_entry_id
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
      if compared_line_count=0 or exact_inverse_line_count<>compared_line_count then
        raise exception 'settlement reopening reversal journal must exactly inverse the original journal lines';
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
