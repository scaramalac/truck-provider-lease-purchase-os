-- Ancillary charge base facts are immutable financial facts. Corrections must
-- use typed financial events and controlled reversal/refund lifecycle states.

create or replace function protect_ancillary_charge_fact_immutability()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if TG_OP='DELETE' then
    raise exception 'ancillary charge financial facts cannot be deleted; use controlled cancellation or reversal';
  end if;

  if NEW.contractor_service_election_id is distinct from OLD.contractor_service_election_id
    or NEW.contractor_id is distinct from OLD.contractor_id
    or NEW.service_catalog_id is distinct from OLD.service_catalog_id
    or NEW.responsible_legal_entity_id is distinct from OLD.responsible_legal_entity_id
    or NEW.invoice_number is distinct from OLD.invoice_number
    or NEW.service_date is distinct from OLD.service_date
    or NEW.period_start is distinct from OLD.period_start
    or NEW.period_end is distinct from OLD.period_end
    or NEW.quantity is distinct from OLD.quantity
    or NEW.unit_charge_cents is distinct from OLD.unit_charge_cents
    or NEW.contractor_charge_cents is distinct from OLD.contractor_charge_cents
    or NEW.government_fee_cents is distinct from OLD.government_fee_cents
    or NEW.premium_reimbursement_cents is distinct from OLD.premium_reimbursement_cents
    or NEW.commercial_revenue_cents is distinct from OLD.commercial_revenue_cents
    or NEW.commission_revenue_cents is distinct from OLD.commission_revenue_cents
    or NEW.referral_revenue_cents is distinct from OLD.referral_revenue_cents
    or NEW.direct_cost_cents is distinct from OLD.direct_cost_cents
    or NEW.incremental_administration_cost_cents is distinct from OLD.incremental_administration_cost_cents
    or NEW.tax_collected_cents is distinct from OLD.tax_collected_cents
    or NEW.discount_credit_cents is distinct from OLD.discount_credit_cents
    or NEW.contractual_basis is distinct from OLD.contractual_basis
    or NEW.source_reference is distinct from OLD.source_reference
    or NEW.synthetic is distinct from OLD.synthetic then
    raise exception 'ancillary charge identity, linkage, service, amount, and source facts are immutable';
  end if;

  if NEW.refund_cents is distinct from OLD.refund_cents then
    if NEW.status<>'refunded' or NEW.refund_cents<OLD.refund_cents then
      raise exception 'ancillary charge refund totals may only increase through controlled refund correction status';
    end if;
  end if;

  if OLD.supporting_document_id is not null and NEW.supporting_document_id is distinct from OLD.supporting_document_id then
    raise exception 'ancillary charge supporting document lineage is immutable once linked';
  end if;
  if OLD.settlement_line_id is not null and NEW.settlement_line_id is distinct from OLD.settlement_line_id then
    raise exception 'ancillary charge settlement lineage is immutable once linked';
  end if;
  if OLD.journal_entry_id is not null and NEW.journal_entry_id is distinct from OLD.journal_entry_id then
    raise exception 'ancillary charge journal lineage is immutable once linked';
  end if;
  if OLD.reversal_journal_entry_id is not null and NEW.reversal_journal_entry_id is distinct from OLD.reversal_journal_entry_id then
    raise exception 'ancillary charge reversal journal lineage is immutable once linked';
  end if;

  return NEW;
end;
$$;

drop trigger if exists protect_ancillary_charge_fact_immutability_trigger on ancillary_service_charge_events;
create trigger protect_ancillary_charge_fact_immutability_trigger
before update or delete on ancillary_service_charge_events
for each row execute function protect_ancillary_charge_fact_immutability();
