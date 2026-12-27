-- DORMANT APPROVAL-SCOPE RETIREMENT (CTO directive-scope-retirement-commissioning-2026-12-27,
-- BINDING; SD-3 verification discharged triple-confirmed: compliance
-- sd3-retirement-byte-verification-2026-12-27, security-reviewer
-- dormant-approval-scope-no-consumer-trace-confirmation-2026-12-27, viktor verification;
-- ariel scope-retirement-verification-atoms-exante SR-1..SR-4).
--
-- Retired vocabularies: legal/payment/custody/pricing/operational/tax_allocation/safety
-- approval scopes — thirty-five permission rows (7 scopes x 5 lifecycle stages) and
-- eighty-four grant rows. Zero consumption byte-verified across five independent species
-- (gate-plane, write-plane, read-plane, verification-plane, database-layer): no runtime path
-- can insert, read, or gate on a dormant-scope approval event; zero approval_events rows exist
-- in retired scopes in any environment (unreachable-by-construction). Deletion is
-- self-enforcing per compliance surgical note 1: post-retirement any retired-scope event write
-- falls through approval_required_permission to null and validate_approval_event rejects with
-- 'approval scope has no migration-versioned permission mapping' — fail-closed with no
-- additional guard needed.
--
-- Surgical shape per security-reviewer input: excision, not wholesale machinery deletion —
-- the approval_events machinery is SHARED with the two live scopes (evidence, financial).
-- Retired: dormant registry rows + grants, dormant concatenation branch in
-- approval_required_permission, dormant evidence-relevance branches in
-- validate_approval_evidence_relevance, dormant entries in the high-impact typed-evidence
-- list in validate_approval_event, dormant entries in the approval_scope check constraint.
-- Preserved byte-identical: chain-serialization machinery, all evidence/financial enforcement
-- branches, the financial high-impact typed-evidence requirement.
--
-- Attractive-nuisance elimination per security-reviewer's forward note: dormant authority
-- vocabulary that LOOKS provisioned invites future authors to wire new flows into
-- owner-omnipotence-textured machinery. Retirement removes the temptation surface.
--
-- FK-forced byte order: grants before registry rows. Functions replaced after row deletion
-- so the retirement wave is atomic within this file.

delete from role_permissions
where permission_code in (
  select code from permissions
   where code ~ '^(legal|payment|custody|pricing|operational|tax_allocation|safety)\.approval\.'
);

delete from permissions
where code ~ '^(legal|payment|custody|pricing|operational|tax_allocation|safety)\.approval\.';

-- approval_required_permission: dormant concatenation branch stripped per compliance surgical
-- note 2 (dead-vocabulary doctrine — dead branches in security functions mislead future
-- auditors about what scopes exist). Evidence/financial branches byte-identical. Retired
-- scopes now fall through to return null, which validate_approval_event rejects fail-closed.
create or replace function public.approval_required_permission(p_approval_scope text, p_event_type text)
returns text
language plpgsql
immutable
set search_path to 'pg_catalog', 'public'
as $function$
begin
  if p_approval_scope='evidence' then
    return case p_event_type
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
  end if;
  if p_approval_scope='financial' then
    return case p_event_type
      when 'prepared' then 'financial.approval.prepare'
      when 'submitted' then 'financial.approval.prepare'
      when 'reviewed' then 'financial.approval.review'
      when 'approved' then 'financial.approval.approve'
      when 'rejected' then 'financial.approval.approve'
      when 'verified' then 'financial.approval.approve'
      when 'posted' then 'financial.approval.approve'
      when 'corrected' then 'financial.approval.approve'
      when 'reversed' then 'financial.approval.approve'
      when 'superseded' then 'financial.approval.approve'
      else 'financial.approval.approve'
    end;
  end if;
  return null;
end;
$function$;

-- validate_approval_evidence_relevance: dormant scope-specific evidence-type branches stripped
-- (dead enforcement of a dead flow per security-reviewer finding 5). The organization-lineage
-- check and the financial branch survive byte-identical.
create or replace function public.validate_approval_evidence_relevance()
returns trigger
language plpgsql
set search_path to 'pg_catalog', 'public'
as $function$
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

  if NEW.approval_scope='financial' and evidence_type_value not in ('vendor_invoice','payment_receipt','bank_reconciliation','inspection_report','damage_assessment') then
    raise exception 'financial approval requires financial or loss evidence';
  end if;
  return NEW;
end;
$function$;

-- validate_approval_event: high-impact typed-evidence scope list shrunk to the financial
-- survivor — the list must shrink, not vanish (security-reviewer surgical requirement 1);
-- the financial requirement survives byte-identical. All chain-serialization machinery
-- untouched.
create or replace function public.validate_approval_event()
returns trigger
language plpgsql
set search_path to 'pg_catalog', 'public'
as $function$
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
    and NEW.approval_scope in ('financial')
    and NEW.evidence_reference_id is null
  then
    raise exception 'high-impact approval requires typed evidence';
  end if;

  if NEW.subject_type='evidence_reference' and NEW.evidence_reference_id=NEW.subject_id then
    raise exception 'evidence approval cannot use the subject evidence as circular proof';
  end if;

  return NEW;
end;
$function$;

-- approval_scope check constraint shrunk to the two live scopes. Zero retired-scope rows exist
-- in any environment (unreachable-by-construction byte-verified), so the narrowing cannot
-- reject existing data.
alter table public.approval_events drop constraint approval_events_approval_scope_check;
alter table public.approval_events add constraint approval_events_approval_scope_check
  check ((approval_scope = any (array['evidence'::text, 'financial'::text])));
