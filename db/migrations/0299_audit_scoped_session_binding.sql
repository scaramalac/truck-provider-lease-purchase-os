-- 0299 — wave-2B tranche 1b: audit_insert_scoped session-binding conversion.
--
-- Findings repaired (CTO wave-2B composition adjudication 2026-12-31; arsen definer-pivot census
-- delta-733/735 classifies this surface Class B GUC-theater plus caller-asserted attribution):
--   * audit_insert_scoped validated the caller-asserted organization only against the
--     app.organization_id transaction GUC. At injection depth the attacker controls the GUC as
--     well, so the consistency check is theater: a bare request-lane connection can set matching
--     context and insert audit events into any tenant.
--   * p_actor_user_id was trusted verbatim — fully synthetic authorship on the estate's central
--     audit path: forged audit rows naming ANY user could be committed in victim tenants, the
--     same forge genus execution-proven against record_enforcement_flash (delta-738) on the
--     estate's highest-value evidence plane.
--
-- Conversion shape copies 0298 (itself copying the Class C reference auth_select_session_organization):
--   * perform public.app_validate_org_session_binding(p_organization_id) — the asserted
--     organization must match the server-side session binding; request lanes without a session
--     refuse. The GUC consistency checks are retained as belt-and-suspenders request-texture
--     validation (they catch app-layer context bugs independent of the security boundary).
--   * actor attribution is derived from the session binding (app_session_bound_user_id) and the
--     caller-asserted p_actor_user_id no longer governs the persisted actor. The parameter is
--     retained for signature stability (the 15-parameter identity is registry-pinned) but carries
--     no authority. Honest-attribution doctrine: the actor is who performed the action — the
--     session user; acting-on-behalf texture belongs in the event payload, never in attribution.
--
-- Actor-class policy is unchanged: the function already refuses every lane outside
-- management/contractor request-runtime, and both of those lanes always carry a session in
-- production (authentication precedes any scoped audit insertion). Post-validation the session
-- user resolution is therefore total — no null-attribution path exists.
--
-- Honest residual: unchanged from 0298 — session token hashes remain lane-readable through direct
-- auth_sessions grants until the visibility-narrowing tranche; this conversion closes the
-- zero-context pivot and attribution forgery at injection depth absent token theft.

create or replace function public.audit_insert_scoped(
  p_organization_id uuid,
  p_contractor_id uuid,
  p_actor_user_id uuid,
  p_action text,
  p_entity_type text,
  p_entity_id uuid,
  p_before_reference jsonb,
  p_after_reference jsonb,
  p_before_hash text default null,
  p_after_hash text default null,
  p_request_id text default null,
  p_approval_reference text default null,
  p_application_version text default null,
  p_business_config_version_id uuid default null,
  p_contract_instance_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_id uuid;
  v_actor_class text;
  v_actor_user_id uuid;
begin
  select mapping.actor_class into v_actor_class
    from runtime_actor_role_policy mapping
   where mapping.role_name=session_user
     and mapping.enabled
     and mapping.lane='request_runtime'
     and mapping.actor_class in ('management','contractor')
   limit 1;
  if v_actor_class is null then
    raise exception 'scoped audit insertion requires a registered management or contractor request-runtime credential';
  end if;
  perform public.app_validate_org_session_binding(p_organization_id);
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'audit organization scope does not match transaction organization context';
  end if;
  if current_setting('app.contractor_id', true) is not null
     and nullif(current_setting('app.contractor_id', true),'') is not null
     and p_contractor_id is not null
     and nullif(current_setting('app.contractor_id', true),'')::uuid is distinct from p_contractor_id then
    raise exception 'audit contractor scope does not match transaction contractor context';
  end if;
  if p_before_hash is not null and p_before_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'audit before_hash must be a lowercase SHA-256 hex digest';
  end if;
  if p_after_hash is not null and p_after_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'audit after_hash must be a lowercase SHA-256 hex digest';
  end if;
  v_actor_user_id := public.app_session_bound_user_id();
  insert into audit_events(
    organization_id,contractor_id,actor_user_id,actor_type,action,entity_type,entity_id,
    before_hash,after_hash,before_reference,after_reference,request_id,approval_reference,
    application_version,business_config_version_id,contract_instance_id
  ) values(
    p_organization_id,p_contractor_id,v_actor_user_id,v_actor_class,p_action,p_entity_type,p_entity_id,
    p_before_hash,p_after_hash,p_before_reference,p_after_reference,
    coalesce(nullif(p_request_id,''),gen_random_uuid()::text),p_approval_reference,
    coalesce(nullif(p_application_version,''),'scoped-audit-native-fields-0226'),
    p_business_config_version_id,p_contract_instance_id
  )
  returning id into v_id;
  return v_id;
end;
$$;

comment on function public.audit_insert_scoped(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb, text, text, text, text, text, uuid, uuid) is
  'Scoped audit insertion for management/contractor request lanes. Organization context is validated against the server-side session binding (0299 wave-2B conversion; the GUC consistency checks are belt-and-suspenders request-texture validation). Actor attribution is derived from the session — the caller-asserted p_actor_user_id parameter is retained for signature stability but carries no authority.';
