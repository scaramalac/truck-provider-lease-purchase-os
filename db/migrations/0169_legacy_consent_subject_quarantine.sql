-- Elections whose consent evidence predates exact subject binding are quarantined.
-- The system must create a new affirmative consent/election lineage rather than rewriting evidence.

update contractor_service_elections election
   set status='legacy_evidence_required',updated_at=now()
  from evidence_references evidence
 where evidence.organization_id=election.organization_id
   and evidence.id=election.consent_evidence_reference_id
   and election.status in ('elected_pending_activation','active')
   and evidence.subject_content_hash is distinct from election.terms_disclosure_hash;
