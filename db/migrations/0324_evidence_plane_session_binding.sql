-- 0324_evidence_plane_session_binding.sql
--
-- Direct-write session-binding tranche F01: evidence-forgery control plane.
--
-- Authority: lane-evidence/cto/fleet-mutable-org-tranche-program-2027-01-02.md.
-- This migration converts exactly the nine mutable-org policy instances / eight mutable
-- WITH CHECK expressions censused for evidence_references, document_objects,
-- document_scan_events, integration_ingestion_receipts, status_transition_shadow_events,
-- management_decision_events, governance_control_events, and workflow_events.
--
-- evidence_references is the known paired residual of the execution-proven 0320 genus:
-- validate_controlled_actor_identity() and validate_evidence_reference() were converted
-- there, while this tenant/actor policy intentionally remained mutable. The trigger is
-- therefore not re-split or re-converted here; only the policy boundary is rebound.
--
-- Repair texture copied from 0320/0321/0322: the system arm remains exactly
-- app_actor_type() = 'system' because lane containment is the system boundary. Management
-- and contractor request-lane organization identity derives only from the server-side
-- auth_sessions binding resolved by public.app_session_bound_organization_id(); contractor
-- identity derives only from public.app_session_bound_contractor_id(). Mutable GUCs remain
-- compatibility context, never security identity evidence. Broad negative actor
-- enumerations are not preserved: anonymous is not a hidden non-contractor principal.
--
-- Event-attribution byte census before binding (production tree, canon tip df53e7f98):
--   * lib/actions/decisions.ts:40 inserts management_decision_events with
--     context.session.userId in the direct management lane;
--   * lib/actions/governance.ts:86 inserts governance_control_events with
--     context.session.userId in the direct management lane;
--   * lib/actions/governance.ts:172,206, lib/actions/launch-gates.ts:78, and
--     lib/integrations/datatruck-import.ts:125,589 insert workflow_events with the acting
--     user supplied by the management request/integration ceremony. Nullable actor_user_id
--     remains lawful for controlled-system/machine-authored rows through the system arm,
--     but a direct management row that names a user must name the session user. No
--     contractor direct workflow-event production write is byte-located.
-- The same nullable-or-session-user shape is therefore used for the three append-only
-- actor-carrying event planes. It refuses victim-user impersonation without inventing a
-- system-lane session requirement.
--
-- Grant-narrowing byte census and decisions:
--   * evidence_references: management and contractor direct inserts are production-required
--     (lib/actions/ancillary.ts:228/484, lib/actions/financing-elections.ts:83,
--     lib/actions/settlements.ts:637, lib/integrations/datatruck-import.ts:372). Rows are
--     immutable; management/contractor/system remain append_only. No anonymous production
--     direct path is byte-located: anonymous -> no_access.
--   * document_objects: production management lanes insert upload/generated artifact rows
--     (lib/documents/upload.ts:113, lib/actions/legal-workflow.ts:506,
--     lib/actions/escrow.ts:429/517, lib/contracts/generation.ts:311) and update immutable
--     execution state (lib/legal-workflow/lifecycle-operations.ts:241). No production DELETE
--     is byte-located: management/system -> mutable_no_delete. Contractor portal reads are
--     production-required (app/portal/page.tsx:65) but no contractor direct write is
--     byte-located: contractor -> read_only. anonymous -> no_access.
--   * document_scan_events: management/system append scan evidence through
--     lib/documents/upload.ts:134 and lib/actions/legal-workflow.ts:511; rows are immutable.
--     No contractor/anonymous direct production read/write is byte-located and the RLS
--     policy exposes no contractor arm: contractor/anonymous -> no_access.
--   * integration_ingestion_receipts: adapter receipt writes are immutable
--     (lib/integrations/ingestion-ledger.ts:116). management/system remain append_only,
--     contractor remains the 0260 read ceiling, and anonymous is narrowed to no_access.
--   * status_transition_shadow_events: invoker guard execution requires management,
--     contractor, and system append-only insert capability for diagnostic measurement.
--     Those rows therefore remain append_only; anonymous is narrowed to no_access as the
--     converted positive actor enumeration no longer admits anonymous writes.
--   * management_decision_events, governance_control_events, workflow_events: immutable
--     management/system evidence remains append_only. No contractor/anonymous direct write
--     is byte-located. workflow_events contractor remains read_only because its policy has
--     a contractor-lineage read arm; the other two internal evidence planes are no_access
--     for contractor/anonymous.
--
-- Bounded residual: a valid management or contractor caller can still write self-attributed
-- rows inside its own tenant where direct writes remain product-legitimate. It cannot cross
-- tenant, use a victim contractor lineage, or name a victim user in the actor-carrying
-- direct-management event planes. The unchanged system arm remains controlled-system and
-- migration/definer machinery.

