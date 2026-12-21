-- Existing elections without verifiable consent lineage cannot remain active or pending.
-- They are quarantined rather than backfilled because consent evidence must not be fabricated.

alter table contractor_service_elections
  drop constraint if exists contractor_service_elections_status_check;

alter table contractor_service_elections
  add constraint contractor_service_elections_status_check
  check (status in ('elected_pending_activation','active','suspended','cancelled','rejected','legacy_evidence_required'));

update contractor_service_elections
   set status='legacy_evidence_required',updated_at=now()
 where status in ('elected_pending_activation','active')
   and (
     consent_evidence_reference_id is null
     or terms_disclosure_hash is null
     or terms_disclosure_payload is null
     or terms_disclosure_canonical is null
     or election_request_key is null
   );
