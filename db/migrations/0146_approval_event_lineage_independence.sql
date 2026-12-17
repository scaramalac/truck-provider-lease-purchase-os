-- Approval decisions require distinct preparer/reviewer/approver actors and exact correction lineage.

create or replace function validate_approval_event()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  prior_event record;
begin
  if not exists (
    select 1 from public.organization_memberships om
     where om.organization_id=NEW.organization_id
       and om.user_id=NEW.actor_user_id
       and om.membership_status='active'
  ) then
    raise exception 'approval actor must be an active organization member';
  end if;

  if NEW.prior_event_id is not null then
    select * into prior_event
      from public.approval_events
     where organization_id=NEW.organization_id
       and id=NEW.prior_event_id;
    if not found then
      raise exception 'prior approval event must belong to the same organization';
    end if;
    if prior_event.subject_type<>NEW.subject_type or prior_event.subject_id<>NEW.subject_id or prior_event.approval_scope<>NEW.approval_scope then
      raise exception 'prior approval event lineage mismatch';
    end if;
  end if;

  if NEW.event_type in ('reviewed','approved','rejected','verified','posted','corrected','reversed','superseded') and not exists (
    select 1 from public.approval_events prior
     where prior.organization_id=NEW.organization_id
       and prior.subject_type=NEW.subject_type
       and prior.subject_id=NEW.subject_id
       and prior.approval_scope=NEW.approval_scope
       and prior.event_type in ('prepared','submitted')
  ) then
    raise exception 'approval lifecycle requires a prepared or submitted event first';
  end if;

  if NEW.event_type in ('approved','rejected') and not exists (
    select 1 from public.approval_events prior
     where prior.organization_id=NEW.organization_id
       and prior.subject_type=NEW.subject_type
       and prior.subject_id=NEW.subject_id
       and prior.approval_scope=NEW.approval_scope
       and prior.event_type='reviewed'
  ) then
    raise exception 'approval decision requires independent review first';
  end if;

  if NEW.event_type in ('verified','posted') and not exists (
    select 1 from public.approval_events prior
     where prior.organization_id=NEW.organization_id
       and prior.subject_type=NEW.subject_type
       and prior.subject_id=NEW.subject_id
       and prior.approval_scope=NEW.approval_scope
       and prior.event_type='approved'
  ) then
    raise exception 'posting or verification requires approval first';
  end if;

  if NEW.event_type in ('corrected','reversed') then
    if NEW.prior_event_id is null then
      raise exception 'correction or reversal requires exact prior event lineage';
    end if;
    if prior_event.event_type not in ('approved','verified','posted') then
      raise exception 'correction or reversal must reference an approved, verified, or posted event';
    end if;
  end if;

  if NEW.event_type in ('reviewed','approved','verified','posted') and exists (
    select 1 from public.approval_events prior
     where prior.organization_id=NEW.organization_id
       and prior.subject_type=NEW.subject_type
       and prior.subject_id=NEW.subject_id
       and prior.approval_scope=NEW.approval_scope
       and prior.event_type in ('prepared','submitted')
       and prior.actor_user_id=NEW.actor_user_id
  ) then
    raise exception 'approval lifecycle requires an actor distinct from the preparer';
  end if;

  if NEW.event_type='approved' and exists (
    select 1 from public.approval_events prior
     where prior.organization_id=NEW.organization_id
       and prior.subject_type=NEW.subject_type
       and prior.subject_id=NEW.subject_id
       and prior.approval_scope=NEW.approval_scope
       and prior.event_type='reviewed'
       and prior.actor_user_id=NEW.actor_user_id
  ) then
    raise exception 'approval decision requires an actor distinct from the reviewer';
  end if;

  if NEW.event_type = 'approved'
    and NEW.approval_scope in ('evidence','legal','pricing','financial','tax_allocation','payment','custody')
    and NEW.evidence_reference_id is null
  then
    raise exception 'high-impact approval requires typed evidence';
  end if;

  return NEW;
end;
$$;

create or replace function validate_evidence_reference()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  document_row record;
begin
  if nullif(btrim(NEW.purpose), '') is null then
    raise exception 'typed evidence requires an explicit purpose';
  end if;
  if length(NEW.purpose) > 500 then
    raise exception 'typed evidence purpose must not exceed 500 characters';
  end if;
  if not exists (
    select 1 from public.organization_memberships om
     where om.organization_id=NEW.organization_id
       and om.user_id=NEW.submitted_by
       and om.membership_status='active'
  ) then
    raise exception 'typed evidence submitter must be an active organization member';
  end if;

  if NEW.document_object_id is not null then
    select * into document_row
      from public.document_objects
     where organization_id=NEW.organization_id
       and id=NEW.document_object_id;
    if not found then
      raise exception 'typed evidence document must belong to the same organization';
    end if;
    if document_row.sha256 <> NEW.evidence_hash then
      raise exception 'typed evidence hash does not match the referenced document';
    end if;
    if document_row.malware_scan_status not in ('clean','not_required') then
      raise exception 'unscanned, suspicious, infected, or failed-scan documents cannot satisfy typed evidence';
    end if;
    if NEW.contractor_id is not null and document_row.contractor_id is not null and document_row.contractor_id <> NEW.contractor_id then
      raise exception 'typed evidence document contractor lineage mismatch';
    end if;
    if NEW.contract_instance_id is not null and document_row.contract_instance_id is not null and document_row.contract_instance_id <> NEW.contract_instance_id then
      raise exception 'typed evidence document contract lineage mismatch';
    end if;
  elsif nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
    raise exception 'documentless typed evidence requires an external source reference';
  end if;

  if NEW.evidence_type in ('contractor_consent','disclosure_acknowledgment','custody_acceptance','maintenance_authorization') and NEW.contractor_id is null then
    raise exception 'contractor evidence type requires contractor lineage';
  end if;
  if NEW.evidence_type in ('licensing','tax_filing_confirmation','tax_allocation_approval','governmental_confirmation') and nullif(btrim(coalesce(NEW.jurisdiction, '')), '') is null then
    raise exception 'regulated evidence type requires jurisdiction';
  end if;
  if NEW.evidence_type in ('tax_filing_confirmation','tax_allocation_approval') and (NEW.period_start is null or NEW.period_end is null) then
    raise exception 'tax evidence type requires a filing period';
  end if;
  if NEW.evidence_type in ('vendor_invoice','insurer_cancellation','payment_receipt','bank_reconciliation','governmental_confirmation') and nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
    raise exception 'external evidence type requires an external reference';
  end if;
  return NEW;
end;
$$;
