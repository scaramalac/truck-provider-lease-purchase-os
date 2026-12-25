-- R-1 seam repair: management countersignature completion crashed with
-- permission denied for table signature_reconciliation_runs. The reconciliation-run
-- table is system-lane-only by design (SELECT-only for management, nothing for
-- contractor): provider/reconciliation mediation is system evidence, never a
-- request-lane write. Migration 0254 wired the honestly-marked synthetic
-- simulated-provider-confirmation reconciliation into finalizeSyntheticEnvelopeIfComplete
-- because the execution-reconciliation gate correctly requires it before execution
-- semantics — but the management countersign path executes finalization inside the
-- management transaction lane, so the insert was unreachable end-to-end through the
-- real product surface (detected by legal-signing.spec.ts synthetic signing wizard:
-- the envelope could never complete through the management lane).
--
-- Repair follows the established fleet pattern (0224/0254/record_privileged_step_up_ceremony):
-- a small security-definer ceremony performing exactly the system-lane write with
-- honest validation, invoked inside the caller's transaction so finalization ordering
-- semantics are unchanged. Ownership elevation is the mechanism (app_actor_type maps
-- current_user); no actor-GUC mutation is needed or used (0257 doctrine).
--
-- The write remains honestly marked: the synthetic simulated confirmation is
-- validation-boundary evidence only, never real provider reconciliation, and the
-- ceremony refuses payloads that do not carry the synthetic nonbinding markers.

create or replace function legal_record_synthetic_reconciliation_confirmation(
  p_signature_envelope_id uuid,
  p_provider_payload jsonb
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor text := public.app_session_actor_type();
  v_organization_id uuid := nullif(current_setting('app.organization_id', true), '')::uuid;
  v_envelope_provider text;
  v_id uuid;
begin
  -- Management is the request lane this ceremony mediates; system is already
  -- table-privileged for the write and reaches this path through shared finalization
  -- (system-lane callers and migration-owner fixture lanes both map to system).
  if v_actor not in ('management', 'system') then
    raise exception 'synthetic reconciliation confirmation through this ceremony requires a management or system database actor';
  end if;
  if v_organization_id is null then
    raise exception 'synthetic reconciliation confirmation requires organization context';
  end if;
  if p_provider_payload is null
     or coalesce(p_provider_payload->>'syntheticSimulation', '') <> 'true'
     or coalesce(p_provider_payload->>'nonbinding', '') <> 'true'
     or coalesce(p_provider_payload->>'simulatedProviderConfirmation', '') <> 'true' then
    raise exception 'reconciliation confirmation through this ceremony must carry the honestly-marked synthetic nonbinding simulated-provider-confirmation payload';
  end if;
  select provider into v_envelope_provider
    from signature_envelopes
   where organization_id = v_organization_id
     and id = p_signature_envelope_id
     and provider = 'synthetic';
  if not found then
    raise exception 'synthetic envelope not found for reconciliation confirmation';
  end if;
  insert into signature_reconciliation_runs(organization_id, signature_envelope_id, run_type, status, provider_payload, completed_at)
  values(v_organization_id, p_signature_envelope_id, 'webhook_confirmation', 'matched', p_provider_payload, now())
  returning id into v_id;
  return v_id;
end;
$$;

-- No EXECUTE grants are widened: function execution defaults to PUBLIC and ownership
-- elevation confines the write to the validated synthetic nonbinding confirmation shape.
-- The lane model is unchanged — signature_reconciliation_runs remains system-write-only
-- at the table-privilege layer; this ceremony is the governed mediation seam.

-- Ceremony registration: management- and system-executable only; never anonymous/contractor.
-- System executes because the shared finalization path is lane-agnostic library code and
-- system-lane completion (webhook/reconciliation mediation) is architecturally normal.
insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.legal_record_synthetic_reconciliation_confirmation(uuid, jsonb)',false,true,false,true,false,'R-1 seam repair: the honestly-marked synthetic simulated-provider-confirmation reconciliation write is system-lane evidence mediated for the management countersign completion lane through this validated ceremony (0258)','0258')
on conflict(function_identity) do nothing;

grant execute on function legal_record_synthetic_reconciliation_confirmation(uuid, jsonb) to lpos_runtime_management, lpos_runtime_system;
revoke execute on function legal_record_synthetic_reconciliation_confirmation(uuid, jsonb) from lpos_runtime_anonymous, lpos_runtime_contractor;
