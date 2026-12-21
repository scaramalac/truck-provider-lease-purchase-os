-- Charge financial decisions require scoped lifecycle permissions and a
-- current, uncorrected approved decision before they can resolve charge holds.

insert into permissions(code,description) values
  ('financial.approval.prepare','prepare charge financial approval decisions'),
  ('financial.approval.review','review charge financial approval decisions'),
  ('financial.approval.approve','approve charge financial decisions')
on conflict(code) do nothing;

insert into role_permissions(role_code,permission_code) values
  ('company_owner','financial.approval.prepare'),
  ('company_owner','financial.approval.review'),
  ('company_owner','financial.approval.approve'),
  ('accounting','financial.approval.prepare'),
  ('accounting','financial.approval.review'),
  ('financial_controller','financial.approval.prepare'),
  ('financial_controller','financial.approval.review'),
  ('financial_controller','financial.approval.approve')
on conflict do nothing;

create or replace function ancillary_financial_approval_current(
  p_organization_id uuid,
  p_charge_event_id uuid,
  p_approval_event_id uuid
)
returns boolean
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  return exists (
    select 1
      from public.approval_events approval
     where approval.organization_id=p_organization_id
       and approval.id=p_approval_event_id
       and approval.subject_type='charge_event'
       and approval.subject_id=p_charge_event_id
       and approval.approval_scope='financial'
       and approval.event_type='approved'
       and not exists (
         select 1
           from public.approval_events negative_child
          where negative_child.organization_id=approval.organization_id
            and negative_child.prior_event_id=approval.id
            and negative_child.event_type in ('corrected','reversed','superseded','rejected')
       )
  );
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

  if NEW.subject_type='charge_event' and NEW.approval_scope='financial' then
    required_permission := case NEW.event_type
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
    if not exists (
      select 1
        from public.user_roles ur
        join public.role_permissions rp on rp.role_code=ur.role_code
       where ur.organization_id=NEW.organization_id
         and ur.user_id=NEW.actor_user_id
         and ur.revoked_at is null
         and rp.permission_code=required_permission
    ) then
      raise exception 'charge financial approval actor lacks the required lifecycle permission';
    end if;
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
      or not public.ancillary_financial_approval_current(NEW.organization_id,NEW.charge_event_id,NEW.approval_event_id) then
      raise exception 'hold-resolution financial evidence requires a current approved charge financial decision';
    end if;
  elsif NEW.approval_event_id is not null then
    raise exception 'approval lineage is currently valid only for hold-resolution financial evidence';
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
      if OLD.journal_entry_id is not null
        and not public.ancillary_reversal_journal_exact(NEW.organization_id,OLD.journal_entry_id,NEW.reversal_journal_entry_id,NEW.id) then
        raise exception 'reversal status requires an exact posted reversal journal with matching entity, period, batch, and charge lineage';
      end if;
    end if;

    if NEW.status='authorized' and OLD.status in ('settled','paid') then
      if OLD.journal_entry_id is null or NEW.reversal_journal_entry_id is null then
        raise exception 'settlement reopening requires a linked posted reversal journal';
      end if;
      if not public.ancillary_reversal_journal_exact(NEW.organization_id,OLD.journal_entry_id,NEW.reversal_journal_entry_id,NEW.id) then
        raise exception 'settlement reopening requires an exact posted reversal journal with matching entity, period, batch, and charge lineage';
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
       and public.ancillary_financial_approval_current(NEW.organization_id,NEW.id,approval.id);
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
