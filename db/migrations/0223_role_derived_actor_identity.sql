-- Role-derived actor identity and role-aware runtime privilege governance.
--
-- Enforcement transition semantics: actor class is derived only from the authenticated
-- PostgreSQL role through runtime_actor_role_policy. The mutable app.actor_type GUC is no
-- longer read by database authority checks. Existing 0221 runtime-execute mappings are
-- transitional monolithic-runtime inputs; each true legacy mapping is copied to all four
-- successor runtime actor classes so application functionality is preserved during the
-- credential cutover, while new mappings must be explicit per actor class. Table privilege
-- rows are likewise expanded to every successor class with their prior mode; 0224 is the
-- intended lane for narrower contractor write isolation.

create table runtime_actor_role_policy (
  role_name text primary key check (length(btrim(role_name)) > 0),
  actor_class text not null check (actor_class in ('system','management','contractor','anonymous')),
  lane text not null check (lane in ('request_runtime','controlled_system','migration')),
  enabled boolean not null default true,
  rationale text not null,
  migration_version text not null,
  created_at timestamptz not null default now()
);

-- Runtime role names are supplied by the deployment bootstrap when they differ from the
-- canonical synthetic names. The roles themselves must already exist: PostgreSQL role
-- provisioning is infrastructure-owned and deliberately outside the migration transaction.
do $$
declare
  v_management text := coalesce(nullif(current_setting('runtime_bootstrap.management_role', true), ''), 'lpos_runtime_management');
  v_contractor text := coalesce(nullif(current_setting('runtime_bootstrap.contractor_role', true), ''), 'lpos_runtime_contractor');
  v_anonymous text := coalesce(nullif(current_setting('runtime_bootstrap.anonymous_role', true), ''), 'lpos_runtime_anonymous');
  v_system text := coalesce(nullif(current_setting('runtime_bootstrap.system_role', true), ''), 'lpos_runtime_system');
begin
  if v_management in (v_contractor, v_anonymous, v_system)
    or v_contractor in (v_anonymous, v_system)
    or v_anonymous = v_system then
    raise exception 'runtime actor database roles must be distinct';
  end if;
  if current_user in (v_management, v_contractor, v_anonymous, v_system) then
    raise exception 'migration owner % must be distinct from runtime actor roles', current_user;
  end if;
  if to_regrole(v_management) is null then
    raise exception 'runtime management role % does not exist; provision roles before migration 0223', v_management;
  end if;
  if to_regrole(v_contractor) is null then
    raise exception 'runtime contractor role % does not exist; provision roles before migration 0223', v_contractor;
  end if;
  if to_regrole(v_anonymous) is null then
    raise exception 'runtime anonymous role % does not exist; provision roles before migration 0223', v_anonymous;
  end if;
  if to_regrole(v_system) is null then
    raise exception 'runtime system role % does not exist; provision roles before migration 0223', v_system;
  end if;
  if exists (
    select 1
      from pg_auth_members membership
      join pg_roles member_role on member_role.oid=membership.member
      join pg_roles parent_role on parent_role.oid=membership.roleid
     where member_role.rolname in (v_management,v_contractor,v_anonymous,v_system,current_user)
       and parent_role.rolname in (v_management,v_contractor,v_anonymous,v_system,current_user)
       and member_role.rolname <> parent_role.rolname
  ) then
    raise exception 'runtime actor roles and migration owner must not be members of one another because SET ROLE would transfer actor authority';
  end if;
  if exists (
    select 1
      from pg_roles runtime_role
     where runtime_role.rolname in (v_management,v_contractor,v_anonymous,v_system)
       and (runtime_role.rolsuper or runtime_role.rolbypassrls or runtime_role.rolcreatedb or runtime_role.rolcreaterole or runtime_role.rolreplication)
  ) then
    raise exception 'runtime actor roles must not be superuser, bypassrls, createdb, createrole, or replication roles';
  end if;

  insert into runtime_actor_role_policy(role_name,actor_class,lane,rationale,migration_version) values
    (v_management,'management','request_runtime','authenticated management runtime credential','0223'),
    (v_contractor,'contractor','request_runtime','authenticated contractor runtime credential','0223'),
    (v_anonymous,'anonymous','request_runtime','authenticated low-privilege pre-tenant runtime credential','0223'),
    (v_system,'system','controlled_system','authenticated controlled system-lane credential','0223'),
    (current_user,'system','migration','migration owner requires system authority inside controlled migrations','0223');
