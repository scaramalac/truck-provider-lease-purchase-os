-- 0320_approval_events_session_binding.sql
--
-- Tranche A repair for the execution-proven audit-adjacent direct-write forgery measured
-- in lane-evidence/cto/audit-direct-write-probe-2027-01-02.md. Probe A2 returned forged
-- approval_events row bytes in victim organization 995df49b-7a6a-4a15-8683-7d12173f6eb6
-- naming victim user df85c285-0654-43e7-82b5-b5e3b3849eb0 while the real server-side
-- session was bound to organization 333311a7-50dc-4aad-95ca-e2b4669d12c2 and user
-- aefb578c-b2f2-41e9-8e1f-ea4c6c1ad2b8. Both halves of the exploit were mutable-GUC
-- boundaries:
--   * approval_events_tenant_isolation compared organization_id with
--     app_current_organization_id() in USING and WITH CHECK
--     (db/migrations/0144_evidence_approval_primitives.sql:259-263);
--   * validate_controlled_actor_identity() compared actor_user_id with
--     app_current_user_id() (latest pre-conversion body at
--     db/migrations/0223_role_derived_actor_identity.sql:382-404; the mutable reader
--     itself is db/migrations/0147_controlled_actor_context_binding.sql:3-10).
--
-- Repair texture copied from 0307/0308: organization and user identity for request lanes
-- derive only from the server-side session binding resolved by
-- public.app_session_bound_organization_id() and public.app_session_bound_user_id()
-- (0298). The system arm is preserved exactly as `app_actor_type() = 'system'` in both
-- policy expressions; lane containment remains the system boundary and no session exists
-- there. Mutable organization/user GUCs remain application-compatibility context only and
-- are no longer security identity evidence on this plane.
--
-- Controlled-actor trigger byte census before conversion: the trigger function is attached
-- only by db/migrations/0147_controlled_actor_context_binding.sql:38-46, exactly twice —
-- evidence_references_actor_identity on evidence_references and approval_events_actor_identity
-- on approval_events. No later migration attaches it to another table. Because exactly those
-- two controlled-evidence tables deliberately share the same validation function, converting
-- the shared function once is the correct repair; no per-table split is needed. The census's
-- paired-plane consequence is included here: evidence_references submitter identity is
-- session-bound by the same trigger, and the contractor branch of validate_evidence_reference()
-- is converted with it because that branch also compared submitter/contractor identity against
-- mutable user/contractor GUCs. This migration does not re-scope the separate
-- evidence_references tenant policy; that mutable-organizational boundary remains a fleet
-- follow-on and is not silently represented as repaired here.
--
-- Positive-path preservation: production management request lanes carry a real auth_sessions
-- row whose hash is propagated as app.session_token_hash, so same-org writes naming the
-- session user still pass. System-lane writes are outside the trigger's management/contractor
-- branch exactly as before and use the unchanged system RLS arm. Contractor decision reads
-- remain mediated by contractor_visible_approval_decisions() (0310); this migration does not
-- widen contractor direct approval_events reach.

drop policy if exists approval_events_tenant_isolation on approval_events;
create policy approval_events_tenant_isolation on approval_events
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

create or replace function public.validate_controlled_actor_identity()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  actor_id uuid;
  session_actor_id uuid;
begin
  if TG_TABLE_NAME = 'approval_events' then
    actor_id := NEW.actor_user_id;
  elsif TG_TABLE_NAME = 'evidence_references' then
    actor_id := NEW.submitted_by;
  else
    return NEW;
  end if;

  session_actor_id := public.app_session_bound_user_id();
  if public.app_actor_type() in ('management','contractor')
    and (session_actor_id is null or session_actor_id is distinct from actor_id)
  then
    raise exception 'controlled evidence actor must match the authenticated user context';
  end if;
  return NEW;
end;
$$;

