-- 0312_protected_floor_contractor_dispute_initiation.sql
--
-- Documented-rights reconstruction (closed PR206, reconstructed against the wave-2B
-- session-binding canon): the contractor initiation write-path for protected-floor
-- deferral disputes.
--
-- The documented-rights divergence remains the same genus the fleet adjudicated in
-- PR206: the contract corpus documents dispute machinery; the floor-deferral species
-- was machinery-complete (trigger-enforced lifecycle, terminality, freeze walls — all
-- byte-preserved here, and this migration touches none of it) with zero protected-
-- population invocation paths. The original closed PR206 opened that path through a
-- direct contractor INSERT grant plus a GUC-bound row-security policy. That shape is
-- not carried forward: wave-2B adjudicated caller-asserted organization/user GUCs as
-- injection-depth steering texture, and 0298..0303 converted governed write planes to
-- server-side session binding. Reopening the direct-table plane would recreate the
-- pivot genus even though the policy shape itself was precise.
--
-- The reconstructed path is therefore a governed security-definer mediation, not a
-- direct-table grant. Organization, user, and contractor identity are derived from
-- the server-side session binding and the active contractor_users mapping — never
-- from caller-asserted parameters. The transaction GUCs are still compared as
-- belt-and-suspenders request-texture validation because production reaches this
-- function through withDbContext; they carry no authority. The mediation writes only
-- initiation-shape rows (disputed_frozen, determination_outcome null) and only for a
-- deferral owned by the session-derived contractor. Final determination remains
-- exclusively management/system. The lifecycle validation trigger continues to
-- enforce transition validity independently of the invocation path; the lineage check
-- continues to bind contractor_id to the deferral's own contractor; append-only
-- enforcement is untouched. runtime_table_privilege_policy remains read_only for the
-- contractor lane: no direct INSERT privilege is opened.
--
-- Audit-plane discharge is atomic with the write: a successful first initiation also
-- inserts settlement.floor_deferral_dispute_initiated through audit_insert_scoped,
-- whose own wave-2B conversion derives actor attribution from the session. Idempotent
-- re-initiation returns the existing event without writing a duplicate dispute event
-- or duplicate audit row.
--
-- Honest genus carry-forward, not a new control claim: consistent with the management
-- path and the closed PR206 wiring, the dispute evidence row is written with
-- synthetic=true. That never-discriminating-flag genus was already registered in the
-- PR206 review as estate-wide replication; this reconstruction does not adjudicate or
-- widen it. The mediation otherwise preserves the original event shape exactly.