end;
$$;

-- Expand the 0221 table registry in place into per-actor-class rows. The pre-existing row
-- becomes the management row; successor rows copy the prior mode exactly for transition.
alter table runtime_table_privilege_policy
  add column actor_class text not null default 'management';
alter table runtime_table_privilege_policy
  drop constraint runtime_table_privilege_policy_pkey;
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,'contractor',privilege_mode,rationale||' (transitional successor-role copy)',migration_version
  from runtime_table_privilege_policy
 where actor_class='management';
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,'system',privilege_mode,rationale||' (transitional successor-role copy)',migration_version
  from runtime_table_privilege_policy
 where actor_class='management';
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,'anonymous',privilege_mode,rationale||' (transitional successor-role copy)',migration_version
  from runtime_table_privilege_policy
 where actor_class='management';
alter table runtime_table_privilege_policy
  alter column actor_class drop default;
alter table runtime_table_privilege_policy
  add constraint runtime_table_privilege_policy_actor_class_check check (actor_class in ('system','management','contractor','anonymous'));
alter table runtime_table_privilege_policy
  add primary key(table_name,actor_class);

insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version) values
  ('runtime_actor_role_policy','management','read_only','actor role mapping is migration-maintained metadata','0223'),
  ('runtime_actor_role_policy','contractor','read_only','actor role mapping is migration-maintained metadata','0223'),
  ('runtime_actor_role_policy','system','read_only','actor role mapping is migration-maintained metadata','0223'),
  ('runtime_actor_role_policy','anonymous','read_only','actor role mapping is migration-maintained metadata','0223');

-- Evolve the function registry in place. The legacy boolean remains as migration input
-- metadata for this transition, but alignment uses only the explicit per-class columns.
alter table runtime_security_definer_function_policy
  add column allow_management_execute boolean,
  add column allow_contractor_execute boolean,
  add column allow_system_execute boolean,
  add column allow_anonymous_execute boolean;
update runtime_security_definer_function_policy
   set allow_management_execute=allow_runtime_execute,
       allow_contractor_execute=allow_runtime_execute,
       allow_system_execute=allow_runtime_execute,
       allow_anonymous_execute=allow_runtime_execute;
alter table runtime_security_definer_function_policy
  alter column allow_management_execute set not null,
  alter column allow_contractor_execute set not null,
  alter column allow_system_execute set not null,
  alter column allow_anonymous_execute set not null;

create or replace function app_actor_type()
returns text
language sql
stable
security invoker
set search_path = pg_catalog, public
as $$
  select coalesce((
    select case
             when current_user is distinct from session_user and mapping.lane <> 'migration' then 'anonymous'
             else mapping.actor_class
           end
      from public.runtime_actor_role_policy mapping
     where mapping.role_name = current_user
       and mapping.enabled
  ), 'anonymous')
$$;

-- Runtime roles are separate login roles and are never granted membership in one another,
-- so SET ROLE cannot move a request credential into another actor class. SECURITY DEFINER
-- functions intentionally resolve through their migration-owner role and remain governed
-- by the explicit execution registry below.

CREATE OR REPLACE FUNCTION public.apply_audit_chain_hash()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  latest_hash text;
  canonical text;
begin
  perform pg_advisory_xact_lock(hashtextextended(coalesce(NEW.organization_id::text, 'global'), 0));
  NEW.chain_sequence := nextval('audit_events_chain_order_seq');

  select chain_hash into latest_hash
    from audit_events
    where organization_id is not distinct from NEW.organization_id
      and chain_hash is not null
    order by chain_sequence desc nulls last, created_at desc, id desc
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
$function$;

