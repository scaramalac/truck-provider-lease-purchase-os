-- Deactivating or legally rejecting a service immediately suspends active reliance.
-- Reactivation remains controlled and is revalidated against current service legality.

create or replace function suspend_ancillary_elections_for_service_invalidation()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if NEW.active is not true or (NEW.required_legal_approval and NEW.legal_approval_status <> 'approved') then
    update public.contractor_service_elections election
       set status='suspended',updated_at=now()
     where election.organization_id=NEW.organization_id
       and election.service_catalog_id=NEW.id
       and election.status='active';
  end if;
  return NEW;
end;
$$;

drop trigger if exists ancillary_service_invalidation_suspends_elections on ancillary_service_catalog;
create trigger ancillary_service_invalidation_suspends_elections
after update of active,required_legal_approval,legal_approval_status on ancillary_service_catalog
for each row execute function suspend_ancillary_elections_for_service_invalidation();

-- Sweep currently active elections attached to services that are already inactive or not legally approved.
update contractor_service_elections election
   set status='suspended',updated_at=now()
  from ancillary_service_catalog service
 where service.organization_id=election.organization_id
   and service.id=election.service_catalog_id
   and election.status='active'
   and (service.active is not true or (service.required_legal_approval and service.legal_approval_status <> 'approved'));
