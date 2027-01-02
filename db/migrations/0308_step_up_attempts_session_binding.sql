-- 0308_step_up_attempts_session_binding.sql
--
-- wave-2C security-repair fleet, lane real002-step-up-attempts-binding: REAL-002
-- (byte-verified adjudication lane-evidence/cto/contradiction-triage-2027-01-01.md,
-- verdict 0300-C1 / REAL-002 exact repair specification).
--
-- Defect. The auth_step_up_attempts management SELECT policy created at
-- db/migrations/0293_step_up_attempt_audit_visibility.sql:63-65 is tenant-scoped by the
-- mutable GUC reader app_current_organization_id() — a bare read of the caller-asserted
-- app.organization_id GUC (0001:11-25). The privilege registry grants the management lane
-- read_only on the table (0293:53-58). At injection depth a management-lane caller can
-- assert any victim organization in the GUC and read victim attempt telemetry: attack
-- pressure series, throttle state, and failure species against the victim's privileged
-- plane — cross-tenant defender-evidence disclosure on exactly the table that exists to
-- make attack pressure legible. Policy census before conversion: 0293 is the sole
-- migration that creates or replaces auth_step_up_attempts_management_org_read; 0294/0300
-- touch only the definer write/count functions, never the policy.
--
-- Repair (exactly the adjudicated minimum): rebind the SELECT policy's organization
-- comparison to the server-side session binding public.app_session_bound_organization_id()
-- (0298), which resolves only the caller's own asserted token hash against auth_sessions
-- and accepts no steering parameters. System/definer access is untouched: the table is
-- RLS-enabled but not forced, so the migration-owner definer write/count paths (0293/0294,
-- session-binding-converted 0300) execute as owner exactly as before, and the system lane
-- registry posture (append_only, no direct row reads) is unchanged — the repair is
-- strictly narrowing at the management read plane, no existing control weakened.
--
-- Gate-C scan registration additive block (scripts/gate-c-evidence-registry.ts was
-- in-flight/dirty in the lane worktree at authorship time, so per fleet doctrine rule 5
-- these entries are registered here as the authoritative additive block instead of
-- editing the registry file; copy verbatim into the registry when it settles):
--   * file tests/unit/real002-step-up-attempts-binding-atoms.test.ts — migrationFixtureDb
--     arrangement inserts into auth_sessions and auth_step_up_attempts mint the exact
--     session bindings and attempt evidence rows the probes measure; scan-control,
--     registered-arrangement-access, same genus as ratified scan-482..537.
--   * same file — migrationFixtureDb arrangement select on users/organizations resolves
--     seed identity fixtures; scan-control, registered-arrangement-access, same genus.
--   Entries follow the scan-482..537 shape: wrapper migrationFixtureDb, disposition
--   registered-arrangement-access, presence required, dataClassification
--   "infrastructure actor metadata only", removalCondition "Remove when fixture
--   arrangement no longer requires the exact target-table access or security revokes
--   the arrangement registration."

drop policy if exists auth_step_up_attempts_management_org_read on auth_step_up_attempts;
create policy auth_step_up_attempts_management_org_read on auth_step_up_attempts
  for select
  using (
    public.app_actor_type() = 'management'
    and organization_id = public.app_session_bound_organization_id()
  );

comment on table auth_step_up_attempts is 'Step-up ceremony attempt evidence (0293): every ceremony outcome recorded — success, species-discriminated failure, throttled refusal. Throttled rows never count toward throttle anchoring, so sustained attack pressure cannot extend a victim lockout. Write path is exclusively the governed definer; runtime lanes hold no direct grants. Management SELECT visibility is session-bound (0308 REAL-002 repair): the tenant comparison reads the server-side session binding, never the caller-assertable organization GUC.';

-- Migration-internal catalog validation: the rebound policy must reference the
-- session-bound helper and must no longer reference the mutable GUC reader.
do $$
declare
  v_definition text;
begin
  select pg_get_expr(polqual, polrelid) into v_definition
    from pg_policy
   where polname = 'auth_step_up_attempts_management_org_read'
     and polrelid = 'public.auth_step_up_attempts'::regclass;
  if v_definition is null then
    raise exception 'auth_step_up_attempts_management_org_read policy missing after 0308 rebind';
  end if;
  if v_definition not like '%app_session_bound_organization_id%' then
    raise exception 'auth_step_up_attempts management SELECT policy is not session-bound after 0308';
  end if;
  if v_definition like '%app_current_organization_id%' then
    raise exception 'auth_step_up_attempts management SELECT policy still reads the mutable organization GUC after 0308';
  end if;
end;
$$;
