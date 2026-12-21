-- Close ancillary election lineage, canonical-equivalence, lifecycle-transition, and source-term mutation gaps.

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
    if TG_OP = 'INSERT' and (service_row.active is not true or (service_row.required_legal_approval and service_row.legal_approval_status <> 'approved')) then
      raise exception 'ancillary election requires an active legally approved service';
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



create or replace function validate_ancillary_election_transition()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.status is distinct from OLD.status then
    if OLD.status = 'legacy_evidence_required' then
      raise exception 'legacy ancillary elections are terminal and require new consent lineage';
    end if;
    if OLD.status in ('cancelled','rejected') then
      raise exception 'terminal ancillary elections cannot transition to another status';
    end if;
    if NEW.status = 'legacy_evidence_required' then
      return NEW;
    end if;
    if OLD.status = 'elected_pending_activation' and NEW.status not in ('active','cancelled','rejected','suspended') then
      raise exception 'invalid pending ancillary election transition';
    end if;
    if OLD.status = 'active' and NEW.status not in ('suspended','cancelled') then
      raise exception 'invalid active ancillary election transition';
    end if;
    if OLD.status = 'suspended' and NEW.status not in ('active','cancelled') then
      raise exception 'invalid suspended ancillary election transition';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_ancillary_election_transition on contractor_service_elections;
create trigger validate_ancillary_election_transition
  before update on contractor_service_elections
  for each row execute function validate_ancillary_election_transition();

create or replace function prevent_used_ancillary_price_terms_mutation()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if exists (
    select 1 from public.contractor_service_elections
     where organization_id=OLD.organization_id and price_version_id=OLD.id
  ) and (
    NEW.version is distinct from OLD.version
    or NEW.effective_from is distinct from OLD.effective_from
    or NEW.effective_to is distinct from OLD.effective_to
    or NEW.contractor_price_cents is distinct from OLD.contractor_price_cents
    or NEW.billing_frequency is distinct from OLD.billing_frequency
    or NEW.cancellation_proration_method is distinct from OLD.cancellation_proration_method
    or NEW.terms_summary is distinct from OLD.terms_summary
    or NEW.version_hash is distinct from OLD.version_hash
  ) then
    raise exception 'used ancillary price terms are immutable; create a superseding price version';
  end if;
  return NEW;
end;
$$;

drop trigger if exists prevent_used_ancillary_price_terms_mutation on ancillary_service_price_versions;
create trigger prevent_used_ancillary_price_terms_mutation
  before update on ancillary_service_price_versions
  for each row execute function prevent_used_ancillary_price_terms_mutation();

create or replace function prevent_elected_ancillary_service_terms_mutation()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if exists (
    select 1 from public.contractor_service_elections
     where organization_id=OLD.organization_id and service_catalog_id=OLD.id
       and status in ('elected_pending_activation','active','suspended')
  ) and (
    NEW.service_key is distinct from OLD.service_key
    or NEW.name is distinct from OLD.name
    or NEW.category is distinct from OLD.category
    or NEW.description is distinct from OLD.description
    or NEW.third_party_provider is distinct from OLD.third_party_provider
    or NEW.inclusion_key is distinct from OLD.inclusion_key
    or NEW.contractor_display_price_cents is distinct from OLD.contractor_display_price_cents
    or NEW.contractor_display_billing_frequency is distinct from OLD.contractor_display_billing_frequency
    or NEW.contractor_cancellation_summary is distinct from OLD.contractor_cancellation_summary
  ) then
    raise exception 'elected ancillary service disclosure terms are immutable; create a superseding service or version';
  end if;
  return NEW;
end;
$$;

drop trigger if exists prevent_elected_ancillary_service_terms_mutation on ancillary_service_catalog;
create trigger prevent_elected_ancillary_service_terms_mutation
  before update on ancillary_service_catalog
  for each row execute function prevent_elected_ancillary_service_terms_mutation();
