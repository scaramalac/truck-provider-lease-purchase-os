-- Close ancillary hold races, require adjudicated hold resolution, and make
-- reconciliation-artifact reliance use the artifact current lifecycle rather than only a leaf approval.

alter table ancillary_service_charge_events drop constraint if exists ancillary_service_charge_events_status_check;
alter table ancillary_service_charge_events
  add constraint ancillary_service_charge_events_status_check
  check (status in ('pending_authorization','authorized','invoiced','settled','paid','refunded','cancelled','disputed','reversed','held'));

alter table ancillary_service_financial_events drop constraint if exists ancillary_service_financial_events_event_type_check;
alter table ancillary_service_financial_events
  add constraint ancillary_service_financial_events_event_type_check
  check (event_type in ('provider_expense','payment_record','commission_receivable','refund','credit','dispute','reversal','hold','hold_resolution'));

alter table ancillary_service_financial_events add column if not exists approval_event_id uuid;
alter table ancillary_service_financial_events
  add constraint ancillary_financial_event_approval_lineage_fk
  foreign key (approval_event_id, organization_id) references approval_events(id, organization_id);

create or replace function ancillary_reconciliation_chain_independent(
  p_organization_id uuid,
  p_reconciliation_evidence_id uuid,
  p_evidence_submitter uuid,
  p_verifier uuid,
  p_approval_actor uuid,
  p_review_actor uuid,
  p_preparation_actor uuid
)
returns boolean
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  leaf_event record;
  approval_event record;
  review_event record;
  preparation_event record;
  leaf_count integer;
begin
  select count(*) into leaf_count
    from public.approval_events leaf
   where leaf.organization_id=p_organization_id
     and leaf.subject_type='evidence_reference'
     and leaf.subject_id=p_reconciliation_evidence_id
     and leaf.approval_scope='evidence'
     and not exists (
       select 1 from public.approval_events child
        where child.organization_id=leaf.organization_id
          and child.prior_event_id=leaf.id
     );
  if leaf_count<>1 then
    return false;
  end if;

  select * into leaf_event
    from public.approval_events leaf
   where leaf.organization_id=p_organization_id
     and leaf.subject_type='evidence_reference'
     and leaf.subject_id=p_reconciliation_evidence_id
     and leaf.approval_scope='evidence'
     and not exists (
       select 1 from public.approval_events child
        where child.organization_id=leaf.organization_id
          and child.prior_event_id=leaf.id
     )
   order by leaf.created_at desc
   limit 1;

  if leaf_event.event_type='approved' then
    approval_event := leaf_event;
  elsif leaf_event.event_type='verified' then
    select * into approval_event
      from public.approval_events
     where organization_id=p_organization_id
       and id=leaf_event.prior_event_id;
  else
    return false;
  end if;

  if approval_event.event_type is distinct from 'approved' then
    return false;
  end if;
  select * into review_event
    from public.approval_events
   where organization_id=p_organization_id
     and id=approval_event.prior_event_id;
  select * into preparation_event
    from public.approval_events
   where organization_id=p_organization_id
     and id=review_event.prior_event_id;
  if review_event.event_type is distinct from 'reviewed'
    or preparation_event.event_type is distinct from 'prepared' then
    return false;
  end if;

  if approval_event.actor_user_id in (p_verifier,p_evidence_submitter,p_approval_actor,p_review_actor,p_preparation_actor)
    or review_event.actor_user_id in (p_verifier,p_evidence_submitter,p_approval_actor,p_review_actor,p_preparation_actor)
    or preparation_event.actor_user_id in (p_verifier,p_evidence_submitter,p_approval_actor,p_review_actor,p_preparation_actor)
    or (leaf_event.event_type='verified' and leaf_event.actor_user_id in (p_verifier,p_evidence_submitter,p_approval_actor,p_review_actor,p_preparation_actor)) then
    return false;
  end if;
  return true;
end;
$$;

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
         set status='held',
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
    select NEW.organization_id,held.id,'hold',held.contractor_charge_cents,held.responsible_legal_entity_id,current_date,'recorded','Service invalidation financial hold for ancillary service ' || NEW.id::text,true
      from held;
  end if;
  return NEW;
end;
$$;

drop trigger if exists ancillary_service_invalidation_suspends_elections on ancillary_service_catalog;
create trigger ancillary_service_invalidation_suspends_elections
after update of active,required_legal_approval,legal_approval_status on ancillary_service_catalog
for each row execute function suspend_ancillary_elections_for_service_invalidation();

