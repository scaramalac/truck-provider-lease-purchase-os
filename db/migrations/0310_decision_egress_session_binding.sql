-- 0310_decision_egress_session_binding.sql
--
-- REAL-005 repair: bind decision-reason egress identity to server-side session truth.
--
-- Byte-verified defect: 0306 introduced contractor_visible_approval_decisions() as a
-- contractor-reachable security-definer mediation but keyed its tenant and contractor
-- predicates to app_current_organization_id()/app_current_contractor_id(). Both are
-- mutable transaction-GUC readers (0001), so a contractor-lane caller at injection depth
-- could assert a victim contractor or foreign organization and egress victim decision
-- reasoning through a function whose header already claimed exclusive server-side
-- session derivation.
--
-- Conversion-source census required by binding doctrine: contractor_visible_approval_decisions
-- is created in 0306_decision_reason_egress.sql and no later canon migration creates or
-- replaces it. The body below is therefore converted from the latest pre-conversion body
-- (0306) and preserves the visibility allowlist byte-exactly: scopes evidence/legal/pricing,
-- terminal event types approved/rejected/verified/corrected, non-null decision_reason, the
-- same six subject-lineage branches, descending created_at ordering, and no actor_user_id
-- egress. Only identity derivation changes: organization, user, and contractor are bound
-- once from the server-side session identified by app.session_token_hash through the
-- app_session_bound_* helper family. Mutable GUCs are not a security boundary and are not
-- consulted at all.
--
-- app_session_bound_contractor_id is the exact helper shape specified in the REAL-001/REAL-005
-- adjudication: resolve the session-bound user and organization, then return the contractor
-- mapping for that user+organization without a lifecycle filter. Lifecycle authorization is
-- a separate concern; post-termination evidentiary reach is deliberate for this read plane.
-- The helper accepts no steering parameters and resolves only the caller's own asserted token
-- hash, so it is safe to expose to every runtime lane on the same doctrine as the 0298
-- user/organization binding helpers.
--
-- Gate-C registration additive block (scripts/gate-c-evidence-registry.ts was dirty/in-flight
-- at authoring time, so these entries are registered here for additive materialization when
-- that edit settles; scan-538/scan-539 were the next free ids in the byte-visible registry):
--
-- {
--   id: "scan-538",
--   file: "tests/unit/real005-egress-session-binding-atoms.test.ts",
--   line: 51,
--   sqlSha256: "541c1e5567e26fa287ee1acdc1a0f4ffd6301afcfbd508f8b6ec5a6693dc07ff",
--   wrapper: "migrationFixtureDb",
--   targetTables: ["users"],
--   operation: "insert",
--   classification: "scan-control",
--   disposition: "registered-arrangement-access",
--   owner: "CTO REAL-005 decision egress session-binding repair 2027-01-01",
--   justification: "Exact migration-owner fixture arrangement inserting approval-chain actor users for the REAL-005 session-binding atoms — the governed approval lifecycle requires independent actor identities, and the atoms arrange exactly that production shape inside the non-production migrationFixtureDb evidence lane. Arrangement composition, not behavior evidence.",
--   dataClassification: "infrastructure actor metadata only",
--   removalCondition: "Remove when fixture arrangement no longer requires the exact target-table access or security revokes the arrangement registration.",
--   approvalSource: "SECURITY-REVIEWER mass-registration binding rule (i)-(iv) precedent scan-124/scan-142 genus; scan-468/469/473/482..490 same-genus ratified",
--   presence: "required",
-- },
-- {
--   id: "scan-539",
--   file: "tests/unit/real005-egress-session-binding-atoms.test.ts",
--   line: 104,
--   sqlSha256: "1ffb05ac42e8f1efcbdf973e3439a334ede4154fcf1785fd16b2fcd9e66dc754",
--   wrapper: "migrationFixtureDb",
--   targetTables: ["auth_sessions"],
--   operation: "insert",
--   classification: "scan-control",
--   disposition: "registered-arrangement-access",
--   owner: "CTO REAL-005 decision egress session-binding repair 2027-01-01",
--   justification: "Exact migration-owner fixture arrangement inserting an auth_sessions row for the REAL-005 session-binding harness — production contractor request lanes always carry a server-side session binding, so atoms driving the governed egress arrange exactly what production provides. Arrangement composition, not behavior evidence; same genus as ratified scan-482..484.",
--   dataClassification: "infrastructure actor metadata only",
--   removalCondition: "Remove when fixture arrangement no longer requires the exact target-table access or security revokes the arrangement registration.",
--   approvalSource: "SECURITY-REVIEWER mass-registration binding rule (i)-(iv) precedent scan-124/scan-142 genus; scan-468/469/473/482..490 same-genus ratified",
--   presence: "required",
-- },

