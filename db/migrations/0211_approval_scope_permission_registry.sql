-- Scope-specific approval authority registry. Permission policy is versioned in migrations
-- rather than inferred from broad ancillary consent or charge financial permissions.

insert into roles(code,name) values
  ('company_owner','Company owner'),
  ('executive_management','Executive management'),
  ('financial_controller','Financial controller'),
  ('accounting','Accounting'),
  ('compliance','Compliance'),
  ('legal_counsel','Legal counsel'),
  ('independent_auditor','Independent auditor')
on conflict(code) do nothing;

insert into permissions(code,description) values
  ('legal.approval.prepare','prepare legal approval decisions'),
  ('legal.approval.review','review legal approval decisions'),
  ('legal.approval.approve','approve legal approval decisions'),
  ('legal.approval.verify','verify legal approval decisions'),
  ('legal.approval.correct','correct legal approval decisions'),
  ('pricing.approval.prepare','prepare pricing approval decisions'),
  ('pricing.approval.review','review pricing approval decisions'),
  ('pricing.approval.approve','approve pricing approval decisions'),
  ('pricing.approval.verify','verify pricing approval decisions'),
  ('pricing.approval.correct','correct pricing approval decisions'),
  ('operational.approval.prepare','prepare operational approval decisions'),
  ('operational.approval.review','review operational approval decisions'),
  ('operational.approval.approve','approve operational approval decisions'),
  ('operational.approval.verify','verify operational approval decisions'),
  ('operational.approval.correct','correct operational approval decisions'),
  ('tax_allocation.approval.prepare','prepare tax_allocation approval decisions'),
  ('tax_allocation.approval.review','review tax_allocation approval decisions'),
  ('tax_allocation.approval.approve','approve tax_allocation approval decisions'),
  ('tax_allocation.approval.verify','verify tax_allocation approval decisions'),
  ('tax_allocation.approval.correct','correct tax_allocation approval decisions'),
  ('payment.approval.prepare','prepare payment approval decisions'),
  ('payment.approval.review','review payment approval decisions'),
  ('payment.approval.approve','approve payment approval decisions'),
  ('payment.approval.verify','verify payment approval decisions'),
  ('payment.approval.correct','correct payment approval decisions'),
  ('custody.approval.prepare','prepare custody approval decisions'),
  ('custody.approval.review','review custody approval decisions'),
  ('custody.approval.approve','approve custody approval decisions'),
  ('custody.approval.verify','verify custody approval decisions'),
  ('custody.approval.correct','correct custody approval decisions'),
  ('safety.approval.prepare','prepare safety approval decisions'),
  ('safety.approval.review','review safety approval decisions'),
  ('safety.approval.approve','approve safety approval decisions'),
  ('safety.approval.verify','verify safety approval decisions'),
  ('safety.approval.correct','correct safety approval decisions')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code) values
  ('company_owner','legal.approval.prepare'),
  ('company_owner','legal.approval.review'),
  ('company_owner','legal.approval.approve'),
  ('company_owner','legal.approval.verify'),
  ('company_owner','legal.approval.correct'),
  ('company_owner','pricing.approval.prepare'),
  ('company_owner','pricing.approval.review'),
  ('company_owner','pricing.approval.approve'),
  ('company_owner','pricing.approval.verify'),
  ('company_owner','pricing.approval.correct'),
  ('company_owner','operational.approval.prepare'),
  ('company_owner','operational.approval.review'),
  ('company_owner','operational.approval.approve'),
  ('company_owner','operational.approval.verify'),
  ('company_owner','operational.approval.correct'),
  ('company_owner','tax_allocation.approval.prepare'),
  ('company_owner','tax_allocation.approval.review'),
  ('company_owner','tax_allocation.approval.approve'),
  ('company_owner','tax_allocation.approval.verify'),
  ('company_owner','tax_allocation.approval.correct'),
  ('company_owner','payment.approval.prepare'),
  ('company_owner','payment.approval.review'),
  ('company_owner','payment.approval.approve'),
  ('company_owner','payment.approval.verify'),
  ('company_owner','payment.approval.correct'),
  ('company_owner','custody.approval.prepare'),
  ('company_owner','custody.approval.review'),
  ('company_owner','custody.approval.approve'),
  ('company_owner','custody.approval.verify'),
  ('company_owner','custody.approval.correct'),
  ('company_owner','safety.approval.prepare'),
  ('company_owner','safety.approval.review'),
  ('company_owner','safety.approval.approve'),
  ('company_owner','safety.approval.verify'),
  ('company_owner','safety.approval.correct'),
  ('legal_counsel','legal.approval.prepare'),
  ('legal_counsel','legal.approval.review'),
  ('legal_counsel','legal.approval.approve'),
  ('legal_counsel','legal.approval.verify'),
  ('legal_counsel','legal.approval.correct'),
  ('compliance','legal.approval.prepare'),
  ('compliance','legal.approval.review'),
  ('compliance','legal.approval.correct'),
  ('independent_auditor','legal.approval.verify'),
  ('compliance','pricing.approval.prepare'),
  ('compliance','pricing.approval.review'),
  ('compliance','pricing.approval.correct'),
  ('executive_management','pricing.approval.approve'),
  ('executive_management','pricing.approval.correct'),
  ('financial_controller','pricing.approval.review'),
  ('financial_controller','pricing.approval.approve'),
  ('financial_controller','pricing.approval.verify'),
  ('financial_controller','pricing.approval.correct'),
  ('independent_auditor','pricing.approval.verify'),
  ('compliance','operational.approval.prepare'),
  ('compliance','operational.approval.review'),
  ('compliance','operational.approval.correct'),
  ('executive_management','operational.approval.approve'),
  ('executive_management','operational.approval.correct'),
  ('independent_auditor','operational.approval.verify'),
  ('accounting','tax_allocation.approval.prepare'),
  ('accounting','tax_allocation.approval.review'),
  ('financial_controller','tax_allocation.approval.approve'),
  ('financial_controller','tax_allocation.approval.verify'),
  ('financial_controller','tax_allocation.approval.correct'),
  ('independent_auditor','tax_allocation.approval.verify'),
  ('accounting','payment.approval.prepare'),
  ('accounting','payment.approval.review'),
  ('financial_controller','payment.approval.approve'),
  ('financial_controller','payment.approval.verify'),
  ('financial_controller','payment.approval.correct'),
  ('independent_auditor','payment.approval.verify'),
  ('accounting','custody.approval.prepare'),
  ('accounting','custody.approval.review'),
  ('financial_controller','custody.approval.approve'),
  ('financial_controller','custody.approval.verify'),
  ('financial_controller','custody.approval.correct'),
  ('independent_auditor','custody.approval.verify'),
  ('compliance','safety.approval.prepare'),
  ('compliance','safety.approval.review'),
  ('compliance','safety.approval.approve'),
  ('compliance','safety.approval.correct'),
  ('independent_auditor','safety.approval.verify')
on conflict do nothing;

create or replace function approval_required_permission(p_approval_scope text, p_event_type text)
returns text
language plpgsql
immutable
set search_path = pg_catalog, public
as $$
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
  if p_approval_scope in ('legal','pricing','operational','tax_allocation','payment','custody','safety') then
    return p_approval_scope || '.approval.' || case p_event_type
      when 'prepared' then 'prepare'
      when 'submitted' then 'prepare'
      when 'reviewed' then 'review'
      when 'approved' then 'approve'
      when 'rejected' then 'approve'
      when 'verified' then 'verify'
      when 'posted' then 'verify'
      when 'corrected' then 'correct'
      when 'reversed' then 'correct'
      when 'superseded' then 'correct'
      else 'approve'
    end;
  end if;
  return null;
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
  if required_permission is not null
    and not public.approval_actor_has_permission(NEW.organization_id,NEW.actor_user_id,required_permission) then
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