CREATE OR REPLACE FUNCTION public.validate_ancillary_election_consent()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  evidence_row record;
  service_row record;
  version_row record;
  election_start date;
begin
  if TG_OP = 'UPDATE' then
    if NEW.contractor_id is distinct from OLD.contractor_id
      or NEW.service_catalog_id is distinct from OLD.service_catalog_id
      or NEW.price_version_id is distinct from OLD.price_version_id
      or NEW.consent_evidence_reference_id is distinct from OLD.consent_evidence_reference_id
      or NEW.terms_disclosure_hash is distinct from OLD.terms_disclosure_hash
      or NEW.election_request_key is distinct from OLD.election_request_key
      or NEW.terms_disclosure_payload is distinct from OLD.terms_disclosure_payload
      or NEW.terms_disclosure_canonical is distinct from OLD.terms_disclosure_canonical
      or NEW.affirmative_election is distinct from OLD.affirmative_election
      or NEW.effective_start is distinct from OLD.effective_start then
      raise exception 'ancillary election identity, pricing and consent evidence are immutable';
    end if;
  end if;

  if NEW.status in ('elected_pending_activation','active') then
    if NEW.affirmative_election is not true then
      raise exception 'active ancillary elections require affirmative election';
    end if;
    if NEW.consent_evidence_reference_id is null or NEW.terms_disclosure_hash is null then
      raise exception 'active ancillary elections require typed consent evidence for exact disclosed terms';
    end if;
    if nullif(btrim(coalesce(NEW.election_request_key, '')), '') is null then
      raise exception 'active ancillary elections require a durable election request key';
    end if;
    if NEW.terms_disclosure_payload is null or jsonb_typeof(NEW.terms_disclosure_payload) <> 'object' then
      raise exception 'active ancillary elections require an immutable exact terms disclosure payload';
    end if;
    if NEW.terms_disclosure_canonical is null or length(NEW.terms_disclosure_canonical) = 0 then
      raise exception 'active ancillary elections require immutable exact terms disclosure content';
    end if;
    if NEW.terms_disclosure_payload is distinct from NEW.terms_disclosure_canonical::jsonb then
      raise exception 'ancillary election disclosure payload is not equivalent to exact disclosure content';
    end if;
    if encode(digest(NEW.terms_disclosure_canonical, 'sha256'), 'hex') is distinct from NEW.terms_disclosure_hash then
      raise exception 'ancillary election terms hash does not match exact disclosure content';
    end if;

    perform pg_advisory_xact_lock(hashtextextended(NEW.organization_id::text||':'||NEW.consent_evidence_reference_id::text, 0));
    select * into evidence_row
      from public.evidence_references
     where organization_id=NEW.organization_id
       and id=NEW.consent_evidence_reference_id;
    if not found then
      raise exception 'ancillary election consent evidence must belong to the same organization';
    end if;
    if evidence_row.evidence_type not in ('contractor_consent','disclosure_acknowledgment') then
      raise exception 'ancillary election requires contractor consent or disclosure acknowledgment evidence';
    end if;
    if evidence_row.contractor_id is distinct from NEW.contractor_id then
      raise exception 'ancillary election consent evidence contractor lineage mismatch';
    end if;
    if evidence_row.document_object_id is null and evidence_row.evidence_hash <> NEW.terms_disclosure_hash then
      raise exception 'ancillary election consent evidence does not match exact disclosed terms hash';
    end if;
    if evidence_row.subject_content_hash is distinct from NEW.terms_disclosure_hash then
      raise exception 'ancillary election consent evidence is not bound to exact disclosed terms';
    end if;
    if evidence_row.idempotency_key is null or evidence_row.idempotency_key is distinct from NEW.election_request_key then
      raise exception 'ancillary election request key must match consent evidence lineage';
    end if;
    if evidence_row.effective_start is distinct from NEW.effective_start then
      raise exception 'ancillary election effective start does not match consent evidence';
    end if;
    if (evidence_row.document_object_id is not null or nullif(btrim(coalesce(evidence_row.external_reference, '')), '') is not null)
      and coalesce((
        select verification.event_type
          from public.approval_events verification
         where verification.organization_id=NEW.organization_id
           and verification.subject_type='evidence_reference'
           and verification.subject_id=NEW.consent_evidence_reference_id
           and verification.approval_scope='evidence'
         order by verification.created_at desc
         limit 1
      ), '') <> 'verified' then
      raise exception 'custodial consent evidence requires current independent verification before election reliance';
    end if;
    if exists (
      select 1
        from public.contractor_service_elections existing
       where existing.organization_id=NEW.organization_id
         and existing.consent_evidence_reference_id=NEW.consent_evidence_reference_id
         and existing.election_request_key is distinct from NEW.election_request_key
         and (TG_OP='INSERT' or existing.id is distinct from NEW.id)
    ) then
      raise exception 'ancillary consent evidence cannot be reused across distinct election requests';
    end if;

    select * into service_row
      from public.ancillary_service_catalog
     where organization_id=NEW.organization_id
       and id=NEW.service_catalog_id;
    if not found then
      raise exception 'ancillary election service must belong to the same organization';
    end if;
    if TG_OP = 'INSERT' and NEW.status='active' and public.app_actor_type()='contractor' then
      raise exception 'contractor-directed ancillary elections cannot initially use active status';
    end if;
    if TG_OP <> 'UPDATE' then
      if service_row.active is not true or (service_row.required_legal_approval and service_row.legal_approval_status <> 'approved') then
        raise exception 'ancillary election requires an active legally approved service';
      end if;
    elsif OLD.status is distinct from NEW.status then
      if service_row.active is not true or (service_row.required_legal_approval and service_row.legal_approval_status <> 'approved') then
        raise exception 'ancillary election requires an active legally approved service';
      end if;
    end if;

    select * into version_row
      from public.contractor_ancillary_price_options
     where organization_id=NEW.organization_id
       and price_version_id=NEW.price_version_id;
    if not found then
      raise exception 'ancillary election requires an approved contractor-visible price version';
    end if;
    if version_row.service_catalog_id is distinct from NEW.service_catalog_id then
      raise exception 'ancillary election price version does not belong to the selected service';
    end if;
    if NEW.terms_disclosure_payload->'service'->>'id' is distinct from NEW.service_catalog_id::text then
      raise exception 'ancillary election disclosure payload service lineage mismatch';
    end if;
    if NEW.terms_disclosure_payload->'priceVersion'->>'id' is distinct from NEW.price_version_id::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'version' is distinct from version_row.version::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'contractorPriceCents' is distinct from version_row.contractor_price_cents::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'billingFrequency' is distinct from version_row.billing_frequency
      or NEW.terms_disclosure_payload->'priceVersion'->>'cancellationProrationMethod' is distinct from version_row.cancellation_proration_method
      or NEW.terms_disclosure_payload->'priceVersion'->>'termsSummary' is distinct from version_row.terms_summary
      or NEW.terms_disclosure_payload->'priceVersion'->>'effectiveFrom' is distinct from version_row.effective_from::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'effectiveTo' is distinct from version_row.effective_to::text
      or NEW.terms_disclosure_payload->'priceVersion'->>'versionHash' is distinct from version_row.version_hash then
      raise exception 'ancillary election disclosure payload does not match the approved price version';
    end if;
    election_start := coalesce(NEW.effective_start, current_date);
    if election_start < version_row.effective_from or (version_row.effective_to is not null and election_start >= version_row.effective_to) then
      raise exception 'ancillary election effective date is outside the approved price version term';
    end if;
  end if;
  return NEW;