create or replace function public.settlement_floor_deferral_dispute_initiate_scoped(
  p_deferral_id uuid,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor text := public.app_session_actor_type();
  v_organization_id uuid;
  v_user_id uuid;
  v_contractor_id uuid;
  v_contractor_count integer;
  v_contractor_status text;
  v_deferral_contractor_id uuid;
  v_current_status text;
  v_source_reference text;
  v_event_id uuid;
begin
  if v_actor is distinct from 'contractor' then
    raise exception 'protected-floor dispute initiation requires a contractor database actor';
  end if;

  v_organization_id := public.app_session_bound_organization_id();
  v_user_id := public.app_session_bound_user_id();
  if v_organization_id is null or v_user_id is null then
    raise exception 'protected-floor dispute initiation requires a session-bound contractor context';
  end if;

  -- Belt-and-suspenders request-texture validation only. These GUC comparisons catch
  -- application context bugs; the authoritative identities above are session-derived.
  if nullif(current_setting('app.organization_id', true), '') is distinct from v_organization_id::text then
    raise exception 'protected-floor dispute initiation organization context does not match the session-bound organization';
  end if;
  if nullif(current_setting('app.user_id', true), '') is distinct from v_user_id::text then
    raise exception 'protected-floor dispute initiation user context does not match the session-bound user';
  end if;

  -- uuid has no ordering aggregate; the text aggregate is only a deterministic carrier for
  -- a value that must already be unique by the count gate below. It is never a comparison key.
  select count(distinct contractor_mapping.contractor_id)::integer,
         min(contractor_mapping.contractor_id::text)::uuid
    into v_contractor_count, v_contractor_id
    from contractor_users contractor_mapping
    join users session_user_row on session_user_row.id = contractor_mapping.user_id
    join organization_memberships membership
      on membership.organization_id = contractor_mapping.organization_id
     and membership.user_id = contractor_mapping.user_id
    join user_roles contractor_role
      on contractor_role.organization_id = contractor_mapping.organization_id
     and contractor_role.user_id = contractor_mapping.user_id
     and contractor_role.role_code = 'contractor'
     and contractor_role.revoked_at is null
     and contractor_role.scope_type = 'organization'
     and (contractor_role.scope_id is null or contractor_role.scope_id = contractor_mapping.organization_id)
   where contractor_mapping.organization_id = v_organization_id
     and contractor_mapping.user_id = v_user_id
     and contractor_mapping.portal_status = 'active'
     and session_user_row.status = 'active'
     and membership.membership_status = 'active';

  if v_contractor_count is distinct from 1 then
    raise exception 'protected-floor dispute initiation requires exactly one active contractor mapping for the session-bound user';
  end if;

  if nullif(current_setting('app.contractor_id', true), '') is distinct from v_contractor_id::text then
    raise exception 'protected-floor dispute initiation contractor context does not match the session-derived contractor';
  end if;

  select contractor_row.status into v_contractor_status
    from contractors contractor_row
   where contractor_row.organization_id = v_organization_id
     and contractor_row.id = v_contractor_id;
  if v_contractor_status is null or v_contractor_status in ('terminated','suspended') then
    raise exception 'contractor record is not active for protected-floor dispute initiation';
  end if;

  if p_deferral_id is null then
    raise exception 'protected-floor dispute initiation target not found';
  end if;
  if nullif(btrim(coalesce(p_reason, '')), '') is null then
    raise exception 'protected-floor dispute transitions require a documented reason';
  end if;

  select deferral_row.contractor_id
    into v_deferral_contractor_id
    from settlement_floor_deferrals deferral_row
   where deferral_row.organization_id = v_organization_id
     and deferral_row.id = p_deferral_id;

  -- Uniform target refusal: missing and cross-identity references are indistinguishable.
  -- The contractor lane must not receive an existence oracle for another contractor's
  -- protected-floor deferral.
  if v_deferral_contractor_id is null or v_deferral_contractor_id is distinct from v_contractor_id then
    raise exception 'protected-floor dispute initiation target not found';
  end if;

  v_current_status := public.settlement_floor_deferral_current_dispute_status(v_organization_id, p_deferral_id);
  v_source_reference := 'dispute-transition-' || p_deferral_id::text || '-disputed_frozen';

  if v_current_status = 'finally_determined' then
    raise exception 'a finally determined protected-floor dispute is terminal';
  end if;

  if v_current_status = 'disputed_frozen' then
    select existing_event.id into v_event_id
      from settlement_floor_deferral_dispute_events existing_event
     where existing_event.organization_id = v_organization_id
       and existing_event.source_reference = v_source_reference
     limit 1;
    if v_event_id is not null then
      return v_event_id;
    end if;
    raise exception 'a frozen protected-floor dispute may transition only to final determination';
  end if;

  insert into settlement_floor_deferral_dispute_events(
    organization_id,contractor_id,settlement_floor_deferral_id,dispute_status,
    determination_outcome,reason,source_reference,synthetic
  ) values(
    v_organization_id,v_contractor_id,p_deferral_id,'disputed_frozen',
    null,p_reason,v_source_reference,true
  )
  returning id into v_event_id;

  perform public.audit_insert_scoped(
    v_organization_id,
    v_contractor_id,
    v_user_id,
    'settlement.floor_deferral_dispute_initiated',
    'settlement_floor_deferral',
    p_deferral_id,
    null,
    null,
    null,
    encode(digest(jsonb_build_object('reason', p_reason)::text, 'sha256'), 'hex'),
    null,
    null,
    'protected-floor-dispute-initiation-0312',
    null,
    null
  );

  return v_event_id;
end;
$$;

comment on function public.settlement_floor_deferral_dispute_initiate_scoped(uuid, text) is
  'Governed contractor protected-floor dispute initiation (0312 PR206 reconstruction): contractor-lane only; organization/user/contractor identity derived from the server-side session binding and active contractor mapping, never caller assertion. Writes initiation-shape lifecycle evidence only; final determination remains management/system-exclusive. Atomic scoped audit insertion; idempotent exact-key repeat.';

revoke execute on function public.settlement_floor_deferral_dispute_initiate_scoped(uuid, text) from public;
grant execute on function public.settlement_floor_deferral_dispute_initiate_scoped(uuid, text) to lpos_runtime_contractor;

insert into public.runtime_security_definer_function_policy(
  function_identity, allow_runtime_execute, allow_management_execute, allow_contractor_execute,
  allow_system_execute, allow_anonymous_execute, rationale, migration_version
) values (
  'public.settlement_floor_deferral_dispute_initiate_scoped(uuid, text)', false, false, true, false, false,
  'protected-floor contractor dispute initiation is a contractor-only governed mediation: session-derived identity and contractor mapping, initiation-shape write only, no direct-table contractor insert privilege; management/system retain their pre-existing direct lifecycle paths',
  '0312'
) on conflict(function_identity) do update set
  allow_runtime_execute=excluded.allow_runtime_execute,
  allow_management_execute=excluded.allow_management_execute,
  allow_contractor_execute=excluded.allow_contractor_execute,
  allow_system_execute=excluded.allow_system_execute,
  allow_anonymous_execute=excluded.allow_anonymous_execute,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

-- Migration-internal catalog validation: exactly the contractor lane holds execute, the
-- mediation really is security-definer, and no contractor direct INSERT privilege was opened.
do $$
begin
  if not has_function_privilege('lpos_runtime_contractor','public.settlement_floor_deferral_dispute_initiate_scoped(uuid, text)','EXECUTE') then
    raise exception 'contractor lane must hold execute on protected-floor dispute initiation mediation';
  end if;
  if exists(
    select 1
      from (values ('lpos_runtime_anonymous'),('lpos_runtime_management'),('lpos_runtime_system')) lanes(role_name)
     where has_function_privilege(lanes.role_name,'public.settlement_floor_deferral_dispute_initiate_scoped(uuid, text)','EXECUTE')
  ) then
    raise exception 'protected-floor dispute initiation mediation must be contractor-only';
  end if;
  if (select prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace
       where n.nspname='public' and p.proname='settlement_floor_deferral_dispute_initiate_scoped'
         and oidvectortypes(p.proargtypes)='uuid, text') is not true then
    raise exception 'protected-floor dispute initiation mediation must be security definer';
  end if;
  if exists(
    select 1
      from public.runtime_table_privilege_policy policy
     where policy.table_name='settlement_floor_deferral_dispute_events'
       and policy.actor_class='contractor'
       and policy.privilege_mode is distinct from 'read_only'
  ) then
    raise exception 'contractor direct-table privilege for protected-floor dispute events must remain read_only; the governed mediation is the only write path';
  end if;
end;
$$;
