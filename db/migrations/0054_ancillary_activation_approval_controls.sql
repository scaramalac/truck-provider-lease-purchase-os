alter table ancillary_service_catalog
  add column if not exists legal_evidence_document_id uuid,
  add column if not exists management_approved_by uuid references users(id),
  add column if not exists management_approved_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='ancillary_catalog_legal_evidence_fk') then
    alter table ancillary_service_catalog
      add constraint ancillary_catalog_legal_evidence_fk
      foreign key (legal_evidence_document_id, organization_id) references document_objects(id, organization_id);
  end if;
end $$;

alter table ancillary_service_catalog
  add constraint ancillary_service_activation_requires_approval
  check (
    active = false or (
      (required_legal_approval = false or (legal_approval_status = 'approved' and legal_evidence_document_id is not null))
      and management_approved_by is not null
      and management_approved_at is not null
    )
  );
