-- Verification chains accepted before immutable reconciliation evidence was required cannot
-- continue to support consumer-financial elections. Quarantine active, pending, and cancelled reliance.

update contractor_service_elections election
   set status='legacy_evidence_required',updated_at=now()
  from evidence_references evidence
  join approval_events verified
    on verified.organization_id=evidence.organization_id
   and verified.subject_type='evidence_reference'
   and verified.subject_id=evidence.id
   and verified.approval_scope='evidence'
   and verified.event_type='verified'
  left join evidence_references reconciliation
    on reconciliation.organization_id=verified.organization_id
   and reconciliation.id=verified.evidence_reference_id
 where evidence.organization_id=election.organization_id
   and evidence.id=election.consent_evidence_reference_id
   and election.status in ('elected_pending_activation','active','cancelled')
   and (evidence.document_object_id is not null or nullif(btrim(coalesce(evidence.external_reference, '')), '') is not null)
   and not exists (
     select 1 from approval_events child
      where child.organization_id=verified.organization_id
        and child.prior_event_id=verified.id
   )
   and (
     verified.evidence_reference_id is null
     or reconciliation.id is null
     or reconciliation.evidence_type <> 'external_reconciliation'
     or reconciliation.related_evidence_reference_id is distinct from evidence.id
     or reconciliation.contractor_id is distinct from evidence.contractor_id
     or reconciliation.submitted_by = verified.actor_user_id
   );

update ancillary_service_charge_events charge
   set status='cancelled',
       dispute_reason=coalesce(charge.dispute_reason,'Consent verification lacked immutable reconciliation evidence; charge cancelled before invoicing'),
       updated_at=now()
  from contractor_service_elections election
 where election.organization_id=charge.organization_id
   and election.id=charge.contractor_service_election_id
   and election.status='legacy_evidence_required'
   and charge.status in ('pending_authorization','authorized');
