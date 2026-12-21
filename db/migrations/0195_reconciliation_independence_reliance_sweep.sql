-- Legacy verified chains whose reconciliation artifact was registered by the consent
-- submitter or any chain actor cannot continue to support elections.

update contractor_service_elections election
   set status='legacy_evidence_required',updated_at=now()
  from evidence_references evidence
  join approval_events verified
    on verified.organization_id=evidence.organization_id
   and verified.subject_type='evidence_reference'
   and verified.subject_id=evidence.id
   and verified.approval_scope='evidence'
   and verified.event_type='verified'
  left join evidence_references reconciliation
    on reconciliation.organization_id=verified.organization_id
   and reconciliation.id=verified.evidence_reference_id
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
   and (evidence.document_object_id is not null or nullif(btrim(coalesce(evidence.external_reference, '')), '') is not null)
   and not exists (
     select 1 from approval_events child
      where child.organization_id=verified.organization_id
        and child.prior_event_id=verified.id
   )
   and (
     verified.evidence_reference_id is null
     or reconciliation.id is null
     or reconciliation.evidence_type <> 'external_reconciliation'
     or reconciliation.related_evidence_reference_id is distinct from evidence.id
     or reconciliation.contractor_id is distinct from evidence.contractor_id
     or reconciliation.evidence_hash = evidence.evidence_hash
     or reconciliation.submitted_by in (verified.actor_user_id, evidence.submitted_by, chain_approval.actor_user_id, chain_review.actor_user_id, chain_preparation.actor_user_id)
   );

update ancillary_service_charge_events charge
   set status='cancelled',
       dispute_reason=coalesce(charge.dispute_reason,'Consent reconciliation was not independent; charge cancelled before invoicing'),
       updated_at=now()
  from contractor_service_elections election
 where election.organization_id=charge.organization_id
   and election.id=charge.contractor_service_election_id
   and election.status='legacy_evidence_required'
   and charge.status in ('pending_authorization','authorized');

create or replace function validate_ancillary_election_consent()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  evidence_row record;
  service_row record;
  version_row record;
  election_start date;
