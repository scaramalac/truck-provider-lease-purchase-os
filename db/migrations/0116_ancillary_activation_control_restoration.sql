-- Restore the later ancillary eligibility/regulated-compensation controls while retaining
-- the Phase 11 legal-execution authorization gate. Migration 0114 unintentionally replaced
-- the then-current function body; this composes all three control layers explicitly.

create or replace function enforce_ancillary_charge_activation() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  service_active boolean;
  service_required_legal boolean;
  service_legal_status text;
  service_legal_evidence uuid;
  election_eligibility text;
begin
  if (
    (tg_op = 'INSERT' and NEW.status in ('authorized','invoiced','settled','paid'))
    or (tg_op = 'UPDATE' and OLD.status = 'pending_authorization' and NEW.status = 'authorized')
  ) then
    select active,required_legal_approval,legal_approval_status,legal_evidence_document_id
      into service_active,service_required_legal,service_legal_status,service_legal_evidence
      from ancillary_service_catalog
      where id = NEW.service_catalog_id and organization_id = NEW.organization_id;
    if service_active is not true or (service_required_legal and service_legal_status <> 'approved') then
      raise exception 'ancillary charge authorization requires an active approved service';
    end if;
    if (NEW.commission_revenue_cents + NEW.referral_revenue_cents) > 0
       and (service_legal_status <> 'approved' or service_legal_evidence is null) then
      raise exception 'ancillary regulated compensation requires approved legal evidence';
    end if;
    select eligibility_status into election_eligibility
      from contractor_service_elections
      where id = NEW.contractor_service_election_id and organization_id = NEW.organization_id;
    if election_eligibility not in ('verified','not_applicable') then
      raise exception 'ancillary charge authorization requires verified contractor eligibility';
    end if;
    if legal_gate_enforced_for_row(NEW.synthetic)
       and not legal_stage_execution_complete(NEW.organization_id, NEW.contractor_id, null, array['binding_agreement_execution','optional_service_elections'], NEW.synthetic) then
      raise exception 'ancillary charge authorization blocked until executed optional-service legal authorization is verified';
    end if;
  end if;
  return NEW;
end;
$$;
