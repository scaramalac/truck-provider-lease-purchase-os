-- Idempotent document upload records are immutable evidence once committed.

create or replace function prevent_document_upload_identity_mutation()
returns trigger
language plpgsql
as $$
begin
  if TG_OP = 'DELETE' then
    if OLD.idempotency_key is not null then
      raise exception 'idempotent document upload evidence cannot be deleted';
    end if;
    return OLD;
  end if;

  if coalesce(OLD.idempotency_key, NEW.idempotency_key) is null then
    return NEW;
  end if;

  if NEW.idempotency_key is distinct from OLD.idempotency_key
    or NEW.storage_key is distinct from OLD.storage_key
    or NEW.contractor_id is distinct from OLD.contractor_id
    or NEW.owner_type is distinct from OLD.owner_type
    or NEW.owner_id is distinct from OLD.owner_id
    or NEW.original_filename is distinct from OLD.original_filename
    or NEW.content_type is distinct from OLD.content_type
    or NEW.size_bytes is distinct from OLD.size_bytes
    or NEW.sha256 is distinct from OLD.sha256
    or NEW.classification is distinct from OLD.classification
    or NEW.uploaded_by is distinct from OLD.uploaded_by
    or NEW.malware_scan_status is distinct from OLD.malware_scan_status
    or NEW.scan_evidence_reference is distinct from OLD.scan_evidence_reference
    or NEW.contractor_visible is distinct from OLD.contractor_visible
    or NEW.contractor_shared_purpose is distinct from OLD.contractor_shared_purpose
  then
    raise exception 'idempotent document upload identity metadata is immutable';
  end if;
  return NEW;
end;
$$;

drop trigger if exists document_upload_identity_immutable on document_objects;
create trigger document_upload_identity_immutable
before update or delete on document_objects
for each row execute function prevent_document_upload_identity_mutation();
