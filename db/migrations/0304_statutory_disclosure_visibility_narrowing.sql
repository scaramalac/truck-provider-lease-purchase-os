-- 0304_statutory_disclosure_visibility_narrowing.sql
--
-- wave-2B tranche-2b: statutory disclosure evidence family grant narrowing — the worst
-- exposure stratum of the delta-732 uniform-grant census is closed.
--
-- The contractor-facing statutory disclosure projections
--   contractor_ancillary_charge_disclosures
--   contractor_maintenance_service_disclosures
--   contractor_rental_equipment_disclosures
--   contractor_ancillary_price_options
-- carried legacy_mutable for all four runtime lanes: the anonymous lane could UPDATE or
-- DELETE disclosure evidence with self-asserted organization context — attestation
-- laundering at the compliance-posture plane, the exact exposure the lease-purchase
-- statutory disclosure regime exists to prevent. A contractor's disclosure record is
-- the evidence of what they were told; mutability of that evidence inverts the
-- protection.
--
-- Measurement driving this tranche (execution census on the migration chain):
--   - Writes are exclusively projection-synced through five sync_* trigger functions
--     (sync_contractor_ancillary_charge_disclosure, sync_contractor_maintenance_service_disclosure,
--     sync_contractor_rental_equipment_disclosure, sync_contractor_rental_item_disclosure,
--     sync_contractor_ancillary_price_option — the rental family carries two: assignment-level
--     and item-level), each attached to exactly one source-table trigger, with zero direct
--     callers anywhere in the estate. The write path is definer-owner mediated: governed
--     definers mutate the source tables, the trigger chain syncs the projection as the
--     definer owner — lane grants never mediate projection writes in production.
--   - Reads: the contractor portal reads the projections lane-direct by design — statutory
--     visibility for the protected party is the purpose of the family. Management surfaces
--     never read them directly today; the oversight read plane remains legitimate.
--   - RLS is enabled and forced on all four tables with contractor-scoped isolation
--     policies, so read_only preserves exactly the production read texture.
--
-- Shape copies the 0233/0303 precedent: governed registry flip, realignment, and
-- migration-internal catalog validation. No security definer conversions are required —
-- no invoker enforcement chain reads or writes these tables outside trigger mediation.
--
-- Posture per lane:
--   contractor  read_only  — statutory visibility, the protected party's documented right
--   management  read_only  — compliance oversight read plane; writes never lane-direct
--   system      no_access  — service mediation never touches projections lane-direct
--   anonymous   no_access  — nothing legitimate; the laundering plane is closed
--
-- Honest residual carried forward: none for the disclosure-mutation plane. Lane-direct
-- reads remain exactly as before; no production behavior changes.

-- Enforcement-chain continuity repair (measured regression genus, CI validate job 164696339786):
-- the four projection sync functions are security invoker triggers. Production texture is
-- unaffected by the grant narrowing because governed definers mutate the source tables and
-- the trigger chain already executes as the definer owner there. But arrangement and any
-- lane-direct source write fire the invoker trigger in the writing lane's context, and the
-- projection write then fails closed under the narrowed grants — breaking the derivation
-- chain the disclosure family exists to maintain. The projection is system-maintained
-- derived evidence: its write path must never depend on the invoking lane's privileges.
-- Conversion to security definer is texture-neutral in production (the chain already runs
-- as owner there) and structurally correct everywhere: the bodies use only NEW/OLD row
-- content and fixed-shape projection writes — nothing caller-parametric exists to widen.
-- validate_ancillary_election_consent is converted on the same enforcement-chain continuity
-- reasoning as tranche-2c's enforce_noncontractor_role_mfa: the election validator reads
-- contractor_ancillary_price_options while enforcing consent/evidence immutability, and
-- enforcement machinery must execute uniformly regardless of the invoking lane's read
-- privileges — it raises exceptions or passes, carries no caller-parametric output, and
-- widens nothing. contractor_ancillary_projection_reconciliation was censused and excluded:
-- zero application callers estate-wide (diagnostic-only), so no continuity exposure exists.
-- Each conversion below is byte-verified against the live migration-chain body (extracted
-- through pg_get_functiondef on the fully-applied chain) modulo the security-definer line
-- and header keyword case.

create or replace function public.sync_contractor_ancillary_charge_disclosure()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if TG_OP = 'DELETE' then
    delete from contractor_ancillary_charge_disclosures where organization_id=OLD.organization_id and charge_event_id=OLD.id;
    return OLD;
  end if;
  insert into contractor_ancillary_charge_disclosures(organization_id,charge_event_id,contractor_id,service_catalog_id,invoice_number,service_date,status,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,tax_collected_cents,discount_credit_cents,refund_cents,contractor_publication_state)
  values(NEW.organization_id,NEW.id,NEW.contractor_id,NEW.service_catalog_id,NEW.invoice_number,NEW.service_date,NEW.status,NEW.contractor_charge_cents,NEW.government_fee_cents,NEW.premium_reimbursement_cents,NEW.tax_collected_cents,NEW.discount_credit_cents,NEW.refund_cents,contractor_ancillary_charge_publication_state(NEW.status))
  on conflict(organization_id,charge_event_id) do update set
    contractor_id=excluded.contractor_id,
    service_catalog_id=excluded.service_catalog_id,
    invoice_number=excluded.invoice_number,
    service_date=excluded.service_date,
    status=excluded.status,
    contractor_charge_cents=excluded.contractor_charge_cents,
    government_fee_cents=excluded.government_fee_cents,
    premium_reimbursement_cents=excluded.premium_reimbursement_cents,
    tax_collected_cents=excluded.tax_collected_cents,
    discount_credit_cents=excluded.discount_credit_cents,
    refund_cents=excluded.refund_cents,
    contractor_publication_state=excluded.contractor_publication_state;
  return NEW;
