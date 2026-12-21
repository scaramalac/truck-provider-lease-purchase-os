-- Losing current custodial-consent verification invalidates existing election reliance, not only future inserts.
-- Open financial authorization is cancelled; invoiced/settled effects require separate correction/reversal evidence.

create or replace function quarantine_ancillary_elections_for_invalidated_consent()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.approval_scope='evidence'
    and NEW.subject_type='evidence_reference'
    and NEW.event_type in ('corrected','reversed','superseded') then
    update public.contractor_service_elections election
       set status='legacy_evidence_required',updated_at=now()
     where election.organization_id=NEW.organization_id
       and election.consent_evidence_reference_id=NEW.subject_id
       and election.status in ('elected_pending_activation','active');

    update public.ancillary_service_charge_events charge
       set status='cancelled',
           dispute_reason=coalesce(charge.dispute_reason,'Consent verification invalidated; charge cancelled before invoicing'),
           updated_at=now()
      from public.contractor_service_elections election
     where election.organization_id=NEW.organization_id
       and election.consent_evidence_reference_id=NEW.subject_id
       and election.id=charge.contractor_service_election_id
       and charge.status in ('pending_authorization','authorized');
  end if;
  return NEW;
end;
$$;

drop trigger if exists approval_event_invalidate_ancillary_consent on approval_events;
create trigger approval_event_invalidate_ancillary_consent
after insert on approval_events
for each row execute function quarantine_ancillary_elections_for_invalidated_consent();

-- Sweep elections whose custodial evidence is not currently verified under the chain-leaf rule.
update contractor_service_elections election
   set status='legacy_evidence_required',updated_at=now()
  from evidence_references evidence
 where evidence.organization_id=election.organization_id
   and evidence.id=election.consent_evidence_reference_id
   and election.status in ('elected_pending_activation','active')
   and (evidence.document_object_id is not null or nullif(btrim(coalesce(evidence.external_reference, '')), '') is not null)
   and coalesce((
     select verification.event_type
       from approval_events verification
      where verification.organization_id=election.organization_id
        and verification.subject_type='evidence_reference'
        and verification.subject_id=election.consent_evidence_reference_id
        and verification.approval_scope='evidence'
        and not exists (
          select 1 from approval_events child
           where child.organization_id=verification.organization_id
             and child.prior_event_id=verification.id
        )
      order by verification.created_at desc
      limit 1
   ), '') <> 'verified';

update ancillary_service_charge_events charge
   set status='cancelled',
       dispute_reason=coalesce(charge.dispute_reason,'Consent evidence quarantined; charge cancelled before invoicing'),
       updated_at=now()
  from contractor_service_elections election
 where election.organization_id=charge.organization_id
   and election.id=charge.contractor_service_election_id
   and election.status='legacy_evidence_required'
   and charge.status in ('pending_authorization','authorized');