end;
$function$;

CREATE OR REPLACE FUNCTION public.validate_ancillary_election_transition()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
begin
  if NEW.status is distinct from OLD.status then
    if OLD.status = 'legacy_evidence_required' then
      raise exception 'legacy ancillary elections are terminal and require new consent lineage';
    end if;
    if NEW.status = 'legacy_evidence_required' then
      return NEW;
    end if;
    if NEW.status = 'active' and OLD.status <> 'active' and coalesce(public.app_actor_type(), '') not in ('management','system') then
      raise exception 'ancillary election activation requires controlled management or system authority';
    end if;
    if OLD.status in ('cancelled','rejected') then
      raise exception 'terminal ancillary elections cannot transition to another status';
    end if;
    if OLD.status = 'elected_pending_activation' and NEW.status not in ('active','cancelled','rejected','suspended') then
      raise exception 'invalid pending ancillary election transition';
    end if;
    if OLD.status = 'active' and NEW.status not in ('suspended','cancelled') then
      raise exception 'invalid active ancillary election transition';
    end if;
    if OLD.status = 'suspended' and NEW.status not in ('active','cancelled') then
      raise exception 'invalid suspended ancillary election transition';
    end if;
  end if;
  return NEW;
end;
$function$;

CREATE OR REPLACE FUNCTION public.validate_controlled_actor_identity()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog'
AS $function$
declare
  actor_id uuid;
