-- Signature envelope document membership and content hashes are evidence of
-- what was presented for signature. They may be assembled only while the
-- envelope remains in draft/creation preparation; once sent, delivered,
-- signed, or terminal, corrections require explicit amendment evidence rather
-- than mutation of the original envelope-document row.

create or replace function enforce_signature_envelope_document_immutability() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare parent_status text;
declare parent_envelope_id uuid;
declare parent_organization_id uuid;
begin
  if TG_OP = 'DELETE' then
    parent_envelope_id := OLD.signature_envelope_id;
    parent_organization_id := OLD.organization_id;
  else
    parent_envelope_id := NEW.signature_envelope_id;
    parent_organization_id := NEW.organization_id;
  end if;

  select se.status into parent_status
    from signature_envelopes se
   where se.organization_id=parent_organization_id
     and se.id=parent_envelope_id
   for update;

  if parent_status is null then
    raise exception 'signature envelope document parent not found';
  end if;

  if parent_status not in ('draft','created') then
    raise exception 'signature envelope document evidence is immutable after envelope preparation';
  end if;

  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end;
$$;

drop trigger if exists signature_envelope_documents_immutability on signature_envelope_documents;
create trigger signature_envelope_documents_immutability
before insert or update or delete on signature_envelope_documents
for each row execute function enforce_signature_envelope_document_immutability();
