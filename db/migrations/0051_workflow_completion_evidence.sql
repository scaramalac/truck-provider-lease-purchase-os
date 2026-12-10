create or replace function enforce_workflow_completion_evidence()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if new.status = 'completed' and new.evidence_document_id is null and exists (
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

drop trigger if exists workflow_completion_evidence on workflow_instances;
create trigger workflow_completion_evidence
  before insert or update on workflow_instances
  for each row execute function enforce_workflow_completion_evidence();

do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select conname
    from pg_constraint
    where conrelid = 'governance_controls'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%verification_status%evidence_document_id%'
  loop
    execute format('alter table governance_controls drop constraint %I', constraint_name);
  end loop;
end $$;

alter table governance_controls
  add constraint governance_verified_status_requires_evidence
  check (verification_status <> 'verified' or evidence_document_id is not null);
