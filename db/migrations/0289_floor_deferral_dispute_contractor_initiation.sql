-- Documented-rights repair (CTO directive 2026-12-29, queue-jump ratified): the contractor
-- initiation write-path for protected-floor deferral disputes.
--
-- The documented-rights divergence: the contract corpus documents dispute machinery; the
-- floor-deferral species was machinery-complete (trigger-enforced lifecycle, terminality,
-- freeze walls — all byte-preserved by this migration, which touches none of it) with zero
-- invocation paths — depth-1 constructive suppression. One depth below the app-plane wiring
-- absence sat this database-plane fact: the row-security write gate admitted only system and
-- management inserts, so no contractor-context invocation path could exist at all.
--
-- This policy is the write-path opening the directive requires, precision-scoped so nothing
-- is weakened: a contractor principal may insert ONLY initiation-shape rows — disputed_frozen,
-- never a determination outcome — for deferrals of their own contractor identity in their own
-- organization. Final determination remains exclusively management/system. The lifecycle
-- validation trigger (not_disputed -> disputed_frozen only, frozen -> finally_determined only,
-- finally_determined terminal) continues to enforce transition validity independently of any
-- invocation path; the lineage check continues to bind contractor_id to the deferral's own
-- contractor; append-only enforcement is untouched. The policy grants no read, update, or
-- delete capability beyond the pre-existing actor-isolation policy.
--
-- Estate precedent: per-command permissive policies with a contractor-own insert clause are
-- the established contractor write-path shape (0105 performance_score_disputes). Permissive
-- policies are OR-composed, so this addition does not disturb the management/system paths
-- carried by the pre-existing actor-isolation policy.

drop policy if exists settlement_floor_deferral_dispute_events_contractor_initiation on settlement_floor_deferral_dispute_events;

create policy settlement_floor_deferral_dispute_events_contractor_initiation
  on settlement_floor_deferral_dispute_events
  for insert
  with check (
    public.app_actor_type()='contractor'
    and organization_id=public.app_current_organization_id()
    and contractor_id=public.app_current_contractor_id()
    and dispute_status='disputed_frozen'
    and determination_outcome is null
  );

-- The write gate proved three-layered at verification time: row-security with-check, table
-- grant — and beneath both, this registry entry encoding the contractor class as read_only,
-- which drives the grant-alignment machinery to revoke writes before either other layer is
-- reached. append_only is the correct mode for the opened write path: the table's own doctrine
-- is append-only immutable dispute lifecycle evidence, and the mode grants select+insert while
-- keeping update and delete revoked — byte-identical immutability, with the insertion shape
-- precision enforced above it by the row-security policy (initiation-only, own-deferral-only).
-- Nothing in the lifecycle enforcement machinery is touched by this reclassification.
update runtime_table_privilege_policy
   set privilege_mode='append_only',
       rationale='protected-floor dispute transitions are append-only immutable dispute lifecycle evidence; the documented-rights repair opens the contractor initiation write path (0289) with insertion shape precision enforced by row security',
       migration_version='0289'
 where table_name='settlement_floor_deferral_dispute_events'
   and actor_class='contractor';