begin
  if TG_TABLE_NAME = 'approval_events' then
    actor_id := NEW.actor_user_id;
  elsif TG_TABLE_NAME = 'evidence_references' then
    actor_id := NEW.submitted_by;
  else
    return NEW;
  end if;

  if public.app_actor_type() in ('management','contractor')
    and (public.app_current_user_id() is null or public.app_current_user_id() is distinct from actor_id)
  then
    raise exception 'controlled evidence actor must match the authenticated user context';
  end if;
  return NEW;
end;
$function$;

CREATE OR REPLACE FUNCTION public.validate_evidence_reference()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  document_row record;
begin
  if nullif(btrim(NEW.purpose), '') is null then
    raise exception 'typed evidence requires an explicit purpose';
  end if;
  if length(NEW.purpose) > 500 then
    raise exception 'typed evidence purpose must not exceed 500 characters';
  end if;
  if public.app_actor_type() = 'contractor' then
    if NEW.submitted_by is distinct from public.app_current_user_id() or NEW.contractor_id is distinct from public.app_current_contractor_id() then
      raise exception 'contractor evidence must be submitted by the authenticated user for the same contractor';
    end if;
    if not exists (
      select 1 from public.contractor_users cu
       where cu.organization_id=NEW.organization_id
         and cu.user_id=NEW.submitted_by
         and cu.contractor_id=NEW.contractor_id
         and cu.portal_status='active'
    ) then
      raise exception 'contractor evidence submitter must be a bound active contractor user';
    end if;
  elsif not exists (
    select 1 from public.organization_memberships om
     where om.organization_id=NEW.organization_id
       and om.user_id=NEW.submitted_by
       and om.membership_status='active'
  ) and not exists (
    select 1 from public.contractor_users cu
     where cu.organization_id=NEW.organization_id
       and cu.user_id=NEW.submitted_by
       and cu.contractor_id=NEW.contractor_id
       and cu.portal_status='active'
  ) then
    raise exception 'typed evidence submitter must be an active organization member or bound active contractor user';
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
    if document_row.malware_scan_status not in ('clean','not_required') then
      raise exception 'unscanned, suspicious, infected, or failed-scan documents cannot satisfy typed evidence';
    end if;
    if NEW.contractor_id is not null and document_row.contractor_id is not null and document_row.contractor_id <> NEW.contractor_id then
      raise exception 'typed evidence document contractor lineage mismatch';
    end if;
    if NEW.contract_instance_id is not null and document_row.contract_instance_id is not null and document_row.contract_instance_id <> NEW.contract_instance_id then
      raise exception 'typed evidence document contract lineage mismatch';
    end if;
  elsif NEW.evidence_type in ('contractor_consent','disclosure_acknowledgment','custody_acceptance','maintenance_authorization') then
    if nullif(btrim(coalesce(NEW.external_reference, '')), '') is null and public.app_actor_type() <> 'contractor' then
      raise exception 'documentless contractor affirmative-act evidence requires authenticated contractor context';
    end if;
  elsif nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
    raise exception 'documentless artifact or external-event evidence requires an external source reference';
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
  if NEW.evidence_type='external_reconciliation' then
    if not exists (
      select 1
        from public.user_roles ur
        join public.role_permissions rp on rp.role_code=ur.role_code
       where ur.organization_id=NEW.organization_id
         and ur.user_id=NEW.submitted_by
         and ur.revoked_at is null
         and ur.scope_type='organization'
         and ur.scope_id=NEW.organization_id
         and rp.permission_code='ancillary.consent.reconcile'
    ) then
      raise exception 'external reconciliation evidence requires ancillary consent reconciliation permission';
    end if;
    if NEW.document_object_id is null or nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
      raise exception 'external reconciliation evidence requires an immutable artifact and external source reference';
    end if;
    if NEW.contractor_id is null then
      raise exception 'external reconciliation evidence requires contractor lineage';
    end if;
    if NEW.related_evidence_reference_id is null then
      raise exception 'external reconciliation evidence must reference the exact evidence subject';
    end if;
  end if;
  if NEW.related_evidence_reference_id=NEW.id then
    raise exception 'evidence cannot reconcile itself';
  end if;
  return NEW;
