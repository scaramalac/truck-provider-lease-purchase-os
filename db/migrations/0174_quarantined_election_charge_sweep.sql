-- Migration 0173 can quarantine elections after the first charge sweep. Cancel any still-open
-- charges exposed by that later lineage quarantine; posted/invoiced financial facts require correction evidence.

update ancillary_service_charge_events charge
   set status='cancelled',
       dispute_reason=coalesce(charge.dispute_reason,'Consent evidence quarantined; charge cancelled before invoicing'),
       updated_at=now()
  from contractor_service_elections election
 where election.organization_id=charge.organization_id
   and election.id=charge.contractor_service_election_id
   and election.status='legacy_evidence_required'
   and charge.status in ('pending_authorization','authorized');
