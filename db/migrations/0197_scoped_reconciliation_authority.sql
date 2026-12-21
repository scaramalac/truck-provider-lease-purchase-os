-- Reconciliation registration authority must be organization-scoped, and malformed
-- legacy approval chains cannot remain chargeable merely because chain rows are missing.

update contractor_service_elections election
   set status='legacy_evidence_required',updated_at=now()
  from evidence_references evidence
  join approval_events verified
    on verified.organization_id=evidence.organization_id
   and verified.subject_type='evidence_reference'
   and verified.subject_id=evidence.id
   and verified.approval_scope='evidence'
   and verified.event_type='verified'
  left join approval_events chain_approval
    on chain_approval.organization_id=verified.organization_id
   and chain_approval.id=verified.prior_event_id
  left join approval_events chain_review
    on chain_review.organization_id=verified.organization_id
   and chain_review.id=chain_approval.prior_event_id
  left join approval_events chain_preparation
    on chain_preparation.organization_id=verified.organization_id
   and chain_preparation.id=chain_review.prior_event_id
 where evidence.organization_id=election.organization_id
   and evidence.id=election.consent_evidence_reference_id
   and election.status in ('elected_pending_activation','active','cancelled')
   and not exists (
     select 1 from approval_events child
      where child.organization_id=verified.organization_id
        and child.prior_event_id=verified.id
   )
   and (chain_approval.id is null or chain_review.id is null or chain_preparation.id is null);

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
  if current_setting('app.actor_type', true) = 'contractor' then
    if NEW.submitted_by is distinct from public.app_current_user_id() or NEW.contractor_id is distinct from public.app_current_contractor_id() then
      raise exception 'contractor evidence must be submitted by the authenticated user for the same contractor';
    end if;
    if not exists (
      select 1 from public.contractor_users cu
       where cu.organization_id=NEW.organization_id
         and cu.user_id=NEW.submitted_by
         and cu.contractor_id=NEW.contractor_id
         and cu.portal_status='active'
    ) then
      raise exception 'contractor evidence submitter must be a bound active contractor user';
    end if;
  elsif not exists (
    select 1 from public.organization_memberships om
     where om.organization_id=NEW.organization_id
       and om.user_id=NEW.submitted_by
       and om.membership_status='active'
  ) and not exists (
    select 1 from public.contractor_users cu
     where cu.organization_id=NEW.organization_id
       and cu.user_id=NEW.submitted_by
       and cu.contractor_id=NEW.contractor_id
       and cu.portal_status='active'
  ) then
    raise exception 'typed evidence submitter must be an active organization member or bound active contractor user';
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
  elsif NEW.evidence_type in ('contractor_consent','disclosure_acknowledgment','custody_acceptance','maintenance_authorization') then
    if nullif(btrim(coalesce(NEW.external_reference, '')), '') is null and current_setting('app.actor_type', true) <> 'contractor' then
      raise exception 'documentless contractor affirmative-act evidence requires authenticated contractor context';
    end if;
  elsif nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
    raise exception 'documentless artifact or external-event evidence requires an external source reference';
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
  if NEW.evidence_type='external_reconciliation' then
    if not exists (
      select 1
        from public.user_roles ur
        join public.role_permissions rp on rp.role_code=ur.role_code
       where ur.organization_id=NEW.organization_id
         and ur.user_id=NEW.submitted_by
         and ur.revoked_at is null
         and ur.scope_type='organization'
         and ur.scope_id=NEW.organization_id
         and rp.permission_code='ancillary.consent.reconcile'
    ) then
      raise exception 'external reconciliation evidence requires ancillary consent reconciliation permission';
    end if;
    if NEW.document_object_id is null or nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
      raise exception 'external reconciliation evidence requires an immutable artifact and external source reference';
    end if;
    if NEW.contractor_id is null then
      raise exception 'external reconciliation evidence requires contractor lineage';
    end if;
    if NEW.related_evidence_reference_id is null then
      raise exception 'external reconciliation evidence must reference the exact evidence subject';
    end if;
  end if;
  if NEW.related_evidence_reference_id=NEW.id then
    raise exception 'evidence cannot reconcile itself';
  end if;
  return NEW;
end;
$$;