end;
$function$;

-- Replace the small set of active policies/functions that bypassed app_actor_type() and
-- read the mutable GUC directly. Organization and contractor GUCs remain scoping inputs.
drop policy contract_generated_documents_contractor_read on public.contract_generated_documents;
create policy contract_generated_documents_contractor_read on public.contract_generated_documents
  for select using (
    public.app_actor_type()='contractor'
    and organization_id = public.app_current_organization_id()
    and exists(
      select 1 from public.contract_instances ci
       where ci.id=contract_generated_documents.contract_instance_id
         and ci.organization_id=contract_generated_documents.organization_id
         and ci.contractor_id = public.app_current_contractor_id()
    )
  );

drop policy contract_template_version_snapshots_contractor_read on public.contract_template_version_snapshots;
create policy contract_template_version_snapshots_contractor_read on public.contract_template_version_snapshots
  for select using (
    public.app_actor_type()='contractor'
    and organization_id = public.app_current_organization_id()
    and exists(
      select 1 from public.contract_instances ci
       where ci.id=contract_template_version_snapshots.contract_instance_id
         and ci.organization_id=contract_template_version_snapshots.organization_id
         and ci.contractor_id = public.app_current_contractor_id()
    )
  );

drop policy contract_transaction_inputs_contractor_read on public.contract_transaction_inputs;
create policy contract_transaction_inputs_contractor_read on public.contract_transaction_inputs
  for select using (
    public.app_actor_type()='contractor'
    and organization_id = public.app_current_organization_id()
    and exists(
      select 1 from public.contract_instances ci
       where ci.id=contract_transaction_inputs.contract_instance_id
         and ci.organization_id=contract_transaction_inputs.organization_id
         and ci.contractor_id = public.app_current_contractor_id()
    )
  );

drop policy financial_migration_evidence_system_insert on public.financial_migration_evidence;
create policy financial_migration_evidence_system_insert on public.financial_migration_evidence
  for insert with check (public.app_actor_type()='system');

drop policy financial_migration_evidence_system_read on public.financial_migration_evidence;
create policy financial_migration_evidence_system_read on public.financial_migration_evidence
  for select using (public.app_actor_type()='system');

