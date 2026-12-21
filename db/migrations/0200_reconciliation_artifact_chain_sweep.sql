-- Elections verified before reconciliation artifacts required their own independent
-- approved lineage cannot remain chargeable under the new invariant.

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
  left join approval_events chain_approval
    on chain_approval.organization_id=verified.organization_id
   and chain_approval.id=verified.prior_event_id
  left join approval_events chain_review
    on chain_review.organization_id=verified.organization_id
   and chain_review.id=chain_approval.prior_event_id
  left join approval_events chain_preparation
    on chain_preparation.organization_id=verified.organization_id
   and chain_preparation.id=chain_review.prior_event_id
 where evidence.organization_id=election.organization_id
   and evidence.id=election.consent_evidence_reference_id
   and election.status in ('elected_pending_activation','active','cancelled')
   and not exists (
     select 1 from approval_events child
      where child.organization_id=verified.organization_id
        and child.prior_event_id=verified.id
   )
   and (
     reconciliation.id is null
     or not exists (
       select 1
         from approval_events reconciliation_approval
         join approval_events reconciliation_review
           on reconciliation_review.organization_id=reconciliation_approval.organization_id
          and reconciliation_review.id=reconciliation_approval.prior_event_id
          and reconciliation_review.event_type='reviewed'
         join approval_events reconciliation_preparation
           on reconciliation_preparation.organization_id=reconciliation_approval.organization_id
          and reconciliation_preparation.id=reconciliation_review.prior_event_id
          and reconciliation_preparation.event_type='prepared'
        where reconciliation_approval.organization_id=verified.organization_id
          and reconciliation_approval.subject_type='evidence_reference'
          and reconciliation_approval.subject_id=reconciliation.id
          and reconciliation_approval.approval_scope='evidence'
          and reconciliation_approval.event_type='approved'
          and not exists (
            select 1 from approval_events child
             where child.organization_id=reconciliation_approval.organization_id
               and child.prior_event_id=reconciliation_approval.id
          )
          and reconciliation_approval.actor_user_id is distinct from verified.actor_user_id
          and reconciliation_approval.actor_user_id is distinct from evidence.submitted_by
          and reconciliation_approval.actor_user_id is distinct from chain_approval.actor_user_id
          and reconciliation_approval.actor_user_id is distinct from chain_review.actor_user_id
          and reconciliation_approval.actor_user_id is distinct from chain_preparation.actor_user_id
          and reconciliation_review.actor_user_id is distinct from verified.actor_user_id
          and reconciliation_review.actor_user_id is distinct from evidence.submitted_by
          and reconciliation_review.actor_user_id is distinct from chain_approval.actor_user_id
          and reconciliation_review.actor_user_id is distinct from chain_review.actor_user_id
          and reconciliation_review.actor_user_id is distinct from chain_preparation.actor_user_id
          and reconciliation_preparation.actor_user_id is distinct from verified.actor_user_id
          and reconciliation_preparation.actor_user_id is distinct from evidence.submitted_by
          and reconciliation_preparation.actor_user_id is distinct from chain_approval.actor_user_id
          and reconciliation_preparation.actor_user_id is distinct from chain_review.actor_user_id
          and reconciliation_preparation.actor_user_id is distinct from chain_preparation.actor_user_id
     )
   );

update ancillary_service_charge_events charge
   set status='cancelled',
       dispute_reason=coalesce(charge.dispute_reason,'Consent reconciliation artifact lacked independent approved lineage; charge cancelled before invoicing'),
       updated_at=now()
  from contractor_service_elections election
 where election.organization_id=charge.organization_id
   and election.id=charge.contractor_service_election_id
   and election.status='legacy_evidence_required'
   and charge.status in ('pending_authorization','authorized');
