-- 0321_legal_workflow_session_binding.sql
--
-- Direct-write session-binding tranche B: legal workflow event/evidence lineage.
--
-- Execution-proven defect (lane-evidence/cto/audit-direct-write-probe-2027-01-02.md,
-- probe 4b): legal_workflow_events accepted a victim-org/victim-user forged row from a
-- valid org-A management session because the legal_management_all policy created at
-- db/migrations/0106_legal_workflow_foundation.sql:467,473 compared organization_id with
-- the mutable caller-asserted app_current_organization_id() GUC. The probe returned the
-- forged row bytes in-transaction. The same legal_management_all genus covers the lineage
-- family, so closing only the append-only event plane would leave the lineage the events
-- reference corruptible through the same mutable boundary.
--
-- Repair shape, copying the 0307/0308 texture exactly: the system arm remains first and
-- unchanged because lane containment is the system boundary and forced RLS also applies
-- inside migration-owner SECURITY DEFINER ceremony writes; the management request lane is
-- rebound to public.app_session_bound_organization_id(), which resolves only the caller's
-- own server-side auth_sessions binding through app.session_token_hash and accepts no
-- steering parameters. Mutable GUCs remain application consistency context only, never
-- the security boundary.
--
-- Event attribution: byte census before binding (production tree, 2027-01-02):
--   * lib/actions/legal-workflow.ts:47,186,276 direct management-lane workflow-event
--     inserts carry actor_type='management' and actor_user_id=context.session.userId.
--   * lib/legal-workflow/signature-service.ts:221 carries the same management/session-user
--     shape; :283 and :437 are management signing completion/intent paths in management
--     lanes, while contractor signing births are SECURITY DEFINER mediated (0224/0302)
--     and therefore reach the table through the unchanged system arm.
--   * lib/legal-workflow/lifecycle-operations.ts:192,243 carry management reviewer/user
--     attribution from the authenticated session; :55 carries semantic actor types
--     management/system with null actor_user_id for envelope terminal cascades.
--   * lib/legal-workflow/persistence.ts:203,227 are lawful system-authored resolution
--     events. In direct management request lanes they carry actor_type='system' and
--     either null or the same session user in actor_user_id; in governed/system execution
--     they pass through the system arm. Null actor and actor_type='system' therefore must
--     remain lawful, while victim-user impersonation must not.
-- Post-census corrective record (same PR, integration verification): the census correctly
-- identified the management signing paths but the byte check on actor_user_id population was
-- incomplete — signature-service recordPackageIntent/finalize completion events and
-- lifecycle-operations markEnvelopeTerminal wrote actor_type='management' events with no
-- actor_user_id at all, so this policy correctly refused the production countersign/cancel
-- ceremonies in fresh-chain validation. The repair landed in the honest direction: the
-- production paths now populate actor_user_id from the authenticated session (improving
-- audit attribution evidence quality), not the policy weakened.
-- Consequently the management direct insert arm permits only semantic management/system
-- event classes, binds every non-null actor_user_id to public.app_session_bound_user_id(),
-- and additionally requires actor_user_id to be present and session-bound whenever
-- actor_type='management'. This is stronger than the minimum victim-user atom but is
-- exactly supported by the production byte census; no lawful production path is removed.
--
-- Paired lineage conversion: legal_workflow_definitions, legal_workflow_versions,
-- legal_workflow_instances, and legal_workflow_stage_instances share the same
-- legal_management_all policy origin (0106:460,470 arrays). Their management organization
-- comparisons are rebound in both USING and WITH CHECK. Contractor read policies are not
-- altered in this migration.
--
-- Grant-narrowing byte census and decisions:
--   * definitions: lib/legal-workflow/persistence.ts:23 inserts and :53 updates
--     current_version_id / upsert metadata. Direct production UPDATE is required;
--     no production DELETE is byte-located. management/system -> mutable_no_delete.
--   * versions: lib/legal-workflow/persistence.ts:44 inserts immutable versions; no
--     production UPDATE/DELETE is byte-located. management/system -> append_only.
--   * instances: lib/legal-workflow/persistence.ts:145 inserts with an ON CONFLICT DO
--     UPDATE production upsert. Direct production UPDATE is required; no production
--     DELETE is byte-located. management/system -> mutable_no_delete.
--   * stage instances: lib/legal-workflow/persistence.ts:156 inserts with ON CONFLICT DO
--     NOTHING; no production UPDATE/DELETE is byte-located. management/system -> append_only.
--   * contractor/anonymous instances/stages were already read_only after 0224 and remain
--     so because portal reads are production-required. contractor/anonymous definitions/
--     versions have no byte-located production direct read/write path and no contractor
--     RLS read arm; they are narrowed from legacy_mutable privilege-drift residue to
--     no_access. legal_workflow_events privilege rows are already append_only for
--     management/system and read_only for contractor/anonymous; no event grant change is
--     required or made.
--
-- Bounded residual: a valid management caller can still append self-attributed workflow
-- noise and semantically system-labeled null-actor resolution noise inside its own tenant
-- where direct writes remain product-legitimate. It cannot cross tenant, impersonate a
-- victim user, or use contractor/anonymous event attribution through the direct management
-- plane. The unchanged system arm remains the controlled-system/definer boundary.