create or replace function align_runtime_privileges(p_runtime_role text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  role_actor_class text;
  table_policy record;
  function_policy record;
  missing_tables text;
  missing_functions text;
begin
  if p_runtime_role is null or btrim(p_runtime_role)='' then
    raise exception 'runtime role is required';
  end if;
  if to_regrole(p_runtime_role) is null then
    raise exception 'runtime role % does not exist', p_runtime_role;
  end if;

  select mapping.actor_class into role_actor_class
    from public.runtime_actor_role_policy mapping
   where mapping.role_name=p_runtime_role
     and mapping.enabled
     and mapping.lane in ('request_runtime','controlled_system');
  if role_actor_class is null then
    raise exception 'runtime role % is not registered in runtime_actor_role_policy', p_runtime_role;
  end if;

  select string_agg(table_name, ', ' order by table_name) into missing_tables
    from (
      select distinct c.relname table_name
        from pg_trigger t
        join pg_class c on c.oid=t.tgrelid
        join pg_namespace n on n.oid=c.relnamespace
        join pg_proc p on p.oid=t.tgfoid
        left join runtime_table_privilege_policy policy
          on policy.table_name=c.relname
         and policy.actor_class=role_actor_class
       where not t.tgisinternal
         and n.nspname='public'
         and p.proname='prevent_update_delete'
         and policy.table_name is null
    ) unregistered;
  if missing_tables is not null then
    raise exception 'append-only tables missing % runtime privilege policy: %', role_actor_class, missing_tables;
  end if;

  select string_agg(distinct table_name, ', ' order by table_name) into missing_tables
    from runtime_table_privilege_policy
   where actor_class=role_actor_class
     and to_regclass('public.'||table_name) is null;
  if missing_tables is not null then
    raise exception 'runtime privilege policy references missing tables: %', missing_tables;
  end if;

  with database_functions as (
    select format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes)) function_identity
      from pg_proc p
      join pg_namespace n on n.oid=p.pronamespace
     where n.nspname='public'
       and p.prosecdef
  )
  select string_agg(database_functions.function_identity, ', ' order by database_functions.function_identity) into missing_functions
    from database_functions
    left join runtime_security_definer_function_policy policy on policy.function_identity=database_functions.function_identity
   where policy.function_identity is null;
  if missing_functions is not null then
    raise exception 'SECURITY DEFINER functions missing runtime execution policy: %', missing_functions;
  end if;

  select string_agg(function_identity, ', ' order by function_identity) into missing_functions
    from runtime_security_definer_function_policy
   where to_regprocedure(function_identity) is null;
  if missing_functions is not null then
    raise exception 'runtime execution policy references missing functions: %', missing_functions;
  end if;

  execute format('grant usage on schema public to %I', p_runtime_role);
  execute format('grant select, insert, update, delete on all tables in schema public to %I', p_runtime_role);
  execute format('grant usage on all sequences in schema public to %I', p_runtime_role);

  for table_policy in
    select * from runtime_table_privilege_policy
     where actor_class=role_actor_class
  loop
    if table_policy.privilege_mode='append_only' then
      execute format('grant select, insert on table public.%I to %I', table_policy.table_name, p_runtime_role);
      execute format('revoke update, delete on table public.%I from %I', table_policy.table_name, p_runtime_role);
    else
      execute format('grant select on table public.%I to %I', table_policy.table_name, p_runtime_role);
      execute format('revoke insert, update, delete on table public.%I from %I', table_policy.table_name, p_runtime_role);
    end if;
  end loop;

  if to_regclass('public.schema_migrations') is not null then
    execute format('revoke all on table public.schema_migrations from %I', p_runtime_role);
    execute format('grant select on table public.schema_migrations to %I', p_runtime_role);
  end if;

  for function_policy in
    select (case
             when role_actor_class='management' then policy.allow_management_execute
             when role_actor_class='contractor' then policy.allow_contractor_execute
             when role_actor_class='system' then policy.allow_system_execute
             when role_actor_class='anonymous' then policy.allow_anonymous_execute
             else false
           end) as allow_execute,
           format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes)) function_identity
      from pg_proc p
      join pg_namespace n on n.oid=p.pronamespace
      join runtime_security_definer_function_policy policy
        on policy.function_identity=format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes))
     where n.nspname='public'
       and p.prosecdef
  loop
    execute format('revoke execute on function %s from public', function_policy.function_identity);
    execute format('revoke execute on function %s from %I', function_policy.function_identity, p_runtime_role);
    if function_policy.allow_execute then
      execute format('grant execute on function %s to %I', function_policy.function_identity, p_runtime_role);
    end if;
  end loop;
end;
$$;

revoke execute on function public.align_runtime_privileges(text) from public;

-- Migration and alignment are intentionally atomic for this migration: roles were
-- provisioned before entry, and every registered serving/controlled role is aligned in
-- the same transaction that installs the role-aware registries.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;
