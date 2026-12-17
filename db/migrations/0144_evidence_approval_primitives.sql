-- Shared typed evidence and approval-event primitives for consumer-financial controls.
-- Rows are append-only evidence; corrections and superseding decisions create new rows.

create table if not exists evidence_references (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  evidence_type text not null check (evidence_type in (
    'delivery_document','rate_confirmation','contractor_consent','disclosure_acknowledgment',
    'legal_approval','pricing_approval','licensing','tax_filing_confirmation','tax_allocation_approval',
    'payment_receipt','bank_reconciliation','vendor_invoice','insurer_cancellation','inspection_report',
    'custody_acceptance','maintenance_authorization','damage_assessment','governmental_confirmation','other'
  )),
  document_object_id uuid,
  evidence_hash text not null check (evidence_hash ~ '^[0-9a-f]{64}$'),
  evidence_payload_hash text not null check (evidence_payload_hash ~ '^[0-9a-f]{64}$'),
  purpose text not null,
  jurisdiction text,
  period_start date,
  period_end date,
  effective_start date,
  effective_end date,
  contractor_id uuid,
  contract_instance_id uuid,
  equipment_unit_id uuid,
  source_system text not null default 'internal',
  external_reference text,
  revision_identifier text not null default 'original',
  idempotency_key text,
  submitted_by uuid not null references users(id),
  created_at timestamptz not null default now(),
  foreign key (document_object_id, organization_id) references document_objects(id, organization_id),
  foreign key (contractor_id, organization_id) references contractors(id, organization_id),
  foreign key (contract_instance_id, organization_id) references contract_instances(id, organization_id),
  foreign key (equipment_unit_id, organization_id) references equipment_units(id, organization_id),
  unique (id, organization_id),
  unique (organization_id, evidence_type, source_system, external_reference, revision_identifier),
  check (period_end is null or period_start is null or period_end >= period_start),
  check (effective_end is null or effective_start is null or effective_end >= effective_start),
  check (external_reference is null or (btrim(external_reference) <> '' and external_reference !~ '[[:cntrl:]]')),
  check (idempotency_key is null or idempotency_key ~ '^[A-Za-z0-9_-]{16,128}$')
);

create unique index if not exists evidence_references_idempotency_key_idx
  on evidence_references(organization_id,evidence_type,idempotency_key)
  where idempotency_key is not null;

create or replace function validate_evidence_reference()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  document_row record;
begin
  if nullif(btrim(NEW.purpose), '') is null then
    raise exception 'typed evidence requires an explicit purpose';
  end if;
  if length(NEW.purpose) > 500 then
    raise exception 'typed evidence purpose must not exceed 500 characters';
  end if;
  if not exists (
    select 1 from public.organization_memberships om
     where om.organization_id=NEW.organization_id
       and om.user_id=NEW.submitted_by
       and om.membership_status='active'
  ) then
    raise exception 'typed evidence submitter must be an active organization member';
  end if;

  if NEW.document_object_id is not null then
    select * into document_row
      from public.document_objects
     where organization_id=NEW.organization_id
       and id=NEW.document_object_id;
    if not found then
      raise exception 'typed evidence document must belong to the same organization';
    end if;
    if document_row.sha256 <> NEW.evidence_hash then
      raise exception 'typed evidence hash does not match the referenced document';
    end if;
    if document_row.malware_scan_status in ('suspicious','infected') then
      raise exception 'quarantined or suspicious documents cannot satisfy typed evidence';
    end if;
    if NEW.contractor_id is not null and document_row.contractor_id is not null and document_row.contractor_id <> NEW.contractor_id then
      raise exception 'typed evidence document contractor lineage mismatch';
    end if;
    if NEW.contract_instance_id is not null and document_row.contract_instance_id is not null and document_row.contract_instance_id <> NEW.contract_instance_id then
      raise exception 'typed evidence document contract lineage mismatch';
    end if;
  elsif nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
    raise exception 'documentless typed evidence requires an external source reference';
  end if;

  if NEW.evidence_type in ('contractor_consent','disclosure_acknowledgment','custody_acceptance','maintenance_authorization') and NEW.contractor_id is null then
    raise exception 'contractor evidence type requires contractor lineage';
  end if;
  if NEW.evidence_type in ('licensing','tax_filing_confirmation','tax_allocation_approval','governmental_confirmation') and nullif(btrim(coalesce(NEW.jurisdiction, '')), '') is null then
    raise exception 'regulated evidence type requires jurisdiction';
  end if;
  if NEW.evidence_type in ('tax_filing_confirmation','tax_allocation_approval') and (NEW.period_start is null or NEW.period_end is null) then
    raise exception 'tax evidence type requires a filing period';
  end if;
  if NEW.evidence_type in ('vendor_invoice','insurer_cancellation','payment_receipt','bank_reconciliation','governmental_confirmation') and nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
    raise exception 'external evidence type requires an external reference';
  end if;
  return NEW;
end;
$$;

drop trigger if exists validate_evidence_reference_trigger on evidence_references;
create trigger validate_evidence_reference_trigger
before insert on evidence_references
for each row execute function validate_evidence_reference();

drop trigger if exists evidence_references_append_only on evidence_references;
create trigger evidence_references_append_only
before update or delete on evidence_references
for each row execute function prevent_update_delete();

