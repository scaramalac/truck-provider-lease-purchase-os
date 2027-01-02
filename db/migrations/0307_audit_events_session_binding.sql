-- 0307 — REAL-001: rebind the direct audit_events plane to session truth.
--
-- Repair atom from lane-evidence/cto/contradiction-triage-2027-01-01.md (REAL-001,
-- registered independently as 0299-C1 and 0301-C1). Byte-verified defect: the direct
-- audit_events insert/select RLS read the mutable GUC readers app_current_organization_id()
-- and app_current_contractor_id() (db/migrations/0036_contractor_audit_insert.sql:4-18;
-- mutability byte-pinned at db/migrations/0001_foundation.sql:11-25), while the append-only
-- registry alignment grants direct SELECT+INSERT to runtime lanes
-- (db/migrations/0225_auth_control_plane_foundation.sql:1399-1409) and production code
-- writes the plane directly (lib/audit.ts:116-121). At injection depth a direct-lane
-- caller could forge organization attribution, impersonate victim users, borrow foreign
-- contractor identities, and (management lane) read audit telemetry cross-tenant.
-- 0299 repaired only the governed audit_insert_scoped definer, not the direct table plane.
--
-- Byte verification note: the triage's policy names match actual bytes exactly —
-- audit_events_select_internal and audit_events_insert_scoped
-- (db/migrations/0036_contractor_audit_insert.sql:4,7). No correction required. The prior
-- SELECT policy texture was
--   (app_actor_type() = 'system' or organization_id = app_current_organization_id())
--   and app_actor_type() <> 'contractor'
-- — the replacement enumerates the permitted classes positively (system, or management
-- bound to the session organization), which preserves the contractor exclusion exactly:
-- actor classes are system/management/contractor/anonymous, so positive enumeration is
-- strictly narrowing, never weakening.
--
-- Repair shape (exactly per triage specification):
--   1. public.app_session_bound_contractor_id() — stable security-definer helper deriving
--      the contractor identity from the server-side session binding through the
--      contractor_users mapping, never from caller-asserted GUCs. No lifecycle filter on
--      the mapping: the mapping is identity evidence; lifecycle authorization is a
--      separate write-authorization concern.
--   2. Both RLS policies replaced so organization, user, and contractor identity derive
--      exclusively from the server-side session binding. The system arm remains first and
--      unchanged because forced RLS (0001:1142) also applies inside security-definer
--      governed insertion — audit_insert_scoped validates the request lane before
--      inserting and its session-derived attribution satisfies the non-system arms.
--   3. The mutable-GUC consistency checks inside audit_insert_scoped are retained only as
--      application bug detectors; they are no longer the security boundary.
--
-- Layering adjudication byte-pin (positive-path repair review): audit_insert_scoped is
-- not the estate's universal write path and cannot substitute for direct-plane RLS.
-- Atomic action mutations pass their transaction client to lib/audit.ts, whose insert
-- then executes lane-direct on the same connection; only the non-transactional fallback
-- invokes the governed definer. The definer-internal session checks govern that definer
-- exactly, while this insert policy is the sole injection-depth boundary for the atomic
-- lane-direct write shape. Relaxing it to admit unbound writes would re-open REAL-001.
--
-- PostgreSQL SELECT policies also gate INSERT ... RETURNING read-back. Contractors have
-- no audit SELECT arm by deliberate 0036/0307 posture, so a contractor insert using
-- RETURNING is refused even when the insert WITH CHECK itself passes. Production audit
-- writes do not use RETURNING; positive contractor write proof must assert rowCount or
-- use a separate privileged fixture-lane read-back, never weaken the no-read invariant.
--
-- Bounded residual (registered in the triage): a caller can still append self-attested
-- noise as itself where direct insert remains product-legitimate, but cannot cross tenant,
-- impersonate another user, or borrow another contractor identity.
--
-- GATE-C SCAN REGISTRATION — ADDITIVE BLOCK (in-flight registry workaround).
-- scripts/gate-c-evidence-registry.ts was dirty/in-flight in the working tree when this
-- migration was authored, so per binding doctrine rule 5 these entries are registered
-- here for mechanical transfer into the registry once it settles. sqlSha256 values are
-- computed over whitespace-normalized SQL exactly as scripts/gate-c-evidence-scan.ts
-- normalizeSql+sha256Text does. file: tests/unit/real001-audit-events-binding-atoms.test.ts
--   - sqlSha256 1ffb05ac42e8f1efcbdf973e3439a334ede4154fcf1785fd16b2fcd9e66dc754
--     wrapper migrationFixtureDb; targetTables [auth_sessions]; operation insert;
--     arrangement: session fixture rows binding user+organization for the session-truth
--     harness — identical SQL to precedent scan-482 (same sha), same genus.
--   - sqlSha256 58ba09e2fe8bcb0c00cafb66c9027255a8980f1d65aebdfdb1ed1a8780e5830f
--     wrapper migrationFixtureDb; targetTables [users]; operation select;
--     arrangement: second active user as impersonation decoy — identical SQL to precedent
--     scan-483 (same sha), same genus.
--   - sqlSha256 22df88477721663d81c7771be8cf74dddd9422a3a831cf57e67c449abf91c449
--     wrapper migrationFixtureDb; targetTables [contractor_users]; operation select;
--     arrangement: seed contractor-user mapping for the contractor genuine/forgery atoms.
--   - sqlSha256 3760ccb1641ba5674290e9ecaa3f451968c3db4430e4b7e2141c9f073e8174d1
--     wrapper migrationFixtureDb; targetTables [contractors]; operation select;
--     arrangement: second contractor as foreign-identity decoy for the contractor forgery atom.
--   - sqlSha256 3f3379b31c8103c99c922d3d01eec1b77b421de4158ee17c243f20010d4e0862
--     wrapper migrationFixtureDb; targetTables [audit_events]; operation select;
--     arrangement: read-back of governed-insert attribution (migration-owner fixture lane
--     read for assertion, same genus as the scan-482 family read-backs).
--   - sqlSha256 67eaf694654667bcc3799d1fe5f583f90377811fbd7c4296230a2883c99e5774
--     wrapper migrationFixtureDb; targetTables [pg_proc, pg_namespace]; operation select;
--     arrangement: catalog posture pin for the new helper — catalog-only, no tenant data.
--   owner: REAL-001 audit_events session-binding repair 2027-01-01;
--   disposition: registered-arrangement-access; classification: scan-control;
--   dataClassification: infrastructure actor metadata only;
--   removalCondition: Remove when fixture arrangement no longer requires the exact
--     target-table access or security revokes the arrangement registration.
--   approvalSource: SECURITY-REVIEWER mass-registration binding rule (i)-(iv) precedent
--     scan-124/scan-142 genus; scan-468/469/473/482/483 same-genus ratified.

