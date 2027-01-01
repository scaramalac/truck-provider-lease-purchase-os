-- 0305_approval_plane_oracle_execute_narrowing.sql
--
-- wave-2B tranche-2a: approval-plane permission-oracle execute narrowing — the residual
-- delta-746 registered and angel's chain-state forward-scan de-escalated to injection-depth-
-- only is closed. The exploitable instance was already closed by 0233 (evidence-submission
-- resolver); what remained is gratuitous oracle surface at injection depth.
--
-- Measured topology (execution census on the full migration chain):
--   - approval_required_permission(text,text) is security invoker, EXECUTE granted to PUBLIC.
--     Its sole caller estate-wide is validate_approval_event — the approval_events insert
--     trigger. Every lane, including anonymous, could invoke the resolver directly and map
--     the action-to-required-permission lattice: reconnaissance oracle texture, no data
--     exfiltration, but gratuitous and inconsistent with the definer oracle family whose
--     execute grants are already lane-governed (0233 precedent).
--   - validate_approval_event, enforce_permission_incompatible_pairings,
--     enforce_posting_batch_actor_permissions, validate_approval_evidence_relevance are
--     pure trigger functions: exactly one trigger attachment each, zero direct callers in
--     SQL or application code. Trigger invocation never checks EXECUTE privilege, so their
--     PUBLIC execute grants are pure residue — revoking them changes nothing operational.
--   - Production approval-event recording is typed 'system' | 'management' only
--     (lib/evidence/approval-primitives.ts). No contractor or anonymous production path
--     inserts approval_events; the chain's execute need is exactly management + system.
--
-- Governance note: the runtime_security_definer_function_policy registry covers only the
-- definer oracle family by construction. These five are invoker functions outside that
-- machinery's scope, so the narrowing is direct grant surgery with migration-internal
-- catalog validation — no alignment loop applies. The actor-discrimination genus documented
-- in 0304 is irrelevant here: nothing is converted, and no enforcement behavior changes —
-- the invoker chain continues to execute exactly as before in the two legitimate lanes.
--
-- Honest residual carried forward: none for the anonymous oracle plane. Injection-depth
-- callers in management/system lanes retain the resolver exactly as production requires.

revoke execute on function public.approval_required_permission(text, text) from public;
grant execute on function public.approval_required_permission(text, text) to lpos_runtime_management, lpos_runtime_system;

revoke execute on function public.validate_approval_event() from public;
revoke execute on function public.enforce_permission_incompatible_pairings() from public;
revoke execute on function public.enforce_posting_batch_actor_permissions() from public;
revoke execute on function public.validate_approval_evidence_relevance() from public;

-- Migration-internal catalog validation: anonymous and contractor hold no execute anywhere
-- in the family; management and system retain the resolver the trigger chain needs.
do $$
begin
  if exists(
    select 1
      from (values ('lpos_runtime_anonymous'),('lpos_runtime_contractor')) lanes(role_name)
     where has_function_privilege(lanes.role_name,'public.approval_required_permission(text, text)','EXECUTE')
        or has_function_privilege(lanes.role_name,'public.validate_approval_event()','EXECUTE')
        or has_function_privilege(lanes.role_name,'public.enforce_permission_incompatible_pairings()','EXECUTE')
        or has_function_privilege(lanes.role_name,'public.enforce_posting_batch_actor_permissions()','EXECUTE')
        or has_function_privilege(lanes.role_name,'public.validate_approval_evidence_relevance()','EXECUTE')
  ) then
    raise exception 'approval-plane oracle narrowing incomplete: anonymous or contractor retains execute in the family';
  end if;
  if exists(
    select 1
      from (values ('lpos_runtime_management'),('lpos_runtime_system')) lanes(role_name)
     where not has_function_privilege(lanes.role_name,'public.approval_required_permission(text, text)','EXECUTE')
  ) then
    raise exception 'approval-plane oracle narrowing over-revoked: the legitimate trigger-chain lanes must retain resolver execute';
  end if;
end;
$$;
