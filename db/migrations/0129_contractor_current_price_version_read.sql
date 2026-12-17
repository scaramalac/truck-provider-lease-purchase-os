-- Contractors may read only currently effective approved price versions for active approved services.
-- Server actions still select only the public/version identifier fields needed for disclosure and election.

create policy contractor_current_price_version_read on ancillary_service_price_versions
  for select
  using (
    app_actor_type() = 'contractor'
    and organization_id = app_current_organization_id()
    and status = 'approved_for_modeling'
    and effective_from <= current_date
    and (effective_to is null or effective_to > current_date)
    and exists (
      select 1
      from ancillary_service_catalog service
      where service.id = ancillary_service_price_versions.service_catalog_id
        and service.organization_id = ancillary_service_price_versions.organization_id
        and service.active = true
        and (service.required_legal_approval = false or service.legal_approval_status = 'approved')
    )
  );
