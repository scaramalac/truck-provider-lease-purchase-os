-- 0309_rental_assignment_visibility_binding.sql
--
-- REAL-004: close the statutory-disclosure source-table mutation plane.
-- Repair atom from lane-evidence/cto/contradiction-triage-2027-01-01.md (0304-C1,
-- lines 116-147). Byte-verified defect anatomy:
--   * rental_equipment_assignments had no explicit runtime_table_privilege_policy row
--     of its own beyond the 0225 inventory fallback; unregistered ordinary tables were
--     inventoried as legacy_mutable for every actor class (0225:192-210), and alignment
--     maps legacy_mutable to full SELECT/INSERT/UPDATE/DELETE (0225:1399-1400).
--   * its 0053 tenant_contractor_isolation policy is keyed to the mutable organization
--     and contractor GUC readers (0053:444-446) and uses negative contractor discrimination.
--   * the neighboring 0056 management_only_tenant_isolation shape tests only
--     app_actor_type() <> 'contractor' beside the mutable organization GUC (0056:4-7).
--     Because the anonymous runtime role is a distinct actor class, that negative test
--     admits anonymous whenever the caller asserts the victim organization GUC.
--   * the 0304 projection sync functions are now security definer. Lane-direct source
--     mutation therefore propagates into statutory projections as owner through the
--     trigger chain (0130:218-240), making source-table mutability a disclosure-evidence
--     laundering primitive rather than a mere source-data defect.
--
-- Neighboring-genus census (grep over db/migrations/*.sql for policy shapes containing
-- app_actor_type() <> 'contractor', then chain-census of the statutory source plane):
--   byte-confirmed current 0056 management_only tables repaired here:
--     ancillary_service_price_versions
--     ancillary_service_financial_events
--     rental_equipment_items
--     ancillary_service_charge_events
--     ancillary_insurance_coverage_details
--     maintenance_service_orders
--   byte-confirmed current 0053 tenant_contractor source table repaired here:
--     rental_equipment_assignments
-- ancillary_service_financial_events is not itself one of the four projection source
-- tables, but it is a byte-confirmed member of the same 0056 anonymous-admission policy
-- genus and is repaired with the neighboring family. The census deliberately separates
-- that exact negative-only management_only genus from mixed tenant_contractor policies:
-- contractor_service_elections and tax_compliance_filings carry contractor-facing shape
-- that requires separate session-bound contractor adjudication, and the wider estate's
-- historical negative-contractor policy shapes are outside the verified statutory
-- source-plane repair atom. They are not silently bundled into this migration; each
-- requires its own byte-confirmed lane adjudication.
--
-- Runtime lane posture. Production byte scan: management server actions directly insert
-- and update the mutable source family (lib/actions/ancillary.ts:149-165,537-662,
-- 680-735,831-859; lib/actions/settlements.ts:347,1067-1081,1628-1670). Contractor
-- self-service consumes contractor_ancillary_price_options and the statutory disclosure
-- projections, never these source tables (lib/actions/ancillary.ts:455-462), so no
-- contractor direct read or write is byte-proven. The anonymous lane has no legitimate
-- access. The controlled system lane retains bounded mutation on lifecycle-mutable
-- source tables because controlled lifecycle simulation/mediation uses the system lane;
-- DELETE is not byte-proven in any lane and is removed everywhere.
--   anonymous  no_access          every family table
--   contractor no_access          every family table
--   management mutable_no_delete  mutable source tables
--   system     mutable_no_delete  mutable source tables
--   management/system append_only ancillary_service_financial_events (insert/select-only
--                                  immutable financial-facts texture already established
--                                  by 0221; no UPDATE/DELETE writer exists)
--
-- Lawful-transition/immutability continuity: charge authorization and immutable charge
-- fact/financial-classification guards already exist as invoker triggers (0059, 0208,
-- 0222) and are not converted or weakened; this migration supplies the missing grant-plane
-- DELETE removal and preserves the financial-events append-only evidence plane.
--
-- RLS repair: every family policy is replaced by positive actor enumeration only. The
-- system arm remains because controlled machinery and migration-owner/definer execution
-- are system-provenance. Management is bound to public.app_session_bound_organization_id();
-- caller-asserted app.organization_id no longer participates in the security boundary.
-- There is deliberately no contractor or anonymous arm. This is strictly narrowing and
-- binding-strengthening: no existing control is weakened.
--
-- GATE-C SCAN REGISTRATION — ADDITIVE BLOCK (in-flight registry workaround).
-- scripts/gate-c-evidence-registry.ts was dirty/in-flight in the working tree when this
-- migration was authored, so per binding doctrine rule 5 these entries are registered
-- here for mechanical transfer into the registry once it settles. sqlSha256 values are
-- computed over whitespace-normalized SQL exactly as scripts/gate-c-evidence-scan.ts
-- normalizeSql+sha256Text does. file: tests/unit/real004-rental-assignment-registry-atoms.test.ts
--   Entries (line numbers measured after atom finalization):
--   - line 22, insert sha256 1ffb05ac42e8f1efcbdf973e3439a334ede4154fcf1785fd16b2fcd9e66dc754,
--     wrapper migrationFixtureDb; targetTables [auth_sessions]; arrangement: server-side session binding rows (identical SQL to ratified scan-482).
--   - line 70, unresolved dynamic-sql sha256 4ec7c53222c8a758c722e2111541035ce700d5ae7bd0898c5f1b1a743e6450fd,
--     wrapper withDbContext; operation unresolved; bounded closed-union table interpolation for anonymous/contractor mutation denial probes (same dynamic genus as scan-528).
--   - line 82, fixture-callback sha256 df0271a0f057a5f10acec83111b3a2460d762aee1d38dc9614e40dc046c3eaf3,
--     wrapper migrationFixtureDb; arrangement: contractor/legal-entity lineage for rental fixture construction.
--   - line 147, fixture-callback sha256 4b944302ca12dbb1d34c7ee5acf8e4eaf5925f5ef0bb60eba0a1a0847b8b8231,
--     wrapper migrationFixtureDb; arrangement: rental item probe identity for zero-context RLS measurement.
--   - line 170, fixture-callback sha256 754770abc4549a56fdd94d54ae26f91c86f82d53a6c3f14d8785db6e3a5183e9,
--     wrapper migrationFixtureDb; arrangement: foreign organization/legal entity construction for foreign-tenant RLS refusal.
--   - line 189, fixture-callback sha256 07520fa7fe01ada0697cf465772a598707cb440ae3e366491599703969f84e90,
--     wrapper migrationFixtureDb; arrangement: pg_policy/pg_class catalog posture oracle, catalog-only and non-tenant.
--   owner: REAL-004 rental-assignment/source-plane visibility binding repair 2027-01-01;
--   disposition: registered-arrangement-access; classification: scan-control;
--   dataClassification: infrastructure actor metadata only;
--   removalCondition: Remove when fixture arrangement no longer requires the exact
--     target-table access or security revokes the arrangement registration.
--   approvalSource: SECURITY-REVIEWER mass-registration binding rule (i)-(iv) precedent
--     scan-124/scan-142 genus; scan-468/469/473/482..537 same-genus ratified.

-- ---------- runtime privilege registry registration ----------
-- Explicit per-lane rows replace the 0225 legacy_mutable inventory fallback for the whole
-- byte-confirmed family. Insert+conflict-update is idempotent-safe whether a row came
-- from the 0225 inventory or a future partial registration.
insert into public.runtime_table_privilege_policy(
  table_name,actor_class,privilege_mode,select_columns,rationale,migration_version
)
select rows.table_name,rows.actor_class,rows.privilege_mode,null,rows.rationale,'0309'
  from (
    values
      ('rental_equipment_assignments','anonymous','no_access','REAL-004: statutory disclosure source plane; no legitimate anonymous access; mutable-GUC/negative-contractor admission closed'),
      ('rental_equipment_assignments','contractor','no_access','REAL-004: contractor reach is through contractor_rental_equipment_disclosures, never the mutable source table'),
      ('rental_equipment_assignments','management','mutable_no_delete','REAL-004: current management assign/return server actions require direct insert/update; DELETE is not byte-proven'),
      ('rental_equipment_assignments','system','mutable_no_delete','REAL-004: controlled system lifecycle mediation retains bounded insert/update; DELETE is not byte-proven'),
      ('rental_equipment_items','anonymous','no_access','REAL-004/0056 genus: no legitimate anonymous access; negative-contractor anonymous admission closed'),
      ('rental_equipment_items','contractor','no_access','REAL-004/0056 genus: contractor reach is projection-mediated; no direct source-table necessity byte-proven'),
      ('rental_equipment_items','management','mutable_no_delete','REAL-004/0056 genus: current management equipment inventory actions require direct insert/update; DELETE is not byte-proven'),
      ('rental_equipment_items','system','mutable_no_delete','REAL-004/0056 genus: controlled system lifecycle mediation retains bounded insert/update; DELETE is not byte-proven'),
      ('ancillary_service_price_versions','anonymous','no_access','REAL-004/0056 genus: no legitimate anonymous access; negative-contractor anonymous admission closed'),
      ('ancillary_service_price_versions','contractor','no_access','REAL-004/0056 genus: contractor pricing reach is contractor_ancillary_price_options projection-mediated'),
      ('ancillary_service_price_versions','management','mutable_no_delete','REAL-004/0056 genus: current management pricing actions require direct insert/update; DELETE is not byte-proven'),
      ('ancillary_service_price_versions','system','mutable_no_delete','REAL-004/0056 genus: controlled system lifecycle mediation retains bounded insert/update; DELETE is not byte-proven'),
      ('ancillary_service_charge_events','anonymous','no_access','REAL-004/0056 genus: no legitimate anonymous access; negative-contractor anonymous admission closed'),
      ('ancillary_service_charge_events','contractor','no_access','REAL-004/0056 genus: contractor charge reach is statutory disclosure projection-mediated'),
      ('ancillary_service_charge_events','management','mutable_no_delete','REAL-004/0056 genus: current management charge/cancellation/settlement actions require direct insert/update; DELETE is not byte-proven'),
      ('ancillary_service_charge_events','system','mutable_no_delete','REAL-004/0056 genus: controlled system lifecycle/settlement mediation retains bounded insert/update; DELETE is not byte-proven'),
      ('maintenance_service_orders','anonymous','no_access','REAL-004/0056 genus: no legitimate anonymous access; negative-contractor anonymous admission closed'),
      ('maintenance_service_orders','contractor','no_access','REAL-004/0056 genus: contractor maintenance reach is statutory disclosure projection-mediated'),
      ('maintenance_service_orders','management','mutable_no_delete','REAL-004/0056 genus: current management maintenance order actions require direct insert/update; DELETE is not byte-proven'),
      ('maintenance_service_orders','system','mutable_no_delete','REAL-004/0056 genus: controlled system lifecycle mediation retains bounded insert/update; DELETE is not byte-proven'),
      ('ancillary_insurance_coverage_details','anonymous','no_access','REAL-004/0056 genus: no legitimate anonymous access; negative-contractor anonymous admission closed'),
      ('ancillary_insurance_coverage_details','contractor','no_access','REAL-004/0056 genus: contractor insurance visibility is disclosure/election mediated; no direct source-table necessity byte-proven'),
      ('ancillary_insurance_coverage_details','management','mutable_no_delete','REAL-004/0056 genus: current management coverage upsert uses insert-on-conflict-do-update; DELETE is not byte-proven'),
      ('ancillary_insurance_coverage_details','system','mutable_no_delete','REAL-004/0056 genus: controlled system lifecycle mediation retains bounded insert/update; DELETE is not byte-proven'),
      ('ancillary_service_financial_events','anonymous','no_access','REAL-004/0056 genus: no legitimate anonymous access; negative-contractor anonymous admission closed'),
      ('ancillary_service_financial_events','contractor','no_access','REAL-004/0056 genus: no direct contractor source-table necessity byte-proven'),
      ('ancillary_service_financial_events','management','append_only','REAL-004/0056 genus: financial facts are immutable append-only evidence; current management code inserts/reads but never updates or deletes'),
      ('ancillary_service_financial_events','system','append_only','REAL-004/0056 genus: controlled system financial-fact mediation is append-only; no update/delete writer byte-proven')
  ) rows(table_name,actor_class,privilege_mode,rationale)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

-- ---------- RLS rebinding and positive enumeration ----------
-- Drop every historical policy name byte-censused on the family before installing the
-- session-bound replacement. Policy names are table-local, so the same replacement name
-- is safe across tables. tenant_isolation/tenant_contractor_isolation cover the 0053
-- chain; management_only_tenant_isolation covers the byte-confirmed 0056 genus;
-- contractor_current_price_version_read is a historical price-version arm already dropped
-- in the canonical chain but included so reapplication remains idempotent.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'rental_equipment_assignments',
    'rental_equipment_items',
    'ancillary_service_price_versions',
    'ancillary_service_charge_events',
    'maintenance_service_orders',
    'ancillary_insurance_coverage_details',
    'ancillary_service_financial_events'
  ] loop
    execute format('drop policy if exists tenant_isolation on %I', table_name);
    execute format('drop policy if exists tenant_contractor_isolation on %I', table_name);
    execute format('drop policy if exists management_only_tenant_isolation on %I', table_name);
    execute format('drop policy if exists contractor_current_price_version_read on %I', table_name);
    execute format('drop policy if exists session_bound_management_system_isolation on %I', table_name);
    execute format(
      'create policy session_bound_management_system_isolation on %I '
      || 'using ('
      || 'public.app_actor_type() = ''system'' '
      || 'or (public.app_actor_type() = ''management'' and organization_id = public.app_session_bound_organization_id())'
      || ') with check ('
      || 'public.app_actor_type() = ''system'' '
      || 'or (public.app_actor_type() = ''management'' and organization_id = public.app_session_bound_organization_id())'
      || ')',
      table_name
    );
  end loop;
end;
$$;

-- Realign all runtime roles atomically in the same migration, following the 0303/0304
-- governed registry flip texture.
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

-- Migration-internal catalog validation. Verify exact registry texture, no DELETE grant
-- in any lane, no anonymous/contractor residual privilege, and no residual policy bytes
-- keyed to mutable organization/contractor GUCs or negative contractor discrimination.
do $$
declare
  table_row record;
  expected_management_mode text;
  expected_system_mode text;
begin
  for table_row in
    select unnest(array[
      'rental_equipment_assignments','rental_equipment_items','ancillary_service_price_versions',
      'ancillary_service_charge_events','maintenance_service_orders','ancillary_insurance_coverage_details',
      'ancillary_service_financial_events'
    ]) as table_name
  loop
    expected_management_mode := case when table_row.table_name='ancillary_service_financial_events' then 'append_only' else 'mutable_no_delete' end;
    expected_system_mode := case when table_row.table_name='ancillary_service_financial_events' then 'append_only' else 'mutable_no_delete' end;
    if not exists(select 1 from runtime_table_privilege_policy where table_name=table_row.table_name and actor_class='anonymous' and privilege_mode='no_access')
       or not exists(select 1 from runtime_table_privilege_policy where table_name=table_row.table_name and actor_class='contractor' and privilege_mode='no_access')
       or not exists(select 1 from runtime_table_privilege_policy where table_name=table_row.table_name and actor_class='management' and privilege_mode=expected_management_mode)
       or not exists(select 1 from runtime_table_privilege_policy where table_name=table_row.table_name and actor_class='system' and privilege_mode=expected_system_mode) then
      raise exception 'REAL-004 registry posture incomplete for %', table_row.table_name;
    end if;

    if exists(
      select 1
        from (values ('lpos_runtime_anonymous'),('lpos_runtime_contractor')) lanes(role_name)
       where has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'SELECT')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'INSERT')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'UPDATE')
          or has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'DELETE')
    ) then
      raise exception 'REAL-004 narrowing incomplete for %: anonymous or contractor retains direct privilege', table_row.table_name;
    end if;

    if exists(
      select 1
        from (values ('lpos_runtime_management'),('lpos_runtime_system')) lanes(role_name)
       where has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'DELETE')
    ) then
      raise exception 'REAL-004 narrowing incomplete for %: a runtime lane retains DELETE', table_row.table_name;
    end if;

    if table_row.table_name='ancillary_service_financial_events' then
      if exists(
        select 1
          from (values ('lpos_runtime_management'),('lpos_runtime_system')) lanes(role_name)
         where has_table_privilege(lanes.role_name, format('public.%I', table_row.table_name), 'UPDATE')
      ) then
        raise exception 'REAL-004 narrowing incomplete for %: append-only financial events retain UPDATE', table_row.table_name;
      end if;
    else
      if not has_table_privilege('lpos_runtime_management', format('public.%I', table_row.table_name), 'INSERT')
         or not has_table_privilege('lpos_runtime_management', format('public.%I', table_row.table_name), 'UPDATE') then
        raise exception 'REAL-004 over-narrowed %: required management insert/update plane missing', table_row.table_name;
      end if;
    end if;

    if exists(
      select 1
        from pg_policy policy
        join pg_class c on c.oid=policy.polrelid
        join pg_namespace n on n.oid=c.relnamespace
       where n.nspname='public'
         and c.relname=table_row.table_name
         and (
           pg_get_expr(policy.polqual, policy.polrelid) ilike '%app_current_organization_id%'
           or pg_get_expr(policy.polwithcheck, policy.polrelid) ilike '%app_current_organization_id%'
           or pg_get_expr(policy.polqual, policy.polrelid) ilike '%app_current_contractor_id%'
           or pg_get_expr(policy.polwithcheck, policy.polrelid) ilike '%app_current_contractor_id%'
           or pg_get_expr(policy.polqual, policy.polrelid) ilike '%<> ''contractor''%'
           or pg_get_expr(policy.polwithcheck, policy.polrelid) ilike '%<> ''contractor''%'
         )
    ) then
      raise exception 'REAL-004 RLS rebinding incomplete for %: mutable-GUC or negative-contractor policy bytes remain', table_row.table_name;
    end if;

    if not exists(
      select 1
        from pg_policy policy
        join pg_class c on c.oid=policy.polrelid
        join pg_namespace n on n.oid=c.relnamespace
       where n.nspname='public'
         and c.relname=table_row.table_name
         and policy.polname='session_bound_management_system_isolation'
         and pg_get_expr(policy.polqual, policy.polrelid) ilike '%app_session_bound_organization_id%'
         and pg_get_expr(policy.polwithcheck, policy.polrelid) ilike '%app_session_bound_organization_id%'
    ) then
      raise exception 'REAL-004 RLS rebinding missing for %: session-bound positive-enumeration policy absent', table_row.table_name;
    end if;
  end loop;
end;
$$;
