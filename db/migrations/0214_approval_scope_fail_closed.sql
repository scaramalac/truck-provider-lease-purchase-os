-- Correct scoped-target validation ordering and fail closed if a future approval
-- scope is admitted without a migration-versioned permission mapping.

create or replace function validate_user_role_scope_target()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.scope_id is not null and NEW.scope_type='contractor' and not exists(
    select 1 from public.contractors where organization_id=NEW.organization_id and id=NEW.scope_id
  ) then
    raise exception 'contractor-scoped role assignment requires a contractor in the same organization';
  end if;

  if NEW.scope_id is not null and NEW.scope_type='equipment' and not exists(
    select 1 from public.equipment_units where organization_id=NEW.organization_id and id=NEW.scope_id
  ) then
    raise exception 'equipment-scoped role assignment requires equipment in the same organization';
  end if;

  if NEW.scope_id is not null and NEW.scope_type='legal_entity' and not exists(
    select 1 from public.legal_entities where organization_id=NEW.organization_id and id=NEW.scope_id
  ) then
    raise exception 'legal-entity-scoped role assignment requires a legal entity in the same organization';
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

  required_permission := public.approval_required_permission(NEW.approval_scope,NEW.event_type);
  if required_permission is null then
    raise exception 'approval scope has no migration-versioned permission mapping';
  end if;
  if not public.approval_actor_has_permission(NEW.organization_id,NEW.actor_user_id,required_permission) then
    raise exception 'approval actor lacks the required lifecycle permission for the approval scope';
  end if;

  if NEW.subject_type='evidence_reference' and NEW.approval_scope='evidence' then
    select submitted_by,contractor_id,evidence_hash,evidence_type into evidence_subject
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
      if evidence_subject.evidence_type is distinct from 'external_reconciliation' then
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