begin
  if TG_OP = 'UPDATE' then
    if NEW.contractor_id is distinct from OLD.contractor_id
      or NEW.service_catalog_id is distinct from OLD.service_catalog_id
      or NEW.price_version_id is distinct from OLD.price_version_id
      or NEW.consent_evidence_reference_id is distinct from OLD.consent_evidence_reference_id
      or NEW.terms_disclosure_hash is distinct from OLD.terms_disclosure_hash
      or NEW.election_request_key is distinct from OLD.election_request_key
      or NEW.terms_disclosure_payload is distinct from OLD.terms_disclosure_payload
      or NEW.terms_disclosure_canonical is distinct from OLD.terms_disclosure_canonical
      or NEW.affirmative_election is distinct from OLD.affirmative_election then
      raise exception 'ancillary election identity, pricing and consent evidence are immutable';
    end if;
  end if;

  if NEW.status in ('elected_pending_activation','active') then
    if NEW.affirmative_election is not true then
      raise exception 'active ancillary elections require affirmative election';
    end if;
    if NEW.consent_evidence_reference_id is null or NEW.terms_disclosure_hash is null then
      raise exception 'active ancillary elections require typed consent evidence for exact disclosed terms';
    end if;
    if nullif(btrim(coalesce(NEW.election_request_key, '')), '') is null then
      raise exception 'active ancillary elections require a durable election request key';
    end if;
    if NEW.terms_disclosure_payload is null or jsonb_typeof(NEW.terms_disclosure_payload) <> 'object' then
      raise exception 'active ancillary elections require an immutable exact terms disclosure payload';
    end if;
    if NEW.terms_disclosure_canonical is null or length(NEW.terms_disclosure_canonical) = 0 then
      raise exception 'active ancillary elections require immutable exact terms disclosure content';
    end if;
    if NEW.terms_disclosure_payload is distinct from NEW.terms_disclosure_canonical::jsonb then
      raise exception 'ancillary election disclosure payload is not equivalent to exact disclosure content';
    end if;
    if encode(digest(NEW.terms_disclosure_canonical, 'sha256'), 'hex') is distinct from NEW.terms_disclosure_hash then
      raise exception 'ancillary election terms hash does not match exact disclosure content';
    end if;

    select * into evidence_row
      from public.evidence_references
     where organization_id=NEW.organization_id
       and id=NEW.consent_evidence_reference_id
     for update;
    if not found then
      raise exception 'ancillary election consent evidence must belong to the same organization';
    end if;
    if evidence_row.evidence_type not in ('contractor_consent','disclosure_acknowledgment') then
      raise exception 'ancillary election requires contractor consent or disclosure acknowledgment evidence';
    end if;
    if evidence_row.contractor_id is distinct from NEW.contractor_id then
      raise exception 'ancillary election consent evidence contractor lineage mismatch';
    end if;
    if evidence_row.document_object_id is null and evidence_row.evidence_hash <> NEW.terms_disclosure_hash then
      raise exception 'ancillary election consent evidence does not match exact disclosed terms hash';
    end if;
    if evidence_row.subject_content_hash is distinct from NEW.terms_disclosure_hash then
      raise exception 'ancillary election consent evidence is not bound to exact disclosed terms';
    end if;
    if evidence_row.idempotency_key is null or evidence_row.idempotency_key is distinct from NEW.election_request_key then
      raise exception 'ancillary election request key must match consent evidence lineage';
    end if;
    if evidence_row.effective_start is distinct from NEW.effective_start then
      raise exception 'ancillary election effective start does not match consent evidence';
    end if;
    if (evidence_row.document_object_id is not null or nullif(btrim(coalesce(evidence_row.external_reference, '')), '') is not null)
      and coalesce((
        select verification.event_type
          from public.approval_events verification
          join public.evidence_references reconciliation
            on reconciliation.organization_id=verification.organization_id
           and reconciliation.id=verification.evidence_reference_id
          join public.approval_events chain_approval
            on chain_approval.organization_id=verification.organization_id
           and chain_approval.id=verification.prior_event_id
          join public.approval_events chain_review
            on chain_review.organization_id=verification.organization_id
           and chain_review.id=chain_approval.prior_event_id
          join public.approval_events chain_preparation
            on chain_preparation.organization_id=verification.organization_id
           and chain_preparation.id=chain_review.prior_event_id
         where verification.organization_id=NEW.organization_id
           and verification.subject_type='evidence_reference'
           and verification.subject_id=NEW.consent_evidence_reference_id
           and verification.approval_scope='evidence'
           and verification.event_type='verified'
           and reconciliation.evidence_type='external_reconciliation'
           and reconciliation.related_evidence_reference_id=NEW.consent_evidence_reference_id
           and reconciliation.contractor_id is not distinct from evidence_row.contractor_id
           and reconciliation.submitted_by<>verification.actor_user_id
           and reconciliation.submitted_by<>chain_approval.actor_user_id
           and reconciliation.submitted_by<>chain_review.actor_user_id
           and reconciliation.submitted_by<>chain_preparation.actor_user_id
           and reconciliation.submitted_by<>evidence_row.submitted_by
           and reconciliation.evidence_hash<>evidence_row.evidence_hash
           and not exists (
             select 1
               from public.approval_events child
              where child.organization_id=verification.organization_id
                and child.prior_event_id=verification.id
           )
         order by verification.created_at desc
         limit 1
      ), '') <> 'verified' then
      raise exception 'custodial consent evidence requires current independent verification before election reliance';
    end if;
    if exists (
      select 1
        from public.contractor_service_elections existing
       where existing.organization_id=NEW.organization_id
         and existing.consent_evidence_reference_id=NEW.consent_evidence_reference_id
         and existing.election_request_key is distinct from NEW.election_request_key
         and (TG_OP='INSERT' or existing.id is distinct from NEW.id)
    ) then
      raise exception 'ancillary consent evidence cannot be reused across distinct election requests';
    end if;

    select * into service_row
      from public.ancillary_service_catalog
     where organization_id=NEW.organization_id
       and id=NEW.service_catalog_id;
    if not found then
      raise exception 'ancillary election service must belong to the same organization';
    end if;
    if TG_OP = 'INSERT' and NEW.status='active' and current_setting('app.actor_type', true)='contractor' then
      raise exception 'contractor-directed ancillary elections cannot initially use active status';
    end if;
    if TG_OP <> 'UPDATE' then
      if service_row.active is not true or (service_row.required_legal_approval and service_row.legal_approval_status <> 'approved') then
        raise exception 'ancillary election requires an active legally approved service';
      end if;
    elsif OLD.status is distinct from NEW.status then
      if service_row.active is not true or (service_row.required_legal_approval and service_row.legal_approval_status <> 'approved') then
        raise exception 'ancillary election requires an active legally approved service';
      end if;
    end if;

    select * into version_row
      from public.contractor_ancillary_price_options
     where organization_id=NEW.organization_id
       and price_version_id=NEW.price_version_id;
    if not found then
      raise exception 'ancillary election requires an approved contractor-visible price version';
    end if;
    if version_row.service_catalog_id is distinct from NEW.service_catalog_id then
      raise exception 'ancillary election price version does not belong to the selected service';
    end if;
    if NEW.terms_disclosure_payload->'service'->>'id' is distinct from NEW.service_catalog_id::text
      or NEW.terms_disclosure_payload->'service'->>'key' is distinct from service_row.service_key
      or NEW.terms_disclosure_payload->'service'->>'name' is distinct from service_row.name
      or NEW.terms_disclosure_payload->'service'->>'category' is distinct from service_row.category
      or NEW.terms_disclosure_payload->'service'->>'description' is distinct from service_row.description
      or NEW.terms_disclosure_payload->'service'->>'thirdPartyProvider' is distinct from service_row.third_party_provider
      or NEW.terms_disclosure_payload->'service'->>'inclusionKey' is distinct from service_row.inclusion_key
      or NEW.terms_disclosure_payload->'service'->>'displayPriceCents' is distinct from service_row.contractor_display_price_cents::text
      or NEW.terms_disclosure_payload->'service'->>'displayBillingFrequency' is distinct from service_row.contractor_display_billing_frequency
      or NEW.terms_disclosure_payload->'service'->>'cancellationSummary' is distinct from service_row.contractor_cancellation_summary then
      raise exception 'ancillary election disclosure payload does not match current service terms';
    end if;
    if NEW.terms_disclosure_payload->'priceVersion'->>'id' is distinct from NEW.price_version_id::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'version' is distinct from version_row.version::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'contractorPriceCents' is distinct from version_row.contractor_price_cents::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'billingFrequency' is distinct from version_row.billing_frequency
      or NEW.terms_disclosure_payload->'priceVersion'->>'cancellationProrationMethod' is distinct from version_row.cancellation_proration_method
      or NEW.terms_disclosure_payload->'priceVersion'->>'termsSummary' is distinct from version_row.terms_summary
      or NEW.terms_disclosure_payload->'priceVersion'->>'effectiveFrom' is distinct from version_row.effective_from::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'effectiveTo' is distinct from version_row.effective_to::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'versionHash' is distinct from version_row.version_hash then
      raise exception 'ancillary election disclosure payload does not match the approved price version';
    end if;
    election_start := coalesce(NEW.effective_start, current_date);
    if election_start < version_row.effective_from or (version_row.effective_to is not null and election_start >= version_row.effective_to) then
      raise exception 'ancillary election effective date is outside the approved price version term';
    end if;
  end if;
  return NEW;
end;
$$;
