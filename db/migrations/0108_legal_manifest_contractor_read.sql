create policy legal_manifest_entries_contractor_read_non_internal on legal_document_manifest_entries
  for select using (
    app_actor_type() = 'contractor'
    and organization_id = app_current_organization_id()
    and required_status <> 'internal_only'
  );