-- ---------- session-bound contractor identity helper ----------
-- Same exposure doctrine as the 0298 helpers: resolves only the caller's OWN asserted
-- token hash against the server-side session table and accepts no steering parameters;
-- knowledge of a valid token hash is the authentication secret itself.
create or replace function public.app_session_bound_contractor_id()
returns uuid
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
declare
  v_user_id uuid := public.app_session_bound_user_id();
  v_organization_id uuid := public.app_session_bound_organization_id();
  v_contractor_id uuid;
begin
  if v_user_id is null or v_organization_id is null then
    return null;
  end if;
  select cu.contractor_id into v_contractor_id
    from contractor_users cu
   where cu.user_id = v_user_id
     and cu.organization_id = v_organization_id
   limit 1;
  return v_contractor_id;
end;
$$;

comment on function public.app_session_bound_contractor_id() is
  'Resolves the contractor identity mapped to the server-side session user+organization through contractor_users; null when either binding is absent. The mapping is identity evidence without a lifecycle filter — lifecycle authorization remains a separate write-authorization concern. Never trusts caller-asserted contractor context (REAL-001, 0307).';

revoke execute on function public.app_session_bound_contractor_id() from public;
grant execute on function public.app_session_bound_contractor_id() to lpos_runtime_anonymous, lpos_runtime_management, lpos_runtime_contractor, lpos_runtime_system;

-- ---------- direct-plane RLS rebinding ----------
-- SELECT: positive enumeration. System lane unchanged (lane containment is its boundary);
-- management reads only its session-bound tenant. Contractor and anonymous have no read
-- arm — exactly the pre-existing posture, now keyed on session truth instead of the
-- caller-assertable organization GUC.
drop policy if exists audit_events_select_internal on audit_events;
create policy audit_events_select_internal on audit_events
  for select
  using (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  );

-- INSERT: the system arm remains first/unchanged because forced RLS also applies inside
-- security-definer governed insertion; the definer validates the request lane before
-- inserting. Non-system lanes may append only rows whose organization, actor user, actor
-- class, and contractor linkage all match the server-side session binding — victim-user
-- impersonation, foreign-tenant forgery, and borrowed contractor identities all fail the
-- with-check at injection depth regardless of asserted GUCs.
drop policy if exists audit_events_insert_scoped on audit_events;
create policy audit_events_insert_scoped on audit_events
  for insert
  with check (
    app_actor_type() = 'system'
    or (
      organization_id = public.app_session_bound_organization_id()
      and actor_user_id = public.app_session_bound_user_id()
      and actor_type = app_actor_type()
      and (
        app_actor_type() = 'management'
        or (
          app_actor_type() = 'contractor'
          and contractor_id is not null
          and contractor_id = public.app_session_bound_contractor_id()
        )
      )
    )
  );

-- Registry row for the new helper, executable by every runtime lane under the 0298
-- own-binding oracle doctrine, plus atomic privilege realignment.
insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.app_session_bound_contractor_id()',true,true,true,true,true,'session-binding contractor resolution reads only the caller own asserted token hash against the server-side session and contractor mapping tables and accepts no steering parameters; exposure of the own-binding oracle is the authentication secret itself (REAL-001)','0307')
on conflict(function_identity) do nothing;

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
