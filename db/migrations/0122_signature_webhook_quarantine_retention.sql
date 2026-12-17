alter table signature_webhook_intake
  add column if not exists retention_expires_at timestamptz;

update signature_webhook_intake
   set retention_expires_at = case
     when processing_status = 'quarantined' then received_at + interval '30 days'
     else null
   end
 where retention_expires_at is null and processing_status = 'quarantined';

alter table signature_webhook_processing_events
  drop constraint if exists signature_webhook_processing__signature_webhook_intake_id__fkey;

alter table signature_webhook_processing_events
  add constraint signature_webhook_processing__signature_webhook_intake_id__fkey
  foreign key (signature_webhook_intake_id, organization_id)
  references signature_webhook_intake(id, organization_id)
  on delete cascade;

create or replace function protect_signature_webhook_delete()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if OLD.processing_status = 'quarantined'
     and OLD.verification_status <> 'verified'
     and OLD.retention_expires_at is not null
     and OLD.retention_expires_at < now() then
    return OLD;
  end if;
  raise exception 'signature webhook intake evidence is append-only until its approved quarantine retention expiry';
end;
$$;

create or replace function protect_signature_webhook_processing_delete()
returns trigger
language plpgsql
set search_path = public
as $$
begin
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

drop trigger if exists signature_webhook_no_delete on signature_webhook_intake;
create trigger signature_webhook_no_delete before delete on signature_webhook_intake
for each row execute function protect_signature_webhook_delete();

drop trigger if exists signature_webhook_processing_events_append_only on signature_webhook_processing_events;
create trigger signature_webhook_processing_events_no_update before update on signature_webhook_processing_events
for each row execute function prevent_update_delete();
create trigger signature_webhook_processing_events_no_delete before delete on signature_webhook_processing_events
for each row execute function protect_signature_webhook_processing_delete();

create index if not exists signature_webhook_intake_quarantine_retention_idx
  on signature_webhook_intake(organization_id,provider,processing_status,retention_expires_at);
