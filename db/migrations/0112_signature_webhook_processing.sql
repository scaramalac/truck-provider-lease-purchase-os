drop trigger if exists signature_webhook_intake_append_only on signature_webhook_intake;

create or replace function protect_signature_webhook_payload()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if NEW.raw_body is distinct from OLD.raw_body or NEW.raw_body_sha256 is distinct from OLD.raw_body_sha256 or NEW.headers_redacted is distinct from OLD.headers_redacted then
    raise exception 'signature webhook raw evidence is immutable; insert a correction processing record instead';
  end if;
  return NEW;
end;
$$;

create trigger signature_webhook_payload_immutable before update on signature_webhook_intake
for each row execute function protect_signature_webhook_payload();
create trigger signature_webhook_no_delete before delete on signature_webhook_intake
for each row execute function prevent_update_delete();

create table signature_webhook_processing_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  signature_webhook_intake_id uuid not null,
  event_type text not null,
  status text not null check (status in ('pending','processed','duplicate','quarantined','dead_lettered')),
  details jsonb not null default '{}'::jsonb,
  actor_type text not null default 'system',
  created_at timestamptz not null default now(),
  foreign key (signature_webhook_intake_id, organization_id) references signature_webhook_intake(id, organization_id),
  unique (id, organization_id)
);

create trigger signature_webhook_processing_events_append_only before update or delete on signature_webhook_processing_events
for each row execute function prevent_update_delete();

alter table signature_webhook_processing_events enable row level security;
alter table signature_webhook_processing_events force row level security;
create policy signature_webhook_processing_management_all on signature_webhook_processing_events
  using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
