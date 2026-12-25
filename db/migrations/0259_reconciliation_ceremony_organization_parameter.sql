-- 0258 follow-up repair: the ceremony required the app.organization_id request-context
-- GUC, but the shared finalization path is lane-agnostic library code and the system lane
-- (systemDb) carries no organization context — the GUC is empty by design outside
-- org-scoped request lanes. Every system-lane envelope completion (unit lifecycle suites,
-- webhook/reconciliation mediation) failed closed with
-- 'synthetic reconciliation confirmation requires organization context'
-- (detected by signature-lifecycle.test.ts / signature-rls.test.ts; CI validate unit step
-- at 600d5612b).
--
-- Repair: organization becomes an explicit validated parameter, matching the fleet
-- ceremony pattern (record_privileged_step_up_ceremony takes p_organization_id and
-- validates it). The cross-tenant guard is preserved honestly: when the caller's lane
-- carries organization context (management request lanes), the context must match the
-- attested parameter — the ceremony can never be used to write outside the request-scoped
-- organization. When no context exists (system lane), the explicit parameter is
-- authoritative: the system lane is already table-privileged for this write, so the
-- ceremony mediates nothing beyond what the lane may already do, and the envelope-match
-- validation still binds organization, envelope, and synthetic-provider shape together.

create or replace function legal_record_synthetic_reconciliation_confirmation(
  p_organization_id uuid,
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
  v_context_organization_id uuid := nullif(current_setting('app.organization_id', true), '')::uuid;
  v_envelope_provider text;
  v_id uuid;
begin
  if v_actor not in ('management', 'system') then
    raise exception 'synthetic reconciliation confirmation through this ceremony requires a management or system database actor';
  end if;
  if p_organization_id is null then
    raise exception 'synthetic reconciliation confirmation requires an attested organization';
  end if;
  -- Cross-tenant guard: in organization-scoped request lanes the attested organization
  -- must be the context organization, so the ceremony can never write across tenants.
  if v_context_organization_id is not null and v_context_organization_id <> p_organization_id then
    raise exception 'synthetic reconciliation confirmation organization does not match the request organization context';
  end if;
  if p_provider_payload is null
     or coalesce(p_provider_payload->>'syntheticSimulation', '') <> 'true'
     or coalesce(p_provider_payload->>'nonbinding', '') <> 'true'
     or coalesce(p_provider_payload->>'simulatedProviderConfirmation', '') <> 'true' then
    raise exception 'reconciliation confirmation through this ceremony must carry the honestly-marked synthetic nonbinding simulated-provider-confirmation payload';
  end if;
  select provider into v_envelope_provider
    from signature_envelopes
   where organization_id = p_organization_id
     and id = p_signature_envelope_id
     and provider = 'synthetic';
  if not found then
    raise exception 'synthetic envelope not found for reconciliation confirmation';
  end if;
  insert into signature_reconciliation_runs(organization_id, signature_envelope_id, run_type, status, provider_payload, completed_at)
  values(p_organization_id, p_signature_envelope_id, 'webhook_confirmation', 'matched', p_provider_payload, now())
  returning id into v_id;
  return v_id;
end;
$$;

drop function if exists legal_record_synthetic_reconciliation_confirmation(uuid, jsonb);

delete from runtime_security_definer_function_policy
 where function_identity = 'public.legal_record_synthetic_reconciliation_confirmation(uuid, jsonb)';

insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.legal_record_synthetic_reconciliation_confirmation(uuid, uuid, jsonb)',false,true,false,true,false,'R-1 seam repair: the honestly-marked synthetic simulated-provider-confirmation reconciliation write is system-lane evidence mediated for the management countersign completion lane through this validated ceremony; organization is an explicit validated parameter with request-context cross-check so the lane-agnostic system finalization path can complete (0258/0259)','0259')
on conflict(function_identity) do nothing;

grant execute on function legal_record_synthetic_reconciliation_confirmation(uuid, uuid, jsonb) to lpos_runtime_management, lpos_runtime_system;
revoke execute on function legal_record_synthetic_reconciliation_confirmation(uuid, uuid, jsonb) from lpos_runtime_anonymous, lpos_runtime_contractor;