end;
$function$;

create or replace function public.sync_contractor_maintenance_service_disclosure()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if TG_OP = 'DELETE' then
    delete from contractor_maintenance_service_disclosures where organization_id=OLD.organization_id and maintenance_order_id=OLD.id;
    return OLD;
  end if;
  insert into contractor_maintenance_service_disclosures(organization_id,maintenance_order_id,contractor_id,invoice_number,service_category,description,status,selling_price_cents,covered_by_agreement,created_at)
  values(NEW.organization_id,NEW.id,NEW.contractor_id,NEW.invoice_number,NEW.service_category,NEW.description,NEW.status,NEW.selling_price_cents,NEW.covered_by_agreement,NEW.created_at)
  on conflict(organization_id,maintenance_order_id) do update set
    contractor_id=excluded.contractor_id,
    invoice_number=excluded.invoice_number,
    service_category=excluded.service_category,
    description=excluded.description,
    status=excluded.status,
    selling_price_cents=excluded.selling_price_cents,
    covered_by_agreement=excluded.covered_by_agreement,
    created_at=excluded.created_at;
  return NEW;
end;
$function$;

create or replace function public.sync_contractor_rental_equipment_disclosure()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare item_record record;
begin
  if TG_OP = 'DELETE' then
    delete from contractor_rental_equipment_disclosures where organization_id=OLD.organization_id and rental_assignment_id=OLD.id;
    return OLD;
  end if;
  select inventory_tag,description into item_record from rental_equipment_items where organization_id=NEW.organization_id and id=NEW.rental_equipment_item_id;
  insert into contractor_rental_equipment_disclosures(organization_id,rental_assignment_id,contractor_id,inventory_tag,description,status,rental_start,rental_end,weekly_charge_cents,deposit_cents,deposit_refunded_cents,damage_charge_cents)
  values(NEW.organization_id,NEW.id,NEW.contractor_id,coalesce(item_record.inventory_tag,'unknown'),coalesce(item_record.description,'rental equipment'),NEW.status,NEW.rental_start,NEW.rental_end,NEW.weekly_charge_cents,NEW.deposit_cents,NEW.deposit_refunded_cents,NEW.damage_charge_cents)
  on conflict(organization_id,rental_assignment_id) do update set
    contractor_id=excluded.contractor_id,
    inventory_tag=excluded.inventory_tag,
    description=excluded.description,
    status=excluded.status,
    rental_start=excluded.rental_start,
    rental_end=excluded.rental_end,
    weekly_charge_cents=excluded.weekly_charge_cents,
    deposit_cents=excluded.deposit_cents,
    deposit_refunded_cents=excluded.deposit_refunded_cents,
    damage_charge_cents=excluded.damage_charge_cents;
  return NEW;
end;
$function$;

create or replace function public.sync_contractor_ancillary_price_option()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if TG_OP = 'DELETE' then
    delete from contractor_ancillary_price_options where organization_id=OLD.organization_id and price_version_id=OLD.id;
    return OLD;
  end if;
  if NEW.status = 'approved_for_modeling' then
    insert into contractor_ancillary_price_options(organization_id,service_catalog_id,price_version_id,version,contractor_price_cents,billing_frequency,effective_from,effective_to,cancellation_proration_method,terms_summary,version_hash)
    values(NEW.organization_id,NEW.service_catalog_id,NEW.id,NEW.version,NEW.contractor_price_cents,NEW.billing_frequency,NEW.effective_from,NEW.effective_to,NEW.cancellation_proration_method,NEW.terms_summary,NEW.version_hash)
    on conflict(organization_id,price_version_id) do update set
      service_catalog_id=excluded.service_catalog_id,
      version=excluded.version,
      contractor_price_cents=excluded.contractor_price_cents,
      billing_frequency=excluded.billing_frequency,
      effective_from=excluded.effective_from,
      effective_to=excluded.effective_to,
      cancellation_proration_method=excluded.cancellation_proration_method,
      terms_summary=excluded.terms_summary,
      version_hash=excluded.version_hash;
  else
    delete from contractor_ancillary_price_options where organization_id=NEW.organization_id and price_version_id=NEW.id;
  end if;
  return NEW;
end;
$function$;


