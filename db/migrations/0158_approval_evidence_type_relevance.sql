-- Bound high-impact approval evidence to scope-appropriate evidence types.
-- Subject-specific lineage remains a domain-adoption requirement documented in the architecture.

create or replace function validate_approval_evidence_relevance()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  evidence_type_value text;
begin
  if NEW.evidence_reference_id is null then
    return NEW;
  end if;

  select evidence_type into evidence_type_value
    from public.evidence_references
   where organization_id=NEW.organization_id
     and id=NEW.evidence_reference_id;
  if not found then
    raise exception 'approval evidence must belong to the same organization';
  end if;

  if NEW.approval_scope='legal' and evidence_type_value not in ('legal_approval','licensing') then
    raise exception 'legal approval requires legal approval or licensing evidence';
  end if;
  if NEW.approval_scope='pricing' and evidence_type_value not in ('pricing_approval','legal_approval') then
    raise exception 'pricing approval requires pricing or legal approval evidence';
  end if;
  if NEW.approval_scope='tax_allocation' and evidence_type_value not in ('tax_allocation_approval','tax_filing_confirmation','governmental_confirmation') then
    raise exception 'tax allocation approval requires tax or governmental evidence';
  end if;
  if NEW.approval_scope='payment' and evidence_type_value not in ('payment_receipt','bank_reconciliation') then
    raise exception 'payment approval requires payment receipt or bank reconciliation evidence';
  end if;
  if NEW.approval_scope='custody' and evidence_type_value not in ('custody_acceptance','inspection_report','damage_assessment') then
    raise exception 'custody approval requires custody, inspection, or damage evidence';
  end if;
  if NEW.approval_scope='financial' and evidence_type_value not in ('vendor_invoice','payment_receipt','bank_reconciliation','inspection_report','damage_assessment') then
    raise exception 'financial approval requires financial or loss evidence';
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_approval_evidence_relevance_trigger on approval_events;
create trigger validate_approval_evidence_relevance_trigger
before insert on approval_events
for each row execute function validate_approval_evidence_relevance();
