alter table integration_connections
  add column if not exists adapter_type text not null default 'csv_import',
  add column if not exists direction text not null default 'inbound' check (direction in ('inbound','outbound','bidirectional','storage','notification','monitoring')),
  add column if not exists supported_entity_types jsonb not null default '[]'::jsonb,
  add column if not exists configuration jsonb not null default '{}'::jsonb,
  add column if not exists production_writeback_enabled boolean not null default false,
  add column if not exists last_validated_at timestamptz,
  add column if not exists last_error text,
  add column if not exists configuration_updated_by uuid references users(id),
  add column if not exists configuration_updated_at timestamptz;

alter table integration_connections
  drop constraint if exists integration_connections_production_writeback_disabled;
alter table integration_connections
  add constraint integration_connections_production_writeback_disabled check (production_writeback_enabled = false);

alter table integration_connections
  drop constraint if exists integration_connections_credentials_reference_format;
alter table integration_connections
  add constraint integration_connections_credentials_reference_format check (
    credentials_reference is null or credentials_reference ~ '^(env|secretref):[A-Z][A-Z0-9_]{2,127}$'
  );

create table integration_entity_mappings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  provider text not null,
  environment text not null,
  entity_type text not null check (entity_type in ('contractor','truck','trailer','equipment_assignment','freight_transaction','settlement_line','delivery_document')),
  external_record_id text not null,
  revision_identifier text not null default 'original',
  internal_contractor_id uuid,
  internal_equipment_unit_id uuid,
  internal_freight_transaction_id uuid,
  internal_contract_instance_id uuid,
  internal_document_object_id uuid,
  mapping_status text not null default 'active' check (mapping_status in ('proposed','active','superseded','rejected')),
  source_payload_hash text,
  approved_by uuid references users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (internal_contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (internal_equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  foreign key (internal_freight_transaction_id, organization_id) references freight_transactions(id, organization_id),
  foreign key (internal_contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (internal_document_object_id, organization_id) references document_objects(id, organization_id),
  unique (organization_id, provider, environment, entity_type, external_record_id),
  unique (id, organization_id),
  check (num_nonnulls(internal_contractor_id, internal_equipment_unit_id, internal_freight_transaction_id, internal_contract_instance_id, internal_document_object_id) = 1),
  check (source_payload_hash is null or source_payload_hash ~ '^[0-9a-f]{64}$')
);

alter table integration_entity_mappings enable row level security;
alter table integration_entity_mappings force row level security;
create policy integration_entity_mappings_tenant_isolation on integration_entity_mappings
  using (organization_id::text = current_setting('app.organization_id', true) and current_setting('app.actor_type', true) in ('management','system'))
  with check (organization_id::text = current_setting('app.organization_id', true) and current_setting('app.actor_type', true) in ('management','system'));

alter table document_objects
  add column if not exists storage_backend text not null default 'local_private_development',
  add column if not exists malware_scan_status text not null default 'pending' check (malware_scan_status in ('pending','not_required','clean','suspicious','infected','failed')),
  add column if not exists malware_scan_completed_at timestamptz,
  add column if not exists quarantined_at timestamptz,
  add column if not exists scan_evidence_reference text,
  add column if not exists storage_versioning_enabled boolean not null default false,
  add column if not exists retention_lock_enabled boolean not null default false;

alter table document_objects
  drop constraint if exists document_objects_quarantined_not_downloadable;
alter table document_objects
  add constraint document_objects_quarantined_not_downloadable check (quarantined_at is null or malware_scan_status in ('suspicious','infected','failed'));

alter table audit_events
  add column if not exists previous_chain_hash text check (previous_chain_hash is null or previous_chain_hash ~ '^[0-9a-f]{64}$'),
  add column if not exists chain_hash text check (chain_hash is null or chain_hash ~ '^[0-9a-f]{64}$');

create index if not exists audit_events_org_chain on audit_events(organization_id, created_at, id);

create or replace function apply_audit_chain_hash() returns trigger as $$
declare
  latest_hash text;
  canonical text;
begin
  perform pg_advisory_xact_lock(hashtextextended(coalesce(NEW.organization_id::text, 'global'), 0));
  select chain_hash into latest_hash
    from audit_events
    where organization_id is not distinct from NEW.organization_id
      and chain_hash is not null
    order by created_at desc, id desc
    limit 1;
  canonical := concat_ws('|',
    coalesce(latest_hash, 'genesis'),
    coalesce(NEW.organization_id::text, ''),
    coalesce(NEW.contractor_id::text, ''),
    coalesce(NEW.actor_user_id::text, ''),
    NEW.actor_type,
    NEW.action,
    NEW.entity_type,
    coalesce(NEW.entity_id::text, ''),
    coalesce(NEW.before_hash, ''),
    coalesce(NEW.after_hash, ''),
    coalesce(NEW.request_id, ''),
    coalesce(NEW.approval_reference, ''),
    coalesce(NEW.application_version, ''),
    coalesce(NEW.business_config_version_id::text, ''),
    coalesce(NEW.contract_instance_id::text, ''),
    to_char(coalesce(NEW.created_at, now()) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
  );
  NEW.previous_chain_hash := latest_hash;
  NEW.chain_hash := encode(digest(canonical, 'sha256'), 'hex');
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists audit_events_chain_hash on audit_events;
create trigger audit_events_chain_hash
  before insert on audit_events
  for each row execute function apply_audit_chain_hash();