create or replace function public.app_session_bound_contractor_id()
returns uuid
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
declare
  v_user_id uuid;
  v_organization_id uuid;
  v_contractor_id uuid;
begin
  v_user_id := public.app_session_bound_user_id();
  v_organization_id := public.app_session_bound_organization_id();
  if v_user_id is null or v_organization_id is null then
    return null;
  end if;

  select cu.contractor_id into v_contractor_id
    from public.contractor_users cu
   where cu.organization_id = v_organization_id
     and cu.user_id = v_user_id
   order by cu.created_at, cu.id
   limit 1;
  return v_contractor_id;
end;
$$;

comment on function public.app_session_bound_contractor_id() is
  'Resolves the contractor mapping for the user and selected organization inside the server-side session identified by app.session_token_hash; null when no valid session binding or mapping exists. Never trusts caller-asserted contractor context and deliberately applies no lifecycle filter.';

revoke execute on function public.app_session_bound_contractor_id() from public;
grant execute on function public.app_session_bound_contractor_id() to lpos_runtime_anonymous, lpos_runtime_management, lpos_runtime_contractor, lpos_runtime_system;

insert into public.runtime_security_definer_function_policy(
  function_identity, allow_runtime_execute,
  allow_management_execute, allow_contractor_execute, allow_system_execute, allow_anonymous_execute,
  rationale, migration_version
) values (
  'public.app_session_bound_contractor_id()', true,
  true, true, true, true,
  'session-binding contractor resolution reads only the caller own asserted token hash against the server-side session and contractor-mapping tables and accepts no steering parameters; exposure of the own-binding oracle is the authentication secret itself',
  '0310'
)
on conflict(function_identity) do update set
  allow_runtime_execute=excluded.allow_runtime_execute,
  allow_management_execute=excluded.allow_management_execute,
  allow_contractor_execute=excluded.allow_contractor_execute,
  allow_system_execute=excluded.allow_system_execute,
  allow_anonymous_execute=excluded.allow_anonymous_execute,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

