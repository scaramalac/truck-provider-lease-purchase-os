-- A required legal document may have only one active authoritative signature envelope.
-- The trigger locks the required-document row before checking so concurrent envelope creation
-- serializes on the document instead of relying on application read/check ordering.

create or replace function enforce_single_active_signature_document_envelope() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare parent_status text;
begin
  select se.status into parent_status
    from signature_envelopes se
   where se.organization_id=NEW.organization_id
     and se.id=NEW.signature_envelope_id;
  if parent_status is null then
    raise exception 'signature envelope document parent not found';
  end if;
  if parent_status not in ('draft','created','sent','delivered','partially_signed') then
    return NEW;
  end if;

  perform 1
    from legal_required_document_instances rdi
   where rdi.organization_id=NEW.organization_id
     and rdi.id=NEW.required_document_instance_id
   for update;

  if exists (
    select 1
      from signature_envelope_documents other
      join signature_envelopes other_envelope
        on other_envelope.organization_id=other.organization_id
       and other_envelope.id=other.signature_envelope_id
     where other.organization_id=NEW.organization_id
       and other.required_document_instance_id=NEW.required_document_instance_id
       and other.signature_envelope_id<>NEW.signature_envelope_id
       and other_envelope.status in ('draft','created','sent','delivered','partially_signed')
  ) then
    raise exception 'required document already has an active authoritative signature envelope';
  end if;
  return NEW;
end;
$$;

drop trigger if exists enforce_single_active_signature_document_envelope on signature_envelope_documents;
create trigger enforce_single_active_signature_document_envelope
before insert or update of signature_envelope_id, required_document_instance_id on signature_envelope_documents
for each row execute function enforce_single_active_signature_document_envelope();
