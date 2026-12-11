create or replace function enforce_workflow_completion_evidence()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if new.status = 'completed'
     and new.evidence_document_id is null
     and new.integration_import_batch_id is null
     and exists (
       select 1
       from workflow_definitions wd
       where wd.id = new.workflow_definition_id
         and wd.organization_id = new.organization_id
         and wd.requires_evidence = true
     ) then
    raise exception 'workflow completion requires supporting evidence';
  end if;
  return new;
end;
$$;
