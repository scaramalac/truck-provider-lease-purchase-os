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
--   - Writes are exclusively projection-synced: exactly one sync_* trigger function per
--     table (sync_contractor_ancillary_charge_disclosure, sync_contractor_maintenance_service_disclosure,
--     sync_contractor_rental_equipment_disclosure, sync_contractor_ancillary_price_option),
--     each attached to exactly one source-table trigger, with zero direct callers anywhere
--     in the estate. The write path is definer-owner mediated: governed definers mutate the
--     source tables, the trigger chain syncs the projection as the definer owner — lane
--     grants never mediate projection writes in production.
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
