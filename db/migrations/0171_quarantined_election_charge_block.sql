-- Charges dependent on quarantined consent lineage are not payable. Uninvoiced charges are cancelled;
-- already-invoiced charges require explicit dispute/reversal correction rather than silent rewriting.

update ancillary_service_charge_events charge
   set status='cancelled',
       dispute_reason=coalesce(charge.dispute_reason,'Consent evidence quarantined; charge cancelled before invoicing'),
       updated_at=now()
  from contractor_service_elections election
 where election.organization_id=charge.organization_id
   and election.id=charge.contractor_service_election_id
   and election.status='legacy_evidence_required'
   and charge.status in ('pending_authorization','authorized');

create or replace function validate_ancillary_charge_consent_lineage()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  election_status text;
begin
  select status into election_status
    from public.contractor_service_elections
   where organization_id=NEW.organization_id
     and id=NEW.contractor_service_election_id;
  if election_status = 'legacy_evidence_required' then
    if TG_OP = 'UPDATE' and NEW.status in ('cancelled','disputed','reversed') then
      return NEW;
    end if;
    raise exception 'ancillary charges cannot be created or advanced for quarantined consent lineage';
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_ancillary_charge_consent_lineage on ancillary_service_charge_events;
create trigger validate_ancillary_charge_consent_lineage
  before insert or update on ancillary_service_charge_events
  for each row execute function validate_ancillary_charge_consent_lineage();