-- ---------- evidence_references: paired 0320 residual ----------
drop policy if exists evidence_references_actor_isolation on evidence_references;
create policy evidence_references_actor_isolation on evidence_references
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
    or (
      public.app_actor_type() = 'contractor'
      and organization_id = public.app_session_bound_organization_id()
      and contractor_id = public.app_session_bound_contractor_id()
    )
  )
  with check (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
    or (
      public.app_actor_type() = 'contractor'
      and organization_id = public.app_session_bound_organization_id()
      and contractor_id = public.app_session_bound_contractor_id()
    )
  );

-- ---------- document evidence/provenance plane ----------
drop policy if exists document_objects_tenant_contractor_isolation on document_objects;
create policy document_objects_tenant_contractor_isolation on document_objects
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
    or (
      public.app_actor_type() = 'contractor'
      and organization_id = public.app_session_bound_organization_id()
      and contractor_id = public.app_session_bound_contractor_id()
      and contractor_visible
    )
  )
  with check (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  );

drop policy if exists document_scan_events_management_tenant on document_scan_events;
create policy document_scan_events_management_tenant on document_scan_events
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  );

-- ---------- integration extraction receipt evidence ----------
drop policy if exists integration_ingestion_receipts_tenant_isolation on integration_ingestion_receipts;
create policy integration_ingestion_receipts_tenant_isolation on integration_ingestion_receipts
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() in ('management','contractor')
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  );

-- ---------- nullable diagnostic shadow measurement sink ----------
drop policy if exists status_transition_shadow_events_insert on public.status_transition_shadow_events;
create policy status_transition_shadow_events_insert
  on public.status_transition_shadow_events
  for insert
  with check (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() in ('management','contractor')
      and organization_id is not null
      and organization_id = public.app_session_bound_organization_id()
    )
  );

drop policy if exists status_transition_shadow_events_read on public.status_transition_shadow_events;
create policy status_transition_shadow_events_read
  on public.status_transition_shadow_events
  for select
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
    or (
      public.app_actor_type() = 'contractor'
      and organization_id = public.app_session_bound_organization_id()
      and contractor_id is not null
      and contractor_id = public.app_session_bound_contractor_id()
    )
  );

-- ---------- append-only management/governance/workflow evidence ----------
drop policy if exists tenant_management_isolation on management_decision_events;
create policy tenant_management_isolation on management_decision_events
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
      and (
        actor_user_id is null
        or actor_user_id = public.app_session_bound_user_id()
      )
    )
  );

drop policy if exists tenant_isolation on governance_control_events;
create policy tenant_isolation on governance_control_events
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
  )
  with check (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
      and (
        actor_user_id is null
        or actor_user_id = public.app_session_bound_user_id()
      )
    )
  );

drop policy if exists workflow_events_tenant_contractor_isolation on workflow_events;
create policy workflow_events_tenant_contractor_isolation on workflow_events
  using (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
    )
    or (
      public.app_actor_type() = 'contractor'
      and organization_id = public.app_session_bound_organization_id()
      and exists(
        select 1 from workflow_instances wi
        where wi.id = workflow_events.workflow_instance_id
          and wi.organization_id = workflow_events.organization_id
          and wi.contractor_id = public.app_session_bound_contractor_id()
      )
    )
  )
  with check (
    public.app_actor_type() = 'system'
    or (
      public.app_actor_type() = 'management'
      and organization_id = public.app_session_bound_organization_id()
      and (
        actor_user_id is null
        or actor_user_id = public.app_session_bound_user_id()
      )
    )
  );

comment on table evidence_references is
  'Typed evidence references. 0324 tranche-F01 session binding: tenant and contractor policy identity derives from server-side auth_sessions binding; the 0320 controlled actor trigger remains the submitter identity control. System arm unchanged.';
comment on table document_objects is
  'Document object evidence/provenance. 0324 tranche-F01 session binding: management tenant writes and management/contractor visibility derive from server-side session binding; contractor direct writes are outside the production byte census and are not in the write arm. System arm unchanged.';