create or replace function validate_ancillary_financial_event()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  approval_row record;
begin
  if NEW.event_type='hold_resolution' then
    if NEW.approval_event_id is null then
      raise exception 'hold-resolution financial evidence requires exact approval lineage';
    end if;
    select * into approval_row
      from public.approval_events
     where organization_id=NEW.organization_id
       and id=NEW.approval_event_id;
    if not found
      or approval_row.subject_type is distinct from 'charge_event'
      or approval_row.subject_id is distinct from NEW.charge_event_id
      or approval_row.approval_scope is distinct from 'financial'
      or approval_row.event_type is distinct from 'approved' then
      raise exception 'hold-resolution financial evidence requires an approved charge financial decision';
    end if;
  elsif NEW.approval_event_id is not null then
    raise exception 'approval lineage is currently valid only for hold-resolution financial evidence';
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_ancillary_financial_event_trigger on ancillary_service_financial_events;
create trigger validate_ancillary_financial_event_trigger
before insert on ancillary_service_financial_events
for each row execute function validate_ancillary_financial_event();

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
      or NEW.affirmative_election is distinct from OLD.affirmative_election
      or NEW.effective_start is distinct from OLD.effective_start then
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
           and public.ancillary_reconciliation_chain_independent(NEW.organization_id,reconciliation.id,evidence_row.submitted_by,verification.actor_user_id,chain_approval.actor_user_id,chain_review.actor_user_id,chain_preparation.actor_user_id)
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
  reconciliation_approval_event record;
  reconciliation_review_event record;
  reconciliation_preparation_event record;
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
      if reconciliation_evidence.submitted_by=NEW.actor_user_id
        or reconciliation_evidence.submitted_by=evidence_subject.submitted_by
        or reconciliation_evidence.submitted_by=preparation_event.actor_user_id
        or reconciliation_evidence.submitted_by=review_event.actor_user_id
        or reconciliation_evidence.submitted_by=prior_event.actor_user_id then
        raise exception 'evidence verification requires reconciliation evidence independent from the submitter and verification chain';
      end if;

      if not public.ancillary_reconciliation_chain_independent(
        NEW.organization_id,
        NEW.evidence_reference_id,
        evidence_subject.submitted_by,
        NEW.actor_user_id,
        prior_event.actor_user_id,
        review_event.actor_user_id,
        preparation_event.actor_user_id
      ) then
        raise exception 'evidence verification requires a current independent approved reconciliation evidence chain';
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
  refund_evidence_total bigint;
  reversal_journal record;
  resolution_count integer;
  compared_line_count integer;
  exact_inverse_line_count integer;
begin
  if TG_OP='INSERT' and NEW.status in ('refunded','reversed','held') then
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

  if TG_OP='UPDATE' and OLD.status='held' and NEW.status is distinct from OLD.status then
    select count(*) into resolution_count
      from public.ancillary_service_financial_events financial
      join public.approval_events approval
        on approval.organization_id=financial.organization_id
       and approval.id=financial.approval_event_id
     where financial.organization_id=NEW.organization_id
       and financial.charge_event_id=NEW.id
       and financial.event_type='hold_resolution'
       and financial.amount_cents=NEW.contractor_charge_cents
       and financial.status='approved'
       and approval.subject_type='charge_event'
       and approval.subject_id=NEW.id
       and approval.approval_scope='financial'
       and approval.event_type='approved';
    if resolution_count=0 then
      raise exception 'held ancillary charges require exact independently approved hold-resolution evidence before status advancement';
    end if;
  end if;

  select status into election_status
    from public.contractor_service_elections
   where organization_id=NEW.organization_id
     and id=NEW.contractor_service_election_id
   for update;
  if election_status is null then
    raise exception 'ancillary charge election must belong to the same organization';
  end if;
  if election_status = 'legacy_evidence_required' then
    if TG_OP = 'UPDATE' and NEW.status in ('cancelled','disputed','reversed','refunded','held') then
      return NEW;
    end if;
    raise exception 'ancillary charges cannot be created or advanced for quarantined consent lineage';
  end if;
  if election_status <> 'active' then
    if TG_OP='INSERT' then
      raise exception 'ancillary charges require an active service election before charge creation or advancement';
    end if;
    if TG_OP='UPDATE' then
      if NEW.status in ('cancelled','disputed','reversed','refunded','held') then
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

update ancillary_service_charge_events
   set status='held'
 where status='disputed'
   and dispute_reason like 'Service invalidation hold:%';