-- ---------- append-only event/evidence plane ----------
drop policy if exists legal_management_all on legal_workflow_events;
create policy legal_management_all on legal_workflow_events
  using (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
      and actor_type in ('management','system')
      and (
        actor_user_id is null
        or actor_user_id = public.app_session_bound_user_id()
      )
      and (
        actor_type <> 'management'
        or actor_user_id = public.app_session_bound_user_id()
      )
    )
  );

-- ---------- paired lineage tenant conversion ----------
drop policy if exists legal_management_all on legal_workflow_definitions;
create policy legal_management_all on legal_workflow_definitions
  using (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  );

drop policy if exists legal_management_all on legal_workflow_versions;
create policy legal_management_all on legal_workflow_versions
  using (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  );

drop policy if exists legal_management_all on legal_workflow_instances;
create policy legal_management_all on legal_workflow_instances
  using (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  );

drop policy if exists legal_management_all on legal_workflow_stage_instances;
create policy legal_management_all on legal_workflow_stage_instances
  using (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    app_actor_type() = 'system'
    or (
      app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  );

comment on table legal_workflow_events is
  'Append-only legal workflow evidence. 0321 direct-write session binding: management tenant visibility/writes derive from the server-side session organization, non-null actor_user_id is session-bound, management actor events require the session user, and only management/system semantic event classes are direct-management writable. The system arm remains unchanged for controlled-system and governed-definer ceremony writes.';

-- ---------- privilege narrowing justified by the production byte census ----------
update public.runtime_table_privilege_policy
   set privilege_mode='mutable_no_delete',
       rationale=rationale||'; narrowed by 0321: legal workflow definition direct insert/update is production-required but no production delete is byte-located',
       migration_version='0321'
 where table_name='legal_workflow_definitions'
   and actor_class in ('management','system');

update public.runtime_table_privilege_policy
   set privilege_mode='append_only',
       rationale=rationale||'; narrowed by 0321: legal workflow versions require direct select/insert only; no production update/delete is byte-located',
       migration_version='0321'
 where table_name='legal_workflow_versions'
   and actor_class in ('management','system');

update public.runtime_table_privilege_policy
   set privilege_mode='mutable_no_delete',
       rationale=rationale||'; narrowed by 0321: legal workflow instance upsert requires direct insert/update but no production delete is byte-located',
       migration_version='0321'
 where table_name='legal_workflow_instances'
   and actor_class in ('management','system');

update public.runtime_table_privilege_policy
   set privilege_mode='append_only',
       rationale=rationale||'; narrowed by 0321: legal workflow stage instances require direct select/insert only; no production update/delete is byte-located',
       migration_version='0321'
 where table_name='legal_workflow_stage_instances'
   and actor_class in ('management','system');

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale=rationale||'; narrowed by 0321: no byte-located contractor/anonymous production direct access to workflow definition/version configuration exists',
       migration_version='0321'
 where table_name in ('legal_workflow_definitions','legal_workflow_versions')
   and actor_class in ('contractor','anonymous');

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

-- Migration-internal catalog validation: every rebound policy must use the session-bound
-- organization helper, none may retain the mutable organization GUC, and the event WITH
-- CHECK must carry the session-bound user attribution clause.
do $$
declare
  table_row record;
  v_using text;
  v_check text;
begin
  for table_row in
    select * from (values
      ('legal_workflow_events'),
      ('legal_workflow_definitions'),
      ('legal_workflow_versions'),
      ('legal_workflow_instances'),
      ('legal_workflow_stage_instances')
    ) tables(table_name)
  loop
    select pg_get_expr(polqual, polrelid), pg_get_expr(polwithcheck, polrelid)
      into v_using, v_check
      from pg_policy
     where polname='legal_management_all'
       and polrelid=format('public.%s', table_row.table_name)::regclass;

    if v_using is null or v_check is null then
      raise exception 'legal_management_all missing on % after 0321', table_row.table_name;
    end if;
    if v_using not like '%app_session_bound_organization_id%'
       or v_check not like '%app_session_bound_organization_id%' then
      raise exception 'legal_management_all on % is not session-bound after 0321', table_row.table_name;
    end if;
    if v_using like '%app_current_organization_id%'
       or v_check like '%app_current_organization_id%' then
      raise exception 'legal_management_all on % still reads the mutable organization GUC after 0321', table_row.table_name;
    end if;
    if table_row.table_name='legal_workflow_events'
       and v_check not like '%app_session_bound_user_id%' then
      raise exception 'legal_workflow_events WITH CHECK is not actor-session-bound after 0321';
    end if;
  end loop;

  if not exists(select 1 from runtime_table_privilege_policy where table_name='legal_workflow_definitions' and actor_class='management' and privilege_mode='mutable_no_delete')
     or not exists(select 1 from runtime_table_privilege_policy where table_name='legal_workflow_versions' and actor_class='management' and privilege_mode='append_only')
     or not exists(select 1 from runtime_table_privilege_policy where table_name='legal_workflow_instances' and actor_class='management' and privilege_mode='mutable_no_delete')
     or not exists(select 1 from runtime_table_privilege_policy where table_name='legal_workflow_stage_instances' and actor_class='management' and privilege_mode='append_only')
     or not exists(select 1 from runtime_table_privilege_policy where table_name='legal_workflow_definitions' and actor_class='contractor' and privilege_mode='no_access')
     or not exists(select 1 from runtime_table_privilege_policy where table_name='legal_workflow_versions' and actor_class='anonymous' and privilege_mode='no_access') then
    raise exception '0321 legal workflow privilege narrowing registry posture is incomplete';
  end if;
end;
$$;