alter table evidence_references enable row level security;
alter table evidence_references force row level security;
drop policy if exists evidence_references_tenant_isolation on evidence_references;
create policy evidence_references_tenant_isolation on evidence_references
  using (app_actor_type() = 'system' or organization_id = app_current_organization_id())
  with check (app_actor_type() = 'system' or organization_id = app_current_organization_id());
drop policy if exists evidence_references_contractor_write_boundary on evidence_references;
create policy evidence_references_contractor_write_boundary on evidence_references
  for insert
  with check (
    app_actor_type() <> 'contractor'
    or (organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id())
  );
drop policy if exists evidence_references_contractor_read_boundary on evidence_references;
create policy evidence_references_contractor_read_boundary on evidence_references
  for select
  using (
    app_actor_type() <> 'contractor'
    or (organization_id = app_current_organization_id() and contractor_id = app_current_contractor_id())
  );

create table if not exists approval_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  subject_type text not null check (subject_type in (
    'evidence_reference','service_catalog','service_price_version','service_election','charge_event','financial_event',
    'tax_filing','insurance_coverage','maintenance_order','rental_assignment','freight_transaction','posting_batch','other'
  )),
  subject_id uuid not null,
  approval_scope text not null check (approval_scope in ('evidence','legal','pricing','financial','operational','tax_allocation','payment','custody','safety')),
  event_type text not null check (event_type in ('prepared','submitted','reviewed','approved','rejected','verified','posted','corrected','reversed','superseded')),
  actor_user_id uuid not null references users(id),
  evidence_reference_id uuid,
  prior_event_id uuid,
  idempotency_key text,
  source_reference text,
  event_payload_hash text not null check (event_payload_hash ~ '^[0-9a-f]{64}$'),
  decision_reason text,
  created_at timestamptz not null default now(),
  foreign key (evidence_reference_id, organization_id) references evidence_references(id, organization_id),
  foreign key (prior_event_id, organization_id) references approval_events(id, organization_id),
  unique (id, organization_id),
  check (idempotency_key is null or idempotency_key ~ '^[A-Za-z0-9_-]{16,128}$'),
  check (source_reference is null or (btrim(source_reference) <> '' and source_reference !~ '[[:cntrl:]]')),
  check (event_type not in ('reviewed','approved','rejected','corrected','reversed') or nullif(btrim(coalesce(decision_reason, '')), '') is not null)
);

create unique index if not exists approval_events_idempotency_key_idx
  on approval_events(organization_id,subject_type,subject_id,event_type,idempotency_key)
  where idempotency_key is not null;

create index if not exists approval_events_subject_idx
  on approval_events(organization_id,subject_type,subject_id,approval_scope,created_at);

create or replace function validate_approval_event()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if not exists (
    select 1 from public.organization_memberships om
     where om.organization_id=NEW.organization_id
       and om.user_id=NEW.actor_user_id
       and om.membership_status='active'
  ) then
    raise exception 'approval actor must be an active organization member';
  end if;

  if NEW.event_type in ('reviewed','approved','rejected','verified','posted','corrected','reversed','superseded') and not exists (
    select 1 from public.approval_events prior
     where prior.organization_id=NEW.organization_id
       and prior.subject_type=NEW.subject_type
       and prior.subject_id=NEW.subject_id
       and prior.approval_scope=NEW.approval_scope
       and prior.event_type in ('prepared','submitted')
  ) then
    raise exception 'approval lifecycle requires a prepared or submitted event first';
  end if;

  if NEW.event_type in ('approved','rejected') and not exists (
    select 1 from public.approval_events prior
     where prior.organization_id=NEW.organization_id
       and prior.subject_type=NEW.subject_type
       and prior.subject_id=NEW.subject_id
       and prior.approval_scope=NEW.approval_scope
       and prior.event_type='reviewed'
  ) then
    raise exception 'approval decision requires independent review first';
  end if;

  if NEW.event_type in ('verified','posted') and not exists (
    select 1 from public.approval_events prior
     where prior.organization_id=NEW.organization_id
       and prior.subject_type=NEW.subject_type
       and prior.subject_id=NEW.subject_id
       and prior.approval_scope=NEW.approval_scope
       and prior.event_type='approved'
  ) then
    raise exception 'posting or verification requires approval first';
  end if;

  if NEW.event_type in ('reviewed','approved','verified','posted') and exists (
    select 1 from public.approval_events prior
     where prior.organization_id=NEW.organization_id
       and prior.subject_type=NEW.subject_type
       and prior.subject_id=NEW.subject_id
       and prior.approval_scope=NEW.approval_scope
       and prior.event_type in ('prepared','submitted')
       and prior.actor_user_id=NEW.actor_user_id
  ) then
    raise exception 'approval lifecycle requires an actor distinct from the preparer';
  end if;

  if NEW.event_type = 'approved'
    and NEW.approval_scope in ('evidence','legal','pricing','financial','tax_allocation','payment','custody')
    and NEW.evidence_reference_id is null
  then
    raise exception 'high-impact approval requires typed evidence';
  end if;

  return NEW;
end;
$$;

drop trigger if exists validate_approval_event_trigger on approval_events;
create trigger validate_approval_event_trigger
before insert on approval_events
for each row execute function validate_approval_event();

drop trigger if exists approval_events_append_only on approval_events;
create trigger approval_events_append_only
before update or delete on approval_events
for each row execute function prevent_update_delete();

alter table approval_events enable row level security;
alter table approval_events force row level security;
drop policy if exists approval_events_tenant_isolation on approval_events;
create policy approval_events_tenant_isolation on approval_events
  using (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()))
  with check (app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id()));
