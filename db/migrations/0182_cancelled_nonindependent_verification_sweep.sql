-- Cancelled elections also represent historical reliance on custodial consent. If their verification
-- chain lacked independent actors, quarantine that lineage so dependent charges and corrections are reviewed.

update contractor_service_elections election
   set status='legacy_evidence_required',updated_at=now()
  from evidence_references evidence
 where evidence.organization_id=election.organization_id
   and evidence.id=election.consent_evidence_reference_id
   and election.status='cancelled'
   and (evidence.document_object_id is not null or nullif(btrim(coalesce(evidence.external_reference, '')), '') is not null)
   and exists (
     select 1
       from approval_events verified
       join approval_events approved on approved.organization_id=verified.organization_id and approved.id=verified.prior_event_id
       join approval_events reviewed on reviewed.organization_id=verified.organization_id and reviewed.id=approved.prior_event_id
       join approval_events prepared on prepared.organization_id=verified.organization_id and prepared.id=reviewed.prior_event_id
      where verified.organization_id=election.organization_id
        and verified.subject_type='evidence_reference'
        and verified.subject_id=election.consent_evidence_reference_id
        and verified.approval_scope='evidence'
        and verified.event_type='verified'
        and not exists (
          select 1 from approval_events child
           where child.organization_id=verified.organization_id
             and child.prior_event_id=verified.id
        )
        and (
          verified.actor_user_id=evidence.submitted_by
          or verified.actor_user_id=approved.actor_user_id
          or verified.actor_user_id=reviewed.actor_user_id
          or verified.actor_user_id=prepared.actor_user_id
          or prepared.actor_user_id=evidence.submitted_by
          or reviewed.actor_user_id=evidence.submitted_by
          or approved.actor_user_id=evidence.submitted_by
        )
   );