-- evidence_references paired submitter validation conversion. The body below is the latest
-- pre-conversion body (0231_enforcement_permission_resolvers_definer.sql, itself the terminal
-- replacement in the 0144..0231 chain) control-preserved except for the two mutable identity
-- readers in the contractor branch: app_current_user_id() becomes
-- public.app_session_bound_user_id(), and app_current_contractor_id() becomes
-- public.app_session_bound_contractor_id(). The active contractor_users mapping validation,
-- permission validation, document lineage checks, external-reference requirements, and every
-- other control are preserved unchanged. The branch remains contractor-lane-only; system-lane
-- evidence machinery is outside it exactly as before.
create or replace function public.validate_evidence_reference()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  document_row record;
begin
  if nullif(btrim(NEW.purpose), '') is null then
    raise exception 'typed evidence requires an explicit purpose';
  end if;
  if length(NEW.purpose) > 500 then
    raise exception 'typed evidence purpose must not exceed 500 characters';
  end if;
  if public.app_actor_type() = 'contractor' then
    if NEW.submitted_by is distinct from public.app_session_bound_user_id() or NEW.contractor_id is distinct from public.app_session_bound_contractor_id() then
      raise exception 'contractor evidence must be submitted by the authenticated user for the same contractor';
    end if;
    if not exists (
      select 1 from public.contractor_users cu
       where cu.organization_id=NEW.organization_id
         and cu.user_id=NEW.submitted_by
         and cu.contractor_id=NEW.contractor_id
         and cu.portal_status='active'
    ) then
      raise exception 'contractor evidence submitter must be a bound active contractor user';
    end if;
  elsif not exists (
    select 1 from public.organization_memberships om
     where om.organization_id=NEW.organization_id
       and om.user_id=NEW.submitted_by
       and om.membership_status='active'
  ) and not exists (
    select 1 from public.contractor_users cu
     where cu.organization_id=NEW.organization_id
       and cu.user_id=NEW.submitted_by
       and cu.contractor_id=NEW.contractor_id
       and cu.portal_status='active'
  ) then
    raise exception 'typed evidence submitter must be an active organization member or bound active contractor user';
  end if;

  if NEW.document_object_id is not null then
    select * into document_row
      from public.document_objects
     where organization_id=NEW.organization_id
       and id=NEW.document_object_id;
    if not found then
      raise exception 'typed evidence document must belong to the same organization';
    end if;
    if document_row.sha256 <> NEW.evidence_hash then
      raise exception 'typed evidence hash does not match the referenced document';
    end if;
    if document_row.malware_scan_status not in ('clean','not_required') then
      raise exception 'unscanned, suspicious, infected, or failed-scan documents cannot satisfy typed evidence';
    end if;
    if NEW.contractor_id is not null and document_row.contractor_id is not null and document_row.contractor_id <> NEW.contractor_id then
      raise exception 'typed evidence document contractor lineage mismatch';
    end if;
    if NEW.contract_instance_id is not null and document_row.contract_instance_id is not null and document_row.contract_instance_id <> NEW.contract_instance_id then
      raise exception 'typed evidence document contract lineage mismatch';
    end if;
  elsif NEW.evidence_type in ('contractor_consent','disclosure_acknowledgment','custody_acceptance','maintenance_authorization') then
    if nullif(btrim(coalesce(NEW.external_reference, '')), '') is null and public.app_actor_type() <> 'contractor' then
      raise exception 'documentless contractor affirmative-act evidence requires authenticated contractor context';
    end if;
  elsif nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
    raise exception 'documentless artifact or external-event evidence requires an external source reference';
  end if;

  if NEW.evidence_type in ('contractor_consent','disclosure_acknowledgment','custody_acceptance','maintenance_authorization') and NEW.contractor_id is null then
    raise exception 'contractor evidence type requires contractor lineage';
  end if;
  if NEW.evidence_type in ('licensing','tax_filing_confirmation','tax_allocation_approval','governmental_confirmation') and nullif(btrim(coalesce(NEW.jurisdiction, '')), '') is null then
    raise exception 'regulated evidence type requires jurisdiction';
  end if;
  if NEW.evidence_type in ('tax_filing_confirmation','tax_allocation_approval') and (NEW.period_start is null or NEW.period_end is null) then
    raise exception 'tax evidence type requires a filing period';
  end if;
  if NEW.evidence_type in ('vendor_invoice','insurer_cancellation','payment_receipt','bank_reconciliation','governmental_confirmation') and nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
    raise exception 'external evidence type requires an external reference';
  end if;
  if NEW.evidence_type='external_reconciliation' then
    if not public.evidence_submission_org_permission(NEW.organization_id, NEW.submitted_by, 'ancillary.consent.reconcile') then
      raise exception 'external reconciliation evidence requires ancillary consent reconciliation permission';
    end if;
    if NEW.document_object_id is null or nullif(btrim(coalesce(NEW.external_reference, '')), '') is null then
      raise exception 'external reconciliation evidence requires an immutable artifact and external source reference';
    end if;
    if NEW.contractor_id is null then
      raise exception 'external reconciliation evidence requires contractor lineage';
    end if;
    if NEW.related_evidence_reference_id is null then
      raise exception 'external reconciliation evidence must reference the exact evidence subject';
    end if;
  end if;
  if NEW.related_evidence_reference_id=NEW.id then
    raise exception 'evidence cannot reconcile itself';
  end if;
  return NEW;
