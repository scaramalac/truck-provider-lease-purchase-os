-- Ancillary optional-service elections require typed consent evidence bound to the exact disclosed terms.

alter table contractor_ancillary_price_options
  add column if not exists cancellation_proration_method text,
  add column if not exists terms_summary text,
  add column if not exists version_hash text;

create or replace function sync_contractor_ancillary_price_option() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if TG_OP = 'DELETE' then
    delete from contractor_ancillary_price_options where organization_id=OLD.organization_id and price_version_id=OLD.id;
    return OLD;
  end if;
  if NEW.status = 'approved_for_modeling' then
    insert into contractor_ancillary_price_options(organization_id,service_catalog_id,price_version_id,version,contractor_price_cents,billing_frequency,effective_from,effective_to,cancellation_proration_method,terms_summary,version_hash)
    values(NEW.organization_id,NEW.service_catalog_id,NEW.id,NEW.version,NEW.contractor_price_cents,NEW.billing_frequency,NEW.effective_from,NEW.effective_to,NEW.cancellation_proration_method,NEW.terms_summary,NEW.version_hash)
    on conflict(organization_id,price_version_id) do update set
      service_catalog_id=excluded.service_catalog_id,
      version=excluded.version,
      contractor_price_cents=excluded.contractor_price_cents,
      billing_frequency=excluded.billing_frequency,
      effective_from=excluded.effective_from,
      effective_to=excluded.effective_to,
      cancellation_proration_method=excluded.cancellation_proration_method,
      terms_summary=excluded.terms_summary,
      version_hash=excluded.version_hash;
  else
    delete from contractor_ancillary_price_options where organization_id=NEW.organization_id and price_version_id=NEW.id;
  end if;
  return NEW;
end;
$$;

insert into contractor_ancillary_price_options(organization_id,service_catalog_id,price_version_id,version,contractor_price_cents,billing_frequency,effective_from,effective_to,cancellation_proration_method,terms_summary,version_hash)
select organization_id,service_catalog_id,id,version,contractor_price_cents,billing_frequency,effective_from,effective_to,cancellation_proration_method,terms_summary,version_hash
from ancillary_service_price_versions
where status='approved_for_modeling'
on conflict(organization_id,price_version_id) do update set
  cancellation_proration_method=excluded.cancellation_proration_method,
  terms_summary=excluded.terms_summary,
  version_hash=excluded.version_hash;

alter table contractor_service_elections
  add column if not exists consent_evidence_reference_id uuid,
  add column if not exists terms_disclosure_hash text check (terms_disclosure_hash is null or terms_disclosure_hash ~ '^[0-9a-f]{64}$');

do $$
begin
  if not exists (select 1 from pg_constraint where conname='contractor_service_elections_consent_evidence_fk') then
    alter table contractor_service_elections
      add constraint contractor_service_elections_consent_evidence_fk
      foreign key (consent_evidence_reference_id, organization_id)
      references evidence_references(id, organization_id);
  end if;
end $$;

create unique index if not exists contractor_service_elections_consent_evidence_unique
  on contractor_service_elections(organization_id, consent_evidence_reference_id)
  where consent_evidence_reference_id is not null;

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

    select * into evidence_row
      from public.evidence_references
     where organization_id=NEW.organization_id
       and id=NEW.consent_evidence_reference_id;
    if not found then
      raise exception 'ancillary election consent evidence must belong to the same organization';
    end if;
    if evidence_row.evidence_type not in ('contractor_consent','disclosure_acknowledgment') then
      raise exception 'ancillary election requires contractor consent or disclosure acknowledgment evidence';
    end if;
    if evidence_row.contractor_id is distinct from NEW.contractor_id then
      raise exception 'ancillary election consent evidence contractor lineage mismatch';
    end if;
    if evidence_row.evidence_hash <> NEW.terms_disclosure_hash then
      raise exception 'ancillary election consent evidence does not match exact disclosed terms hash';
    end if;

    select * into service_row
      from public.ancillary_service_catalog
     where organization_id=NEW.organization_id
       and id=NEW.service_catalog_id;
    if not found then
      raise exception 'ancillary election service must belong to the same organization';
    end if;
    if service_row.active is not true or (service_row.required_legal_approval and service_row.legal_approval_status <> 'approved') then
      raise exception 'ancillary election requires an active legally approved service';
    end if;

    select * into version_row
      from public.ancillary_service_price_versions
     where organization_id=NEW.organization_id
       and id=NEW.price_version_id;
    if not found then
      raise exception 'ancillary election price version must belong to the same organization';
    end if;
    if version_row.service_catalog_id is distinct from NEW.service_catalog_id then
      raise exception 'ancillary election price version does not belong to the selected service';
    end if;
    if version_row.status <> 'approved_for_modeling' then
      raise exception 'ancillary election requires an approved immutable price version';
    end if;
    election_start := coalesce(NEW.effective_start, current_date);
    if election_start < version_row.effective_from or (version_row.effective_to is not null and election_start >= version_row.effective_to) then
      raise exception 'ancillary election effective date is outside the approved price version term';
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_ancillary_election_consent_trigger on contractor_service_elections;
create trigger validate_ancillary_election_consent_trigger
before insert or update on contractor_service_elections
for each row execute function validate_ancillary_election_consent();
