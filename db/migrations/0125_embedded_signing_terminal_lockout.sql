create or replace function validate_embedded_signing_session_lifecycle()
returns trigger
language plpgsql
set search_path = public
as $$
declare recipient_status text;
declare envelope_status text;
begin
  select ser.status,se.status into recipient_status,envelope_status
    from signature_envelope_recipients ser
    join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id
   where ser.organization_id=NEW.organization_id
     and ser.id=NEW.signature_envelope_recipient_id
     and ser.signature_envelope_id=NEW.signature_envelope_id;

  if recipient_status is null or envelope_status is null then
    raise exception 'embedded signing session recipient and envelope evidence is unresolved';
  end if;
  if recipient_status not in ('created','invited','viewed') then
    raise exception 'embedded signing sessions cannot be created or completed for a terminal or signed recipient';
  end if;
  if envelope_status not in ('draft','created','sent','delivered','partially_signed') then
    raise exception 'embedded signing sessions cannot be created or completed for a terminal envelope';
  end if;
  return NEW;
end;
$$;

drop trigger if exists embedded_signing_sessions_terminal_lockout on embedded_signing_sessions;
create trigger embedded_signing_sessions_terminal_lockout before insert or update on embedded_signing_sessions
for each row execute function validate_embedded_signing_session_lifecycle();
