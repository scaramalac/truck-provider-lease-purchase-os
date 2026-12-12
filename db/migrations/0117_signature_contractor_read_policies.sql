-- Contractors need read visibility into package composition and signer status for
-- their own nonproduction signing workflow. Management/system mutation controls
-- remain unchanged; these policies are read-only.
create policy legal_envelope_documents_contractor_read on signature_envelope_documents
  for select using (
    app_actor_type() = 'contractor'
    and organization_id = app_current_organization_id()
    and exists(
      select 1
        from signature_envelopes se
        join signature_requests sr on sr.id = se.signature_request_id and sr.organization_id = se.organization_id
        join legal_workflow_instances wi on wi.id = sr.workflow_instance_id and wi.organization_id = sr.organization_id
       where se.id = signature_envelope_documents.signature_envelope_id
         and se.organization_id = signature_envelope_documents.organization_id
         and wi.contractor_id = app_current_contractor_id()
    )
  );

create policy legal_envelope_recipients_contractor_read on signature_envelope_recipients
  for select using (
    app_actor_type() = 'contractor'
    and organization_id = app_current_organization_id()
    and exists(
      select 1
        from signature_envelopes se
        join signature_requests sr on sr.id = se.signature_request_id and sr.organization_id = se.organization_id
        join legal_workflow_instances wi on wi.id = sr.workflow_instance_id and wi.organization_id = sr.organization_id
       where se.id = signature_envelope_recipients.signature_envelope_id
         and se.organization_id = signature_envelope_recipients.organization_id
         and wi.contractor_id = app_current_contractor_id()
    )
  );

create policy legal_delivery_records_contractor_read on legal_document_delivery_records
  for select using (
    app_actor_type() = 'contractor'
    and organization_id = app_current_organization_id()
    and exists(
      select 1
        from executed_legal_documents eld
        join legal_workflow_instances wi on wi.id = eld.workflow_instance_id and wi.organization_id = eld.organization_id
       where eld.id = legal_document_delivery_records.executed_legal_document_id
         and eld.organization_id = legal_document_delivery_records.organization_id
         and wi.contractor_id = app_current_contractor_id()
    )
  );