comment on table status_transition_shadow_events is
  'Diagnostic transition-guard measurement sink, not authoritative lifecycle evidence. 0324 tranche-F01 session binding: tenant-bearing rows are visible/insertable only in the session-bound tenant lane; null-organization rows remain system-only diagnostic/bootstrap texture.';

-- ---------- privilege narrowing justified by the production byte census ----------
update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale=rationale||'; narrowed by 0324: no byte-located anonymous production direct evidence-reference access exists',
       migration_version='0324'
 where table_name='evidence_references'
   and actor_class='anonymous';

update public.runtime_table_privilege_policy
   set privilege_mode='mutable_no_delete',
       rationale=rationale||'; narrowed by 0324: document object insert/update is production-required for upload/scan/execution evidence but no production delete is byte-located',
       migration_version='0324'
 where table_name='document_objects'
   and actor_class in ('management','system');

update public.runtime_table_privilege_policy
   set privilege_mode='read_only',
       rationale=rationale||'; narrowed by 0324: contractor portal document visibility is production-required but no contractor direct document write is byte-located',
       migration_version='0324'
 where table_name='document_objects'
   and actor_class='contractor';

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale=rationale||'; narrowed by 0324: no byte-located anonymous production direct document access exists',
       migration_version='0324'
 where table_name='document_objects'
   and actor_class='anonymous';

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale=rationale||'; narrowed by 0324: no byte-located contractor/anonymous production direct scan-event access exists and the RLS plane is management/system only',
       migration_version='0324'
 where table_name='document_scan_events'
   and actor_class in ('contractor','anonymous');

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale=rationale||'; narrowed by 0324: anonymous receipt visibility was inventory residue; no byte-located anonymous production receipt access exists',
       migration_version='0324'
 where table_name='integration_ingestion_receipts'
   and actor_class='anonymous';

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale=rationale||'; narrowed by 0324: positive actor enumeration no longer admits anonymous diagnostic shadow writes; request-lane measurement is management/contractor only',
       migration_version='0324'
 where table_name='status_transition_shadow_events'
   and actor_class='anonymous';

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale=rationale||'; narrowed by 0324: no byte-located contractor/anonymous production access to internal decision/governance evidence exists',
       migration_version='0324'
 where table_name in ('management_decision_events','governance_control_events')
   and actor_class in ('contractor','anonymous');

update public.runtime_table_privilege_policy
   set privilege_mode='read_only',
       rationale=rationale||'; narrowed by 0324: no byte-located contractor production direct workflow-event write exists; contractor-lineage read visibility remains the ceiling',
       migration_version='0324'
 where table_name='workflow_events'
   and actor_class='contractor';

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale=rationale||'; narrowed by 0324: no byte-located anonymous production direct workflow-event access exists',
       migration_version='0324'
 where table_name='workflow_events'
   and actor_class='anonymous';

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

-- Migration-internal catalog validation: all nine converted policy instances must use
-- session-bound organization identity where tenant-bearing rows are concerned; none may
-- retain mutable organization/contractor/user GUC readers; actor-carrying management event
-- WITH CHECK expressions must carry session-bound user attribution; and the registry
-- narrowing above must be present after atomic privilege realignment.
do $$
declare
  policy_row record;
  v_using text;
  v_check text;
