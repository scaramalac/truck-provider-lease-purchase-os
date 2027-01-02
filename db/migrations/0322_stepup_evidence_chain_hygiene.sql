-- 0322_stepup_evidence_chain_hygiene.sql
--
-- Direct-write session-binding tranche C+D, execution-proven by
-- lane-evidence/cto/audit-direct-write-probe-2027-01-02.md.
--
-- Tranche C — privileged step-up evidence read binding. Probe S1 measured a valid
-- org-A management session reading a victim org-B privileged_step_up_verifications row
-- when the caller-asserted app.organization_id GUC was forged to org-B. The policy
-- origin is db/migrations/0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql:162-169:
-- the management tenant comparison reads public.app_current_organization_id(), a bare
-- mutable GUC reader. This migration rebinds exactly that comparison to
-- public.app_session_bound_organization_id() (0298), the server-side session-binding
-- oracle. WITH CHECK remains system-only exactly; no runtime write authority is added.
--
-- Tranche D — audit-chain hygiene. Byte-census of production call sites before
-- narrowing audit_chain_verification_state:
--   * scripts/audit-chain-scan.ts:13-16 reads the table only inside the operator
--     audit-of-audits chain scan;
--   * scripts/verify-audit-chain.ts:2-7 invokes that scan through systemDb;
--   * tests/unit/audit-chain-verification.test.ts:14-36 does the same in verification.
-- No app/ request-runtime lane reads or writes the table, and no production runtime
-- lane writes it. Migration-owner backfill writes at 0065/0066 are migration-plane
-- state construction, not runtime authority. The legitimate production/operator path is
-- therefore controlled-system SELECT only. The 0225 inventory fallback nevertheless
-- classified the table legacy_mutable for every actor class, which alignment maps to
-- SELECT/INSERT/UPDATE/DELETE. RLS already refuses non-system writes; this migration
-- removes the privilege-drift bait rather than changing any legitimate path.
--
-- audit_events UPDATE/DELETE tripwire hygiene. db/migrations/0037_audit_update_delete_tripwire.sql
-- created mutation-tripwire policies whose USING expressions mention the mutable
-- organization GUC. Runtime lanes hold no UPDATE/DELETE grants, UPDATE already has
-- WITH CHECK false, and the append-only trigger independently refuses mutation even for
-- the owner plane (probe C2-C5). The replacement keeps the tripwire shape but positive-
-- enumerates management/contractor and compares only the server-side session-bound
-- organization. That is strictly narrower than the prior caller-assertable comparison;
-- no mutation becomes possible because the false update check and append-only trigger
-- remain untouched.

-- ---------- Tranche C: privileged_step_up_verifications session-bound SELECT ----------
drop policy if exists privileged_step_up_verifications_tenant_isolation on privileged_step_up_verifications;
create policy privileged_step_up_verifications_tenant_isolation on privileged_step_up_verifications
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    public.app_actor_type() = 'system'
  );

comment on table privileged_step_up_verifications is 'Privileged-action step-up verification evidence (0253). Append-only evidence written only through the governed ceremony; runtime lanes hold no direct insert authority post-0255. Management SELECT visibility is session-bound (0322 tranche-C repair): the tenant comparison reads the server-side session binding, never the caller-assertable organization GUC. WITH CHECK remains system-only exactly.';

-- ---------- Tranche D: audit_chain_verification_state privilege hygiene ----------
insert into public.runtime_table_privilege_policy(
  table_name,actor_class,privilege_mode,select_columns,rationale,migration_version
)
select rows.table_name,rows.actor_class,rows.privilege_mode,null,rows.rationale,'0322'
  from (
    values
      ('audit_chain_verification_state','anonymous','no_access','0322 tranche-D hygiene: no anonymous production read/write call site byte-proven; forced RLS remains system-only'),
      ('audit_chain_verification_state','contractor','no_access','0322 tranche-D hygiene: no contractor production read/write call site byte-proven; forced RLS remains system-only'),
      ('audit_chain_verification_state','management','no_access','0322 tranche-D hygiene: no management production read/write call site byte-proven; forced RLS remains system-only'),
      ('audit_chain_verification_state','system','read_only','0322 tranche-D hygiene: legitimate operator audit-chain scan reads through controlled systemDb only; no runtime write call site byte-proven')
  ) rows(table_name,actor_class,privilege_mode,rationale)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

-- ---------- audit_events mutation-tripwire expression hygiene ----------
drop policy if exists audit_events_update_append_only_tripwire on audit_events;
create policy audit_events_update_append_only_tripwire on audit_events
  for update
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() in ('management','contractor')
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (false);

drop policy if exists audit_events_delete_append_only_tripwire on audit_events;
create policy audit_events_delete_append_only_tripwire on audit_events
  for delete
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() in ('management','contractor')
      and organization_id = public.app_session_bound_organization_id()
    )
  );

-- Atomic privilege realignment after the audit-chain registry narrowing.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;

-- Migration-internal catalog validation. These checks fail the migration if any repair
-- accidentally preserves the mutable boundary, widens the step-up write side, or leaves
-- the audit-chain grant matrix in legacy_mutable form.
do $$
declare
  v_qual text;
  v_check text;
begin
  select pg_get_expr(polqual, polrelid), pg_get_expr(polwithcheck, polrelid)
    into v_qual, v_check
    from pg_policy
   where polname = 'privileged_step_up_verifications_tenant_isolation'
     and polrelid = 'public.privileged_step_up_verifications'::regclass;
  if v_qual is null or v_check is null then
    raise exception 'privileged_step_up_verifications_tenant_isolation policy missing after 0322 rebind';
  end if;
  if v_qual not like '%app_session_bound_organization_id%' then
    raise exception 'privileged_step_up_verifications management SELECT policy is not session-bound after 0322';
  end if;
  if v_qual like '%app_current_organization_id%' or v_check like '%app_current_organization_id%' then
    raise exception 'privileged_step_up_verifications policy still reads the mutable organization GUC after 0322';
  end if;
  if v_check not like '%app_actor_type%' or v_check not like '%system%' or v_check like '%management%' then
    raise exception 'privileged_step_up_verifications WITH CHECK is not preserved system-only after 0322: %', v_check;
  end if;

  if exists (
    select 1
      from runtime_table_privilege_policy
     where table_name = 'audit_chain_verification_state'
       and actor_class in ('anonymous','contractor','management')
       and privilege_mode <> 'no_access'
  ) then
    raise exception 'audit_chain_verification_state non-system lanes are not no_access after 0322';
  end if;
  if not exists (
    select 1
      from runtime_table_privilege_policy
     where table_name = 'audit_chain_verification_state'
       and actor_class = 'system'
       and privilege_mode = 'read_only'
  ) then
    raise exception 'audit_chain_verification_state controlled-system read_only row missing after 0322';
  end if;

  for v_qual in
    select pg_get_expr(polqual, polrelid)
      from pg_policy
     where polname in ('audit_events_update_append_only_tripwire','audit_events_delete_append_only_tripwire')
       and polrelid = 'public.audit_events'::regclass
  loop
    if v_qual like '%app_current_organization_id%' then
      raise exception 'audit_events mutation tripwire still reads the mutable organization GUC after 0322';
    end if;
    if v_qual not like '%app_session_bound_organization_id%' then
      raise exception 'audit_events mutation tripwire is not session-bound after 0322';
    end if;
  end loop;
end;
$$;
