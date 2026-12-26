-- 0260 — provider-neutral ingestion receipt ledger (round-5, phase-14 adapter era).
--
-- Every adapter extraction (TMS/ELD/fuel/...) records an append-only receipt:
-- content hash, byte size, record count, control totals. The ledger is the
-- integrity foundation for idempotent re-import and independent reconciliation:
--   - unique (organization_id, adapter_scope, content_hash) makes identical-byte
--     re-import idempotent BY THE DATABASE, not by convention
--   - prevent_update_delete trigger + runtime privilege policy registration make
--     receipts immutable evidence — the append-only genus already established in
--     the privilege-governance machinery (0221), composed not duplicated
--   - byte_size + source_system stored alongside the hash so hash-collision
--     handling is explicit at the library layer: same hash with differing
--     metadata is a loud refusal, never a silent merge
--
-- Distinct from integration_import_batches (0001): that table is the CSV-import
-- review-workflow lane; this ledger is the provider-neutral adapter extraction
-- receipt plane — no review workflow, no mutable status, evidence only.

create table integration_ingestion_receipts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  adapter_scope text not null check (adapter_scope ~ '^[a-z][a-z0-9_/-]{1,63}$'),
  source_system text not null,
  content_hash text not null check (content_hash ~ '^sha256:[0-9a-f]{64}$'),
  byte_size bigint not null check (byte_size >= 0),
  record_count integer not null check (record_count >= 0),
  control_totals jsonb not null,
  extraction_occurred_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (organization_id, adapter_scope, content_hash),
  unique (id, organization_id)
);

-- append-only enforcement, two layers per the fleet genus:
--   1. the shared prevent_update_delete trigger (created in an early migration,
--      composed here — the trigger function already exists chain-wide)
--   2. registration in runtime_table_privilege_policy so runtime roles receive
--      select+insert only; the 0221 completeness validation raises if either
--      layer is missing, so this composition cannot half-land silently
create trigger integration_ingestion_receipts_append_only
  before update or delete on integration_ingestion_receipts
  for each row execute function prevent_update_delete();

insert into runtime_table_privilege_policy(table_name, actor_class, privilege_mode, rationale, migration_version) values
  ('integration_ingestion_receipts', 'system', 'append_only', 'adapter extraction receipts are immutable evidence — idempotent re-import and reconciliation depend on receipt integrity', '0260'),
  ('integration_ingestion_receipts', 'management', 'append_only', 'management-lane adapter executions record through the same immutable receipt plane', '0260'),
  ('integration_ingestion_receipts', 'contractor', 'read_only', 'receipt visibility is a read ceiling only — tenant isolation binds in the RLS policy; no contractor write path exists', '0260'),
  ('integration_ingestion_receipts', 'anonymous', 'read_only', 'receipt visibility is a read ceiling only — tenant isolation binds in the RLS policy; no anonymous write path exists', '0260');

alter table integration_ingestion_receipts enable row level security;
alter table integration_ingestion_receipts force row level security;

create policy integration_ingestion_receipts_tenant_isolation on integration_ingestion_receipts
  using (
    public.app_actor_type() = 'system'
    or organization_id = public.app_current_organization_id()
  )
  with check (
    public.app_actor_type() = 'system'
    or organization_id = public.app_current_organization_id()
  );
