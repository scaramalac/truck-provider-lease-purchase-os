-- Generated contract-package artifacts are immutable even when they are not executed agreements.

alter table document_objects
  add column if not exists immutable_generated boolean not null default false;

create or replace function prevent_protected_document_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if TG_OP = 'DELETE' and (OLD.immutable_executed or OLD.legal_hold or OLD.immutable_generated) then
    raise exception 'protected document cannot be deleted while immutable or under legal hold';
  end if;
  if TG_OP = 'UPDATE' and (OLD.immutable_executed or OLD.legal_hold or OLD.immutable_generated) and (
    NEW.storage_key is distinct from OLD.storage_key or
    NEW.sha256 is distinct from OLD.sha256 or
    NEW.size_bytes is distinct from OLD.size_bytes or
    NEW.content_type is distinct from OLD.content_type
  ) then
    raise exception 'protected document content metadata cannot be overwritten';
  end if;
  return coalesce(NEW, OLD);
end;
$$;
