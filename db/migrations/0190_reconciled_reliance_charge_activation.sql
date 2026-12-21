-- Custodial reliance requires current verification backed by distinct reconciliation evidence.
-- Suspended or pending elections cannot advance charges into authorization, invoicing, or settlement.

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
         where verification.organization_id=NEW.organization_id
           and verification.subject_type='evidence_reference'
           and verification.subject_id=NEW.consent_evidence_reference_id
           and verification.approval_scope='evidence'
           and verification.event_type='verified'
           and reconciliation.evidence_type='external_reconciliation'
           and reconciliation.related_evidence_reference_id=NEW.consent_evidence_reference_id
           and reconciliation.contractor_id is not distinct from evidence_row.contractor_id
           and reconciliation.submitted_by<>verification.actor_user_id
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
    if NEW.terms_disclosure_payload->'service'->>'id' is distinct from NEW.service_catalog_id::text then
      raise exception 'ancillary election disclosure payload service lineage mismatch';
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

create or replace function validate_approval_event()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  prior_event record;
  preparation_event record;
  review_event record;
  evidence_subject record;
  reconciliation_evidence record;
  required_permission text;
begin
  if not exists (
    select 1 from public.organization_memberships om
     where om.organization_id=NEW.organization_id
       and om.user_id=NEW.actor_user_id
       and om.membership_status='active'
  ) then
    raise exception 'approval actor must be an active organization member';
  end if;

  if NEW.subject_type='evidence_reference' and NEW.approval_scope='evidence' then
    required_permission := case NEW.event_type
      when 'prepared' then 'ancillary.consent.prepare'
      when 'submitted' then 'ancillary.consent.prepare'
      when 'reviewed' then 'ancillary.consent.review'
      when 'approved' then 'ancillary.consent.approve'
      when 'rejected' then 'ancillary.consent.approve'
      when 'verified' then 'ancillary.consent.verify'
      when 'corrected' then 'ancillary.consent.correct'
      when 'reversed' then 'ancillary.consent.correct'
      when 'superseded' then 'ancillary.consent.correct'
      else 'ancillary.consent.approve'
    end;
    if not exists (
      select 1
        from public.user_roles ur
        join public.role_permissions rp on rp.role_code=ur.role_code
       where ur.organization_id=NEW.organization_id
         and ur.user_id=NEW.actor_user_id
         and ur.revoked_at is null
         and rp.permission_code=required_permission
    ) then
      raise exception 'evidence approval actor lacks the required scope-specific consent permission';
    end if;
    select submitted_by,contractor_id,evidence_hash into evidence_subject
      from public.evidence_references
     where organization_id=NEW.organization_id
       and id=NEW.subject_id;
    if not found then
      raise exception 'evidence approval subject must belong to the same organization';
    end if;
    if NEW.actor_user_id=evidence_subject.submitted_by then
      raise exception 'evidence approval requires an actor independent from the evidence submitter';
    end if;
  end if;

  if NEW.event_type in ('prepared','submitted') then
    if NEW.prior_event_id is not null then
      raise exception 'prepared or submitted events cannot reference a prior lifecycle event';
    end if;
  else
    if NEW.prior_event_id is null then
      raise exception 'approval lifecycle transition requires exact prior event lineage';
    end if;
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

    if NEW.event_type='reviewed' then
      if prior_event.event_type not in ('prepared','submitted') then
        raise exception 'review must reference a prepared or submitted event';
      end if;
      if prior_event.actor_user_id=NEW.actor_user_id then
        raise exception 'review requires an actor distinct from the preparer';
      end if;
    end if;

    if NEW.event_type in ('approved','rejected') then
      if prior_event.event_type<>'reviewed' then
        raise exception 'approval decision requires exact review lineage';
      end if;
      if prior_event.actor_user_id=NEW.actor_user_id then
        raise exception 'approval decision requires an actor distinct from the reviewer';
      end if;
      select * into preparation_event
        from public.approval_events
       where organization_id=NEW.organization_id
         and id=prior_event.prior_event_id;
      if preparation_event.actor_user_id=NEW.actor_user_id then
        raise exception 'approval decision requires an actor distinct from the preparer';
      end if;
    end if;

    if NEW.event_type in ('verified','posted') and prior_event.event_type<>'approved' then
      raise exception 'posting or verification requires exact approval lineage';
    end if;

    if NEW.event_type='verified' and NEW.subject_type='evidence_reference' and NEW.approval_scope='evidence' then
      if prior_event.actor_user_id=NEW.actor_user_id then
        raise exception 'evidence verification requires an actor distinct from the approver';
      end if;
      select * into review_event
        from public.approval_events
       where organization_id=NEW.organization_id
         and id=prior_event.prior_event_id;
      if review_event.actor_user_id=NEW.actor_user_id then
        raise exception 'evidence verification requires an actor distinct from the reviewer';
      end if;
      select * into preparation_event
        from public.approval_events
       where organization_id=NEW.organization_id
         and id=review_event.prior_event_id;
      if preparation_event.actor_user_id=NEW.actor_user_id then
        raise exception 'evidence verification requires an actor distinct from the preparer';
      end if;
      if preparation_event.actor_user_id=evidence_subject.submitted_by
        or review_event.actor_user_id=evidence_subject.submitted_by
        or prior_event.actor_user_id=evidence_subject.submitted_by then
        raise exception 'evidence verification chain requires actors independent from the evidence submitter';
      end if;
      if NEW.evidence_reference_id is null then
        raise exception 'evidence verification requires independent reconciliation evidence';
      end if;
      select * into reconciliation_evidence
        from public.evidence_references
       where organization_id=NEW.organization_id
         and id=NEW.evidence_reference_id;
      if not found then
        raise exception 'reconciliation evidence must belong to the same organization';
      end if;
      if reconciliation_evidence.evidence_type<>'external_reconciliation' then
        raise exception 'evidence verification requires external reconciliation evidence';
      end if;
      if reconciliation_evidence.evidence_hash=evidence_subject.evidence_hash then
        raise exception 'reconciliation evidence must be a distinct artifact from the consent evidence';
      end if;
      if reconciliation_evidence.related_evidence_reference_id is distinct from NEW.subject_id then
        raise exception 'reconciliation evidence must reference the exact evidence subject';
      end if;
      if reconciliation_evidence.contractor_id is distinct from evidence_subject.contractor_id then
        raise exception 'reconciliation evidence contractor lineage mismatch';
      end if;
      if reconciliation_evidence.submitted_by=NEW.actor_user_id then
        raise exception 'evidence verification requires reconciliation evidence independent from the verifier';
      end if;
    end if;

    if NEW.event_type in ('corrected','reversed') and prior_event.event_type not in ('approved','verified','posted') then
      raise exception 'correction or reversal must reference an approved, verified, or posted event';
    end if;

    if NEW.event_type='superseded' and prior_event.event_type not in ('approved','rejected','verified','posted') then
      raise exception 'supersession must reference a decided or posted event';
    end if;
  end if;

  if NEW.event_type = 'approved'
    and NEW.approval_scope in ('legal','pricing','financial','tax_allocation','payment','custody')
    and NEW.evidence_reference_id is null
  then
    raise exception 'high-impact approval requires typed evidence';
  end if;

  if NEW.subject_type='evidence_reference' and NEW.evidence_reference_id=NEW.subject_id then
    raise exception 'evidence approval cannot use the subject evidence as circular proof';
  end if;

  return NEW;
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
begin
  select status into election_status
    from public.contractor_service_elections
   where organization_id=NEW.organization_id
     and id=NEW.contractor_service_election_id;
  if election_status is null then
    raise exception 'ancillary charge election must belong to the same organization';
  end if;
  if election_status = 'legacy_evidence_required' then
    if TG_OP = 'UPDATE' and NEW.status in ('cancelled','disputed','reversed') then
      return NEW;
    end if;
    raise exception 'ancillary charges cannot be created or advanced for quarantined consent lineage';
  end if;
  if election_status <> 'active'
    and (NEW.status in ('authorized','invoiced','settled','paid') or (TG_OP='UPDATE' and NEW.status is distinct from OLD.status and NEW.status not in ('cancelled','disputed','reversed'))) then
    raise exception 'ancillary charges require an active service election before authorization or settlement advancement';
  end if;
  return NEW;
end;
$$;
