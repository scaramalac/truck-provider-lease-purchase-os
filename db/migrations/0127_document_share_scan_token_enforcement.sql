-- Contractor document sharing and download-token scan enforcement.
alter table document_objects
  add column if not exists contractor_visible boolean not null default false;

alter table document_objects
  add column if not exists contractor_shared_purpose text;

alter table document_objects
  add constraint document_objects_contractor_share_purpose
  check (contractor_visible = false or nullif(btrim(coalesce(contractor_shared_purpose, '')), '') is not null) not valid;
alter table document_objects validate constraint document_objects_contractor_share_purpose;

alter table document_objects
  add constraint document_objects_bad_scan_requires_quarantine
  check (malware_scan_status in ('pending','not_required','clean') or quarantined_at is not null) not valid;
alter table document_objects validate constraint document_objects_bad_scan_requires_quarantine;

drop policy if exists document_objects_tenant_contractor_isolation on document_objects;
create policy document_objects_tenant_contractor_isolation on document_objects
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or (contractor_id = app_current_contractor_id() and contractor_visible))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or (contractor_id = app_current_contractor_id() and contractor_visible))
  );

drop policy if exists document_download_tokens_tenant_contractor_isolation on document_download_tokens;
create policy document_download_tokens_tenant_contractor_isolation on document_download_tokens
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from document_objects d where d.id = document_download_tokens.document_object_id and d.organization_id = document_download_tokens.organization_id and d.contractor_id = app_current_contractor_id() and d.contractor_visible))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from document_objects d where d.id = document_download_tokens.document_object_id and d.organization_id = document_download_tokens.organization_id and d.contractor_id = app_current_contractor_id() and d.contractor_visible))
  );

create or replace function enforce_document_download_token_scan_state()
returns trigger
language plpgsql
as $$
declare
  scan_state text;
  quarantined timestamptz;
begin
  select malware_scan_status, quarantined_at into scan_state, quarantined
    from document_objects
   where organization_id = NEW.organization_id
     and id = NEW.document_object_id;
  if scan_state is null then
    raise exception 'download token document must belong to the organization';
  end if;
  if quarantined is not null or scan_state not in ('clean','not_required') then
    raise exception 'document download tokens require a clean or not-required malware scan state';
  end if;
  return NEW;
end;
$$;

drop trigger if exists document_download_tokens_scan_state on document_download_tokens;
create trigger document_download_tokens_scan_state
before insert or update of document_object_id on document_download_tokens
for each row execute function enforce_document_download_token_scan_state();