create or replace function public.sync_contractor_rental_item_disclosure()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  update contractor_rental_equipment_disclosures disclosure
     set inventory_tag=NEW.inventory_tag,description=NEW.description
    from rental_equipment_assignments assignment
   where assignment.rental_equipment_item_id=NEW.id
     and assignment.organization_id=NEW.organization_id
     and disclosure.rental_assignment_id=assignment.id
     and disclosure.organization_id=assignment.organization_id;
  return NEW;
end;
$function$;

create or replace function public.validate_ancillary_election_consent()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'pg_catalog', 'public'
as $function$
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

-- The migration runner's governance invariant requires every SECURITY DEFINER function
-- to carry a runtime execution policy row. The four conversions are trigger-invoked
-- projection-sync machinery — no lane may execute them directly, so all lanes are denied.
insert into public.runtime_security_definer_function_policy(
  function_identity, allow_runtime_execute,
  allow_management_execute, allow_contractor_execute, allow_system_execute, allow_anonymous_execute,
  rationale, migration_version
) values
  ('public.sync_contractor_ancillary_charge_disclosure()', false, false, false, false, false, 'trigger-invoked disclosure projection sync machinery; executes only through ancillary_service_charge_events trigger mediation, never direct lane invocation', '0304'),
  ('public.sync_contractor_maintenance_service_disclosure()', false, false, false, false, false, 'trigger-invoked disclosure projection sync machinery; executes only through maintenance_service_orders trigger mediation, never direct lane invocation', '0304'),
  ('public.sync_contractor_rental_equipment_disclosure()', false, false, false, false, false, 'trigger-invoked disclosure projection sync machinery; executes only through rental_equipment_assignments trigger mediation, never direct lane invocation', '0304'),
  ('public.sync_contractor_rental_item_disclosure()', false, false, false, false, false, 'trigger-invoked disclosure projection sync machinery; executes only through rental_equipment_items trigger mediation, never direct lane invocation', '0304'),
  ('public.validate_ancillary_election_consent()', false, false, false, false, false, 'trigger-invoked election consent enforcement machinery; executes only through contractor ancillary election trigger mediation, never direct lane invocation', '0304'),
  ('public.sync_contractor_ancillary_price_option()', false, false, false, false, false, 'trigger-invoked disclosure projection sync machinery; executes only through ancillary_service_price_versions trigger mediation, never direct lane invocation', '0304')
on conflict(function_identity) do update set
  allow_runtime_execute=excluded.allow_runtime_execute,
  allow_management_execute=excluded.allow_management_execute,
  allow_contractor_execute=excluded.allow_contractor_execute,
  allow_system_execute=excluded.allow_system_execute,
  allow_anonymous_execute=excluded.allow_anonymous_execute,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

update public.runtime_table_privilege_policy
   set privilege_mode='read_only',
       rationale='wave-2B tranche-2b: statutory disclosure visibility is the protected-party documented right and the management oversight read plane; projection writes are trigger-synced through definer-owner mediation, never lane-direct',
       migration_version='0304'
 where table_name in ('contractor_ancillary_charge_disclosures','contractor_maintenance_service_disclosures','contractor_rental_equipment_disclosures','contractor_ancillary_price_options')
   and actor_class in ('contractor','management');

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale='wave-2B tranche-2b: no legitimate lane-direct access exists for system or anonymous lanes; projection writes are trigger-synced through definer-owner mediation and reads are the contractor/management statutory and oversight planes only',
       migration_version='0304'
 where table_name in ('contractor_ancillary_charge_disclosures','contractor_maintenance_service_disclosures','contractor_rental_equipment_disclosures','contractor_ancillary_price_options')
   and actor_class in ('system','anonymous');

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

-- Migration-internal catalog validation: the exact intended posture must hold for every
-- family table after realignment — read lanes retain SELECT and nothing more, denied
-- lanes retain nothing.
do $$
declare
  table_row record;
begin
  for table_row in
    select unnest(array['contractor_ancillary_charge_disclosures','contractor_maintenance_service_disclosures','contractor_rental_equipment_disclosures','contractor_ancillary_price_options']) as table_name
  loop
    if exists(
      select 1
        from (values ('lpos_runtime_anonymous'),('lpos_runtime_system')) lanes(role_name)
       where has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'SELECT')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'INSERT')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'UPDATE')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'DELETE')
    ) then
      raise exception 'statutory disclosure narrowing incomplete for %: a denied lane retains direct privilege', table_row.table_name;
    end if;
    if exists(
      select 1
        from (values ('lpos_runtime_contractor'),('lpos_runtime_management')) lanes(role_name)
       where has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'INSERT')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'UPDATE')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'DELETE')
    ) then
      raise exception 'statutory disclosure narrowing incomplete for %: a read-only lane retains mutation privilege', table_row.table_name;
    end if;
    if not has_table_privilege('lpos_runtime_contractor', format('public.%I', table_row.table_name), 'SELECT')
       or not has_table_privilege('lpos_runtime_management', format('public.%I', table_row.table_name), 'SELECT') then
      raise exception 'statutory disclosure narrowing over-revoked for %: the statutory read plane must survive', table_row.table_name;
    end if;
  end loop;
end;
$$;
