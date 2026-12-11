-- Ancillary service election eligibility evidence required for charge authorization review.

select set_config('app.actor_type','system',true);

alter table contractor_service_elections
  add column if not exists eligibility_status text not null default 'pending'
    check (eligibility_status in ('pending','verified','ineligible','not_applicable')),
  add column if not exists eligibility_evidence_document_id uuid,
  add column if not exists eligibility_verified_at timestamptz,
  add column if not exists eligibility_notes text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='contractor_service_elections_eligibility_evidence_fk') then
    alter table contractor_service_elections
      add constraint contractor_service_elections_eligibility_evidence_fk
      foreign key (eligibility_evidence_document_id, organization_id)
      references document_objects(id, organization_id);
  end if;
end $$;
