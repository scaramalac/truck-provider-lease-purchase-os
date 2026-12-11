create table document_scan_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  document_object_id uuid not null,
  scanner_adapter text not null,
  scan_status text not null check (scan_status in ('pending','not_required','clean','suspicious','infected','failed')),
  evidence_reference text,
  detail text,
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  foreign key (document_object_id, organization_id) references document_objects(id, organization_id),
  unique (id, organization_id)
);

create trigger document_scan_events_append_only before update or delete on document_scan_events
for each row execute function prevent_update_delete();

alter table document_scan_events enable row level security;
alter table document_scan_events force row level security;
create policy document_scan_events_management_tenant on document_scan_events
  using (organization_id::text = current_setting('app.organization_id', true) and current_setting('app.actor_type', true) in ('management','system'))
  with check (organization_id::text = current_setting('app.organization_id', true) and current_setting('app.actor_type', true) in ('management','system'));
