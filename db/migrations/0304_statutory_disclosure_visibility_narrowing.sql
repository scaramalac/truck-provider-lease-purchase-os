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
--   system      read_only  — service-mediation read plane the RLS policies carve by design;
--                            invoker enforcement reads survive; writes never lane-direct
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
-- validate_ancillary_election_consent was initially converted under the same reasoning and
-- then REVERTED before landing on a measured inversion: app_actor_type() derives actor
-- class from current_user, and definer conversion erases exactly the actor identity the
-- validator discriminates on ('contractor-directed ancillary elections cannot initially use
-- active status' never fires inside a definer — the conversion inverted the enforcement it
-- was meant to preserve). The correct continuity repair is posture, not conversion: the
-- system lane holds read_only, matching the RLS read policies that explicitly carve
-- system-actor visibility, so invoker validation reads survive in every legitimate writing
-- lane (contractor/management/system) while actor discrimination executes as designed.
-- Actor-discriminating invoker enforcement is not definer-convertible — the genus is now
-- binding for every future conversion candidate. contractor_ancillary_projection_reconciliation
-- was censused and excluded: zero application callers estate-wide (diagnostic-only).
-- Each sync conversion below is byte-verified against the live migration-chain body
-- (extracted through pg_get_functiondef on the fully-applied chain) modulo the
-- security-definer line and header keyword case; the sync bodies use only NEW/OLD row
-- content with no actor discrimination, so conversion erases nothing.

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
   set privilege_mode='read_only',
       rationale='wave-2B tranche-2b: the system lane is internal service mediation and the projection RLS read policies explicitly carve system-actor visibility by design; enforcement-chain validation (validate_ancillary_election_consent) is actor-discriminating invoker machinery that reads the projections in lane context, so the system read plane is load-bearing — writes remain trigger-synced through definer-owner mediation, never lane-direct',
       migration_version='0304'
 where table_name in ('contractor_ancillary_charge_disclosures','contractor_maintenance_service_disclosures','contractor_rental_equipment_disclosures','contractor_ancillary_price_options')
   and actor_class='system';

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale='wave-2B tranche-2b: no legitimate lane-direct access exists for the anonymous lane; projection writes are trigger-synced through definer-owner mediation and reads are the contractor/management statutory and oversight planes plus the system service-mediation plane — the attestation-laundering plane is closed',
       migration_version='0304'
 where table_name in ('contractor_ancillary_charge_disclosures','contractor_maintenance_service_disclosures','contractor_rental_equipment_disclosures','contractor_ancillary_price_options')
   and actor_class='anonymous';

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
        from (values ('lpos_runtime_anonymous')) lanes(role_name)
       where has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'SELECT')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'INSERT')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'UPDATE')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'DELETE')
    ) then
      raise exception 'statutory disclosure narrowing incomplete for %: the anonymous lane retains direct privilege', table_row.table_name;
    end if;
    if exists(
      select 1
        from (values ('lpos_runtime_system')) lanes(role_name)
       where has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'INSERT')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'UPDATE')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'DELETE')
    ) then
      raise exception 'statutory disclosure narrowing incomplete for %: the system lane retains mutation privilege', table_row.table_name;
    end if;
    if not has_table_privilege('lpos_runtime_system', format('public.%I', table_row.table_name), 'SELECT') then
      raise exception 'statutory disclosure narrowing over-revoked for %: the system service-mediation read plane must survive', table_row.table_name;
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
