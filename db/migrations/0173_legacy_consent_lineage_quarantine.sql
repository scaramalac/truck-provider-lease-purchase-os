-- Quarantine elections whose surviving evidence fails the now-enforced exact consent lineage.
-- This migration only quarantines invalid reliance; it never rewrites or fabricates consent.

update contractor_service_elections election
   set status='legacy_evidence_required',updated_at=now()
  from evidence_references evidence
 where evidence.organization_id=election.organization_id
   and evidence.id=election.consent_evidence_reference_id
   and election.status in ('elected_pending_activation','active')
   and (
     evidence.idempotency_key is null
     or evidence.idempotency_key is distinct from election.election_request_key
     or evidence.effective_start is distinct from election.effective_start
     or election.terms_disclosure_payload is distinct from election.terms_disclosure_canonical::jsonb
   );
