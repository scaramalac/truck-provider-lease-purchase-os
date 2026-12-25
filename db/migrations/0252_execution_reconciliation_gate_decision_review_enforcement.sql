-- R-1/R-2 canon-compliance remediation (lane-evidence/compliance/canon-compliance-remediation-spec-2026-12-21.md).
-- R-1: legal-execution reconciliation gate — a required document instance cannot cross into
-- execution semantics (fully_executed / executed_copy_delivered / active) without reconciled
-- status: a matched provider reconciliation run for electronic execution, or a verified manual
-- execution review for wet/notarized/government-form execution. Enforcement at database trigger
-- layer, consistent with the executed_legal_documents_append_only pattern (0106).
-- R-2: legal-significance decision enforcement — a legal-significance-typed management decision
-- cannot reach a terminal state without a recorded professional-review state transition carrying
-- reviewer identity and timestamp. Authority typing is the discriminator: management-significance
-- typing is never blocked.

-- R-1 -----------------------------------------------------------------------

create or replace function enforce_execution_reconciliation() returns trigger as $$
declare
  executed_record record;
  envelope uuid;
  manual_review_verified boolean;
  provider_reconciled boolean;
begin
  -- the gate fires only when a document instance crosses INTO execution semantics from a
  -- non-executed state; post-execution lifecycle transitions (expiring/expired/archived)
  -- and moves among executed states do not re-fire it.
  if new.state in ('fully_executed','executed_copy_delivered','active')
     and old.state not in ('fully_executed','executed_copy_delivered','active') then

    select eld.execution_method, eld.signature_envelope_document_id
      into executed_record
      from executed_legal_documents eld
     where eld.organization_id = new.organization_id
       and eld.required_document_instance_id = new.id
     order by eld.fully_executed_at desc
     limit 1;

    if not found then
      raise exception 'execution-reconciliation-gate: document instance % cannot reach executed status — no executed legal document evidence exists', new.id;
    end if;

    if executed_record.execution_method in ('wet_signature','notarized','government_form') then
      -- manual execution path: the reconciliation-equivalent surface is the independent
      -- verification review of the received executed document.
      select exists(
        select 1 from manual_execution_records mer
         where mer.organization_id = new.organization_id
           and mer.required_document_instance_id = new.id
           and mer.verification_status = 'verified'
           and mer.reviewer_user_id is not null
           and mer.verified_at is not null
      ) into manual_review_verified;
      if not manual_review_verified then
        raise exception 'execution-reconciliation-gate: document instance % cannot reach executed status — manual execution lacks verified review reconciliation', new.id;
      end if;
    else
      -- electronic/synthetic execution path: direct provider reconciliation must have run
      -- and matched for the envelope carrying this document instance.
      if executed_record.signature_envelope_document_id is null then
        raise exception 'execution-reconciliation-gate: document instance % cannot reach executed status — electronic execution evidence carries no envelope document linkage', new.id;
      end if;
      select sed.signature_envelope_id into envelope
        from signature_envelope_documents sed
       where sed.organization_id = new.organization_id
         and sed.id = executed_record.signature_envelope_document_id;
      if envelope is null then
        raise exception 'execution-reconciliation-gate: document instance % cannot reach executed status — envelope document linkage unresolved', new.id;
      end if;
      select exists(
        select 1 from signature_reconciliation_runs srr
         where srr.organization_id = new.organization_id
           and srr.signature_envelope_id = envelope
           and srr.status = 'matched'
      ) into provider_reconciled;
      if not provider_reconciled then
        raise exception 'execution-reconciliation-gate: document instance % cannot reach executed status — no matched provider reconciliation exists for the executing envelope', new.id;
      end if;
    end if;
  end if;
  return new;
end
$$ language plpgsql;

create trigger legal_required_document_execution_reconciliation_gate
  before update of state on legal_required_document_instances
  for each row execute function enforce_execution_reconciliation();

-- R-2 -----------------------------------------------------------------------
-- professional-review states per the REQ-003-verified status enumeration:
-- pending_counsel / pending_accounting. Terminal states: resolved / not_applicable
-- (matching the application-layer terminal transition definition). Legal-significance
-- typing discriminator: any legal_significance value other than the explicit
-- management-significance values is treated as legally significant — unknown typing
-- fails closed toward requiring professional review.

create or replace function enforce_decision_professional_review() returns trigger as $$
declare
  review_recorded boolean;
begin
  if new.status in ('resolved','not_applicable')
     and old.status is distinct from new.status
     and coalesce(new.legal_significance, '') not in ('none','management_operational','no_legal_significance') then
    select exists(
      select 1 from management_decision_events mde
       where mde.organization_id = new.organization_id
         and mde.management_decision_id = new.id
         and mde.after_status in ('pending_counsel','pending_accounting')
         and mde.actor_user_id is not null
    ) into review_recorded;
    if not review_recorded then
      raise exception 'decision-professional-review-gate: legal-significance-typed decision % cannot reach terminal status without a recorded professional-review state transition carrying reviewer identity', new.decision_identifier;
    end if;
  end if;
  return new;
end
$$ language plpgsql;

create trigger management_decision_professional_review_gate
  before update of status on management_decisions
  for each row execute function enforce_decision_professional_review();
