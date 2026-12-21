-- Legal generation evidence must be immutable and naturally retry-safe.
-- A locked transaction input is immutable in every column, immutable legal
-- versions cannot regress or have any artifact hash/content mutated, approval
-- history is append-only, and a package assembly is bound to the transaction
-- input claimed by the generation transaction.

alter table contract_package_assemblies add column if not exists transaction_input_id uuid;

update contract_package_assemblies
   set transaction_input_id=(manifest->>'transaction_input_id')::uuid
 where transaction_input_id is null
   and manifest ? 'transaction_input_id'
   and manifest->>'transaction_input_id' ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';

alter table contract_package_assemblies
  drop constraint if exists contract_package_assemblies_transaction_input_fk;
alter table contract_package_assemblies
  add constraint contract_package_assemblies_transaction_input_fk
  foreign key (transaction_input_id, organization_id) references contract_transaction_inputs(id, organization_id);

create unique index if not exists contract_package_assemblies_one_per_transaction_input_idx
  on contract_package_assemblies (organization_id, contract_instance_id, transaction_input_id)
  where transaction_input_id is not null;

create or replace function prevent_locked_contract_transaction_input_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if TG_OP = 'DELETE' and OLD.locked_at is not null then
    raise exception 'locked transaction input cannot be deleted';
  end if;
  if TG_OP = 'UPDATE' and OLD.locked_at is not null then
    raise exception 'locked transaction input is immutable';
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create or replace function prevent_immutable_legal_version_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if TG_OP = 'DELETE' and OLD.immutable then
    raise exception 'immutable legal document version cannot be deleted';
  end if;
  if TG_OP = 'UPDATE' and OLD.immutable and (
    NEW.immutable is distinct from OLD.immutable or
    NEW.version is distinct from OLD.version or
    NEW.html_content is distinct from OLD.html_content or
    NEW.docx_bytes is distinct from OLD.docx_bytes or
    NEW.pdf_bytes is distinct from OLD.pdf_bytes or
    NEW.source_sections is distinct from OLD.source_sections or
    NEW.html_sha256 is distinct from OLD.html_sha256 or
    NEW.docx_sha256 is distinct from OLD.docx_sha256 or
    NEW.pdf_sha256 is distinct from OLD.pdf_sha256 or
    NEW.source_hash is distinct from OLD.source_hash
  ) then
    raise exception 'immutable legal document version content cannot be changed; create a superseding version';
  end if;
  return coalesce(NEW, OLD);
end;
$$;

drop trigger if exists legal_document_approvals_append_only on legal_document_approvals;
create trigger legal_document_approvals_append_only before update or delete on legal_document_approvals
for each row execute function prevent_update_delete();
