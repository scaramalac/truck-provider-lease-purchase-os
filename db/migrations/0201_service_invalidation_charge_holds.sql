-- Service invalidation must place open charges into explicit immutable financial holds
-- and suspended elections must not silently accept new charges.

create or replace function suspend_ancillary_elections_for_service_invalidation()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.active is not true or (NEW.required_legal_approval and NEW.legal_approval_status <> 'approved') then
    update public.contractor_service_elections election
       set status='suspended',updated_at=now()
     where election.organization_id=NEW.organization_id
       and election.service_catalog_id=NEW.id
       and election.status='active';

    with held as (
      update public.ancillary_service_charge_events charge
         set status='disputed',
             dispute_reason=coalesce(charge.dispute_reason,'Service invalidation hold: ancillary service was deactivated or lost required legal approval'),
             updated_at=now()
        from public.contractor_service_elections election
       where election.organization_id=NEW.organization_id
         and election.id=charge.contractor_service_election_id
         and election.service_catalog_id=NEW.id
         and election.status='suspended'
         and charge.organization_id=NEW.organization_id
         and charge.status in ('pending_authorization','authorized')
       returning charge.id,charge.contractor_charge_cents,charge.responsible_legal_entity_id
    )
    insert into public.ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic)
    select NEW.organization_id,held.id,'dispute',held.contractor_charge_cents,held.responsible_legal_entity_id,current_date,'recorded','Service invalidation financial hold for ancillary service ' || NEW.id::text,true
      from held;
  end if;
  return NEW;
end;
$$;

drop trigger if exists ancillary_service_invalidation_suspends_elections on ancillary_service_catalog;
create trigger ancillary_service_invalidation_suspends_elections
after update of active,required_legal_approval,legal_approval_status on ancillary_service_catalog
for each row execute function suspend_ancillary_elections_for_service_invalidation();

-- Sweep already-suspended elections so open charges cannot later resume silently after reactivation.
with held as (
  update ancillary_service_charge_events charge
     set status='disputed',
         dispute_reason=coalesce(charge.dispute_reason,'Service invalidation hold: existing suspended election requires fresh adjudication'),
         updated_at=now()
    from contractor_service_elections election
   where election.organization_id=charge.organization_id
     and election.id=charge.contractor_service_election_id
     and election.status='suspended'
     and charge.status in ('pending_authorization','authorized')
   returning charge.id,charge.organization_id,charge.contractor_charge_cents,charge.responsible_legal_entity_id
)
insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic)
select held.organization_id,held.id,'dispute',held.contractor_charge_cents,held.responsible_legal_entity_id,current_date,'recorded','Migration sweep: service invalidation financial hold',true
  from held;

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
    if TG_OP='INSERT' then
      raise exception 'ancillary charges require an active service election before charge creation or advancement';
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