begin
  for policy_row in
    select * from (values
      ('evidence_references','evidence_references_actor_isolation',true),
      ('document_objects','document_objects_tenant_contractor_isolation',true),
      ('document_scan_events','document_scan_events_management_tenant',true),
      ('integration_ingestion_receipts','integration_ingestion_receipts_tenant_isolation',true),
      ('status_transition_shadow_events','status_transition_shadow_events_insert',true),
      ('status_transition_shadow_events','status_transition_shadow_events_read',false),
      ('management_decision_events','tenant_management_isolation',true),
      ('governance_control_events','tenant_isolation',true),
      ('workflow_events','workflow_events_tenant_contractor_isolation',true)
    ) policies(table_name,policy_name,has_check)
  loop
    select pg_get_expr(polqual, polrelid), pg_get_expr(polwithcheck, polrelid)
      into v_using, v_check
      from pg_policy
     where polname=policy_row.policy_name
       and polrelid=format('public.%s', policy_row.table_name)::regclass;

    if v_using is null and policy_row.policy_name <> 'status_transition_shadow_events_insert' then
      raise exception '% missing on % after 0324', policy_row.policy_name, policy_row.table_name;
    end if;
    if policy_row.has_check and v_check is null then
      raise exception '% WITH CHECK missing on % after 0324', policy_row.policy_name, policy_row.table_name;
    end if;
    -- INSERT-only policies carry no USING expression in pg_policy; their WITH CHECK is
    -- the entire catalog expression to validate. All other converted policies have USING.
    if (v_using is not null and v_using not like '%app_session_bound_organization_id%')
       or (v_using is null and coalesce(v_check,'') not like '%app_session_bound_organization_id%')
       or (policy_row.has_check and v_check not like '%app_session_bound_organization_id%') then
      raise exception '% on % is not organization-session-bound after 0324', policy_row.policy_name, policy_row.table_name;
    end if;
    if coalesce(v_using,'') like '%app_current_organization_id%'
       or coalesce(v_using,'') like '%app_current_contractor_id%'
       or coalesce(v_using,'') like '%app_current_user_id%'
       or coalesce(v_check,'') like '%app_current_organization_id%'
       or coalesce(v_check,'') like '%app_current_contractor_id%'
       or coalesce(v_check,'') like '%app_current_user_id%' then
      raise exception '% on % still reads mutable identity GUCs after 0324', policy_row.policy_name, policy_row.table_name;
    end if;
    if (v_using is not null and (v_using not like '%app_actor_type%' or v_using not like '%system%'))
       or (v_using is null and (coalesce(v_check,'') not like '%app_actor_type%' or coalesce(v_check,'') not like '%system%')) then
      raise exception '% on % does not preserve the system arm after 0324', policy_row.policy_name, policy_row.table_name;
    end if;
    if policy_row.table_name in ('management_decision_events','governance_control_events','workflow_events')
       and v_check not like '%app_session_bound_user_id%' then
      raise exception '% WITH CHECK is not actor-session-bound after 0324', policy_row.table_name;
    end if;
  end loop;

  if not exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
                where n.nspname='public' and p.proname='validate_controlled_actor_identity'
                  and pg_get_functiondef(p.oid) like '%app_session_bound_user_id%'
                  and pg_get_functiondef(p.oid) not like '%app_current_user_id%') then
    raise exception '0320 controlled evidence actor trigger is not session-bound before/after 0324';
  end if;

  if exists(select 1 from runtime_table_privilege_policy where table_name='evidence_references' and actor_class='anonymous' and privilege_mode<>'no_access')
     or exists(select 1 from runtime_table_privilege_policy where table_name='document_objects' and actor_class='anonymous' and privilege_mode<>'no_access')
     or exists(select 1 from runtime_table_privilege_policy where table_name='document_scan_events' and actor_class in ('contractor','anonymous') and privilege_mode<>'no_access')
     or exists(select 1 from runtime_table_privilege_policy where table_name='integration_ingestion_receipts' and actor_class='anonymous' and privilege_mode<>'no_access')
     or exists(select 1 from runtime_table_privilege_policy where table_name='status_transition_shadow_events' and actor_class='anonymous' and privilege_mode<>'no_access')
     or exists(select 1 from runtime_table_privilege_policy where table_name in ('management_decision_events','governance_control_events') and actor_class in ('contractor','anonymous') and privilege_mode<>'no_access')
     or exists(select 1 from runtime_table_privilege_policy where table_name='workflow_events' and actor_class='anonymous' and privilege_mode<>'no_access') then
    raise exception '0324 no_access privilege narrowing registry posture is incomplete';
  end if;
  if not exists(select 1 from runtime_table_privilege_policy where table_name='document_objects' and actor_class='management' and privilege_mode='mutable_no_delete')
     or not exists(select 1 from runtime_table_privilege_policy where table_name='document_objects' and actor_class='system' and privilege_mode='mutable_no_delete')
     or not exists(select 1 from runtime_table_privilege_policy where table_name='document_objects' and actor_class='contractor' and privilege_mode='read_only')
     or not exists(select 1 from runtime_table_privilege_policy where table_name='workflow_events' and actor_class='contractor' and privilege_mode='read_only') then
    raise exception '0324 mutable/read-only privilege narrowing registry posture is incomplete';
  end if;
end;
$$;
