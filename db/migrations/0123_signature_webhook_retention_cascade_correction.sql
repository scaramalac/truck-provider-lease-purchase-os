create or replace function protect_signature_webhook_processing_delete()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not exists(
    select 1 from signature_webhook_intake intake
     where intake.id = OLD.signature_webhook_intake_id
       and intake.organization_id = OLD.organization_id
  ) then
    return OLD;
  end if;
  if exists(
    select 1 from signature_webhook_intake intake
     where intake.id = OLD.signature_webhook_intake_id
       and intake.organization_id = OLD.organization_id
       and intake.processing_status = 'quarantined'
       and intake.verification_status <> 'verified'
       and intake.retention_expires_at is not null
       and intake.retention_expires_at < now()
  ) then
    return OLD;
  end if;
  raise exception 'signature webhook processing evidence is append-only until parent quarantine retention expiry';
end;
$$;