create or replace function public.contractor_visible_approval_decisions()
returns table(
  id uuid,
  subject_type text,
  subject_id uuid,
  approval_scope text,
  event_type text,
  decision_reason text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  with bound as (
    select public.app_session_bound_organization_id() as organization_id,
           public.app_session_bound_user_id() as user_id,
           public.app_session_bound_contractor_id() as contractor_id
  )
  select ae.id,
         ae.subject_type,
         ae.subject_id,
         ae.approval_scope,
         ae.event_type,
         ae.decision_reason,
         ae.created_at
    from public.approval_events ae
    cross join bound
   where bound.organization_id is not null
     and bound.user_id is not null
     and bound.contractor_id is not null
     and ae.organization_id = bound.organization_id
     and ae.approval_scope in ('evidence','legal','pricing')
     and ae.event_type in ('approved','rejected','verified','corrected')
     and ae.decision_reason is not null
     and (
       (ae.subject_type = 'evidence_reference' and exists(
         select 1 from public.evidence_references er
          where er.id = ae.subject_id and er.organization_id = ae.organization_id
            and er.contractor_id = bound.contractor_id))
       or (ae.subject_type = 'service_election' and exists(
         select 1 from public.contractor_service_elections e
          where e.id = ae.subject_id and e.organization_id = ae.organization_id
            and e.contractor_id = bound.contractor_id))
       or (ae.subject_type = 'charge_event' and exists(
         select 1 from public.ancillary_service_charge_events ce
          where ce.id = ae.subject_id and ce.organization_id = ae.organization_id
            and ce.contractor_id = bound.contractor_id))
       or (ae.subject_type = 'insurance_coverage' and exists(
         select 1 from public.ancillary_insurance_coverage_details ic
          where ic.id = ae.subject_id and ic.organization_id = ae.organization_id
            and ic.contractor_id = bound.contractor_id))
       or (ae.subject_type = 'maintenance_order' and exists(
         select 1 from public.maintenance_service_orders mo
          where mo.id = ae.subject_id and mo.organization_id = ae.organization_id
            and mo.contractor_id = bound.contractor_id))
       or (ae.subject_type = 'rental_assignment' and exists(
         select 1 from public.rental_equipment_assignments ra
          where ra.id = ae.subject_id and ra.organization_id = ae.organization_id
            and ra.contractor_id = bound.contractor_id))
     )
   order by ae.created_at desc
$$;

revoke execute on function public.contractor_visible_approval_decisions() from public;
revoke execute on function public.contractor_visible_approval_decisions() from lpos_runtime_anonymous, lpos_runtime_management, lpos_runtime_system;
grant execute on function public.contractor_visible_approval_decisions() to lpos_runtime_contractor;

insert into public.runtime_security_definer_function_policy(
  function_identity, allow_runtime_execute, allow_management_execute, allow_contractor_execute,
  allow_system_execute, allow_anonymous_execute, rationale, migration_version
) values (
  'public.contractor_visible_approval_decisions()', false, false, true, false, false,
  'REAL-005 decision-reason egress repair: contractor-only governed mediation for the contractor-visible decision record — organization, user, and contractor identity are derived exclusively from the server-side session binding, never caller-asserted GUCs or parameters; management reach is direct-table and needs no mediation',
  '0310'
) on conflict (function_identity) do update set
  allow_runtime_execute=excluded.allow_runtime_execute,
  allow_management_execute=excluded.allow_management_execute,
  allow_contractor_execute=excluded.allow_contractor_execute,
  allow_system_execute=excluded.allow_system_execute,
  allow_anonymous_execute=excluded.allow_anonymous_execute,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

-- Migration-internal catalog validation: exact lane posture, definer posture, and absence
-- of the mutable-GUC readers in the converted body. The string validation is deliberately
-- structural rather than semantic because the security boundary must be legible in catalog
-- evidence as well as execution atoms.
do $$
declare
  v_body text;
begin
  if not has_function_privilege('lpos_runtime_contractor','public.contractor_visible_approval_decisions()','EXECUTE') then
    raise exception 'contractor lane must hold execute on the decision-reason egress mediation';
  end if;
  if exists(
    select 1
      from (values ('lpos_runtime_anonymous'),('lpos_runtime_management'),('lpos_runtime_system')) lanes(role_name)
     where has_function_privilege(lanes.role_name,'public.contractor_visible_approval_decisions()','EXECUTE')
  ) then
    raise exception 'decision-reason egress mediation must be contractor-only — other lanes read approval_events directly or not at all';
  end if;
  if (select prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace
       where n.nspname='public' and p.proname='contractor_visible_approval_decisions') is not true then
    raise exception 'the egress mediation must be security definer — contractor lane has no direct approval_events reach';
  end if;
  if (select prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace
       where n.nspname='public' and p.proname='app_session_bound_contractor_id') is not true then
    raise exception 'the contractor session-binding helper must be security definer so runtime lanes cannot read auth_sessions or contractor_users directly';
  end if;

  select pg_get_functiondef(p.oid) into v_body
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where n.nspname='public' and p.proname='contractor_visible_approval_decisions';
  if v_body is null then
    raise exception 'decision-reason egress mediation missing after conversion';
  end if;
  if position('app_current_organization_id()' in v_body) <> 0
     or position('app_current_contractor_id()' in v_body) <> 0 then
    raise exception 'decision-reason egress conversion incomplete: mutable GUC reader remains in the function body';
  end if;
  if position('app_session_bound_organization_id()' in v_body) = 0
     or position('app_session_bound_user_id()' in v_body) = 0
     or position('app_session_bound_contractor_id()' in v_body) = 0 then
    raise exception 'decision-reason egress conversion incomplete: all three session-bound identity helpers must be present';
  end if;
end;
$$;