end;
$$;

comment on function public.validate_controlled_actor_identity() is
  'Controlled evidence/approval insert attribution binding. approval_events.actor_user_id and evidence_references.submitted_by must equal the server-side session-bound user on management and contractor request lanes; caller-asserted app.user_id is not identity evidence. The system lane is outside the request-lane branch because lane containment is its boundary (0320).';

comment on table approval_events is 'Approval lifecycle evidence: append-only approval preparation, review, decision, verification, posting, correction, reversal, and supersession events. Direct tenant isolation is session-bound (0320): management organization comparisons derive from the server-side session binding in both USING and WITH CHECK, the system arm remains lane-contained, and controlled actor attribution derives from the server-side session user rather than mutable request GUCs.';

-- Migration-internal catalog validation: both halves of the converted boundary must be
-- structurally visible in catalog bytes. These checks fail the migration rather than relying
-- only on execution atoms.
do $$
declare
  v_using text;
  v_check text;
  v_body text;
begin
  select pg_get_expr(polqual, polrelid), pg_get_expr(polwithcheck, polrelid)
    into v_using, v_check
    from pg_policy
   where polname = 'approval_events_tenant_isolation'
     and polrelid = 'public.approval_events'::regclass;
  if v_using is null or v_check is null then
    raise exception 'approval_events_tenant_isolation policy missing after 0320 rebind';
  end if;
  if v_using not like '%app_session_bound_organization_id%'
     or v_check not like '%app_session_bound_organization_id%' then
    raise exception 'approval_events tenant policy is not session-bound in both USING and WITH CHECK after 0320';
  end if;
  if v_using like '%app_current_organization_id%'
     or v_check like '%app_current_organization_id%' then
    raise exception 'approval_events tenant policy still reads the mutable organization GUC after 0320';
  end if;
  if v_using not like '%app_actor_type() = ''system''%'
     or v_check not like '%app_actor_type() = ''system''%' then
    raise exception 'approval_events tenant policy system arm missing after 0320';
  end if;

  select pg_get_functiondef(p.oid) into v_body
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
     and p.proname = 'validate_controlled_actor_identity'
     and p.pronargs = 0;
  if v_body is null then
    raise exception 'validate_controlled_actor_identity missing after 0320 conversion';
  end if;
  if position('app_session_bound_user_id()' in v_body) = 0 then
    raise exception 'controlled actor identity validation is not session-bound after 0320';
  end if;
  if position('app_current_user_id()' in v_body) <> 0 then
    raise exception 'controlled actor identity validation still reads the mutable user GUC after 0320';
  end if;

  select pg_get_functiondef(p.oid) into v_body
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
     and p.proname = 'validate_evidence_reference'
     and p.pronargs = 0;
  if v_body is null then
    raise exception 'validate_evidence_reference missing after 0320 conversion';
  end if;
  if position('app_session_bound_user_id()' in v_body) = 0
     or position('app_session_bound_contractor_id()' in v_body) = 0 then
    raise exception 'evidence submitter validation is not session-bound after 0320';
  end if;
  if position('app_current_user_id()' in v_body) <> 0
     or position('app_current_contractor_id()' in v_body) <> 0 then
    raise exception 'evidence submitter validation still reads mutable identity GUCs after 0320';
  end if;
end;
$$;
