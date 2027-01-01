-- 0306_decision_reason_egress.sql
--
-- wave-2A item 2: decision-reason egress — the contractor-visible decision record.
-- Design registration: lane-evidence/cto/decision-reason-egress-design-2027-01-01.md
-- (D1 visibility allowlist, D2 governed-definer mechanism, D3 post-termination reach,
-- D5 contractor portal join). Byte-verified problem anatomy: approval_events RLS is
-- management+system only (0144) — the written record of WHY a decision was made about
-- the contractor's own evidence, elections, or charges has zero contractor reach,
-- precisely the evidentiary content the statutory disclosure regime exists to protect.
--
-- Mechanism per estate doctrine: security-definer function deriving organization and
-- contractor identity exclusively from server-side session context — never from
-- caller-asserted parameters (wave-2B pivot-genus discipline). No direct table grants:
-- the contractor lane's reach is exactly this governed mediation and nothing else.
--
-- Visibility allowlist (D1): scopes evidence/legal/pricing (protected-party plane —
-- internal financial adjudication deliberately withheld as reconnaissance texture),
-- terminal decision types only (in-flight deliberation is not a decision), non-null
-- reasoning, subject linked to the authenticated contractor through documented lineage.
-- Post-termination reach is deliberate (D3): evidentiary reach survives termination
-- because post-termination dispute is the highest-stakes consumption of the record.
-- actor_user_id is NOT egressed — the decision is the entitlement, the adjudicator's
-- identity is internal texture.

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
set search_path = public
as $$
  select ae.id,
         ae.subject_type,
         ae.subject_id,
         ae.approval_scope,
         ae.event_type,
         ae.decision_reason,
         ae.created_at
    from approval_events ae
   where ae.organization_id = app_current_organization_id()
     and ae.approval_scope in ('evidence','legal','pricing')
     and ae.event_type in ('approved','rejected','verified','corrected')
     and ae.decision_reason is not null
     and app_current_contractor_id() is not null
     and (
       (ae.subject_type = 'evidence_reference' and exists(
         select 1 from evidence_references er
          where er.id = ae.subject_id and er.organization_id = ae.organization_id
            and er.contractor_id = app_current_contractor_id()))
       or (ae.subject_type = 'service_election' and exists(
         select 1 from contractor_service_elections e
          where e.id = ae.subject_id and e.organization_id = ae.organization_id
            and e.contractor_id = app_current_contractor_id()))
       or (ae.subject_type = 'charge_event' and exists(
         select 1 from ancillary_service_charge_events ce
          where ce.id = ae.subject_id and ce.organization_id = ae.organization_id
            and ce.contractor_id = app_current_contractor_id()))
       or (ae.subject_type = 'insurance_coverage' and exists(
         select 1 from ancillary_insurance_coverage_details ic
          where ic.id = ae.subject_id and ic.organization_id = ae.organization_id
            and ic.contractor_id = app_current_contractor_id()))
       or (ae.subject_type = 'maintenance_order' and exists(
         select 1 from maintenance_service_orders mo
          where mo.id = ae.subject_id and mo.organization_id = ae.organization_id
            and mo.contractor_id = app_current_contractor_id()))
       or (ae.subject_type = 'rental_assignment' and exists(
         select 1 from rental_equipment_assignments ra
          where ra.id = ae.subject_id and ra.organization_id = ae.organization_id
            and ra.contractor_id = app_current_contractor_id()))
     )
   order by ae.created_at desc
$$;

revoke execute on function public.contractor_visible_approval_decisions() from public;
grant execute on function public.contractor_visible_approval_decisions() to lpos_runtime_contractor;

insert into public.runtime_security_definer_function_policy(
  function_identity, allow_runtime_execute, allow_management_execute, allow_contractor_execute,
  allow_system_execute, allow_anonymous_execute, rationale, migration_version
) values (
  'public.contractor_visible_approval_decisions()', false, false, true, false, false,
  'wave-2A decision-reason egress: contractor-only governed mediation for the contractor-visible decision record — identity derived from server-side session context, never caller-asserted; management reach is direct-table and needs no mediation',
  '0306'
) on conflict (function_identity) do nothing;

-- Migration-internal catalog validation: exactly the contractor lane holds execute.
do $$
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
end;
$$;
