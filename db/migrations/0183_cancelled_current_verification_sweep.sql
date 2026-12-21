-- Cancelled elections are historical reliance and must satisfy the same current-verification rule
-- as active elections. Missing, reversed, or superseded custodial verification quarantines the lineage.


-- Evidence quarantine is a terminal protective state, not reactivation. It must remain available
-- even when the election was already cancelled or rejected.
create or replace function validate_ancillary_election_transition()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.status is distinct from OLD.status then
    if OLD.status = 'legacy_evidence_required' then
      raise exception 'legacy ancillary elections are terminal and require new consent lineage';
    end if;
    if NEW.status = 'legacy_evidence_required' then
      return NEW;
    end if;
    if OLD.status in ('cancelled','rejected') then
      raise exception 'terminal ancillary elections cannot transition to another status';
    end if;
    if OLD.status = 'elected_pending_activation' and NEW.status not in ('active','cancelled','rejected','suspended') then
      raise exception 'invalid pending ancillary election transition';
    end if;
    if OLD.status = 'active' and NEW.status not in ('suspended','cancelled') then
      raise exception 'invalid active ancillary election transition';
    end if;
    if OLD.status = 'suspended' and NEW.status not in ('active','cancelled') then
      raise exception 'invalid suspended ancillary election transition';
    end if;
  end if;
  return NEW;
end;
$$;

update contractor_service_elections election
   set status='legacy_evidence_required',updated_at=now()
  from evidence_references evidence
 where evidence.organization_id=election.organization_id
   and evidence.id=election.consent_evidence_reference_id
   and election.status='cancelled'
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
