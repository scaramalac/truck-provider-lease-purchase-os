-- Convert the enforcement-chain permission resolvers to SECURITY DEFINER.
--
-- 0230 forced owner-only RLS on the eight auth control-plane tables. The
-- resolvers that read them (user_has_permission, approval_actor_has_permission,
-- and the external_reconciliation join inside validate_evidence_reference)
-- remained SECURITY INVOKER, so runtime lanes resolved zero rows through every
-- enforcement check and all governed writes failed closed. Security
-- adjudication RULED definer resolution owned by the migrating role and
-- REJECTED runtime read policies on the forced tables.
--
-- Binding conditions honored by this migration:
--   (1) the resolvers are created/replaced only inside migrations and execute
--       as the migration owner;
--   (2) search_path is pinned inside each function;
--   (3) outputs remain strictly boolean/existence-only and return no row
--       content;
--   (4) null/empty permission inputs fail closed to false;
--   (5) EXECUTE is registered and aligned for exactly the runtime lanes whose
--       governed writes traverse each enforcement path — the ledger/approval
--       resolvers to management + system only, and the evidence-submission
--       resolver to every lane that can submit typed evidence;
--   (6) runtime-lane positive and negative proof is executed outside this
--       migration transaction as actual runtime roles (per the 0230 header
--       invariant); the catalog assertions below are migration-internal only.
--
-- validate_evidence_reference remains SECURITY INVOKER: app_actor_type()
-- derives the actor class from current_user, which inside a SECURITY DEFINER
-- trigger resolves to the migration owner and breaks contractor-context
-- branching. The defect is confined to its external_reconciliation join, which
-- now resolves through the dedicated definer boolean below with identical
-- org-scoped semantics.

create or replace function public.user_has_permission(p_organization_id uuid, p_user_id uuid, p_permission_code text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select case
    when p_organization_id is null
      or p_user_id is null
      or nullif(btrim(coalesce(p_permission_code, '')), '') is null then false
    else exists(
      select 1
      from public.user_roles ur
      join public.role_permissions rp on rp.role_code = ur.role_code
      join public.organization_memberships om on om.organization_id = ur.organization_id and om.user_id = ur.user_id
      join public.users u on u.id = ur.user_id
      where ur.organization_id = p_organization_id
        and ur.user_id = p_user_id
        and ur.revoked_at is null
        and ur.scope_type='organization'
        and (ur.scope_id is null or ur.scope_id=p_organization_id)
        and om.membership_status = 'active'
        and u.status = 'active'
        and rp.permission_code = p_permission_code
    )
  end
$function$;

create or replace function public.approval_actor_has_permission(p_organization_id uuid, p_user_id uuid, p_permission_code text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select case
    when p_organization_id is null
      or p_user_id is null
      or nullif(btrim(coalesce(p_permission_code, '')), '') is null then false
    else exists (
      select 1
        from public.user_roles ur
        join public.role_permissions rp on rp.role_code=ur.role_code
       where ur.organization_id=p_organization_id
         and ur.user_id=p_user_id
         and ur.revoked_at is null
         and rp.permission_code=p_permission_code
         and ur.scope_type='organization'
         and (ur.scope_id is null or ur.scope_id=p_organization_id)
    )
  end
$function$;

create or replace function public.evidence_submission_org_permission(p_organization_id uuid, p_user_id uuid, p_permission_code text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select case
    when p_organization_id is null
      or p_user_id is null
      or nullif(btrim(coalesce(p_permission_code, '')), '') is null then false
    else exists (
      select 1
        from public.user_roles ur
        join public.role_permissions rp on rp.role_code=ur.role_code
       where ur.organization_id=p_organization_id
         and ur.user_id=p_user_id
         and ur.revoked_at is null
         and ur.scope_type='organization'
         and ur.scope_id=p_organization_id
         and rp.permission_code=p_permission_code
    )
  end
$function$;

CREATE OR REPLACE FUNCTION public.validate_evidence_reference()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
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
    if NEW.submitted_by is distinct from public.app_current_user_id() or NEW.contractor_id is distinct from public.app_current_contractor_id() then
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
$function$;

-- EXECUTE surface is registry-governed. The ledger/approval resolvers are
-- executable only by the lanes whose governed writes traverse those enforcement
-- chains (management + system). The evidence-submission resolver must be
-- callable by every lane whose inserts traverse validate_evidence_reference.
revoke execute on function public.user_has_permission(uuid, uuid, text) from public;
revoke execute on function public.approval_actor_has_permission(uuid, uuid, text) from public;
revoke execute on function public.evidence_submission_org_permission(uuid, uuid, text) from public;

insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.user_has_permission(uuid, uuid, text)',false,true,false,true,false,'enforcement-chain boolean permission oracle; executable only by lanes whose governed writes traverse the chain','0231'),
  ('public.approval_actor_has_permission(uuid, uuid, text)',false,true,false,true,false,'enforcement-chain boolean permission oracle; executable only by lanes whose governed writes traverse the chain','0231'),
  ('public.evidence_submission_org_permission(uuid, uuid, text)',false,true,true,true,true,'external-reconciliation boolean permission oracle; executable by every lane whose evidence inserts traverse the validating trigger','0231');

-- Alignment is intentionally atomic with the function replacement: every
-- registered serving/controlled role is re-aligned in the same transaction.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;

-- Migration-internal catalog validation: the three resolvers must be
-- security-definer, owned by the migrating role, and registered in the governed
-- security-definer function registry.
do $$
declare
  v_owner text := current_user;
begin
  if exists(
    select 1
      from pg_proc procedure_row
      join pg_namespace schema_row on schema_row.oid=procedure_row.pronamespace
      join pg_roles owner_role on owner_role.oid=procedure_row.proowner
     where schema_row.nspname='public'
       and procedure_row.proname in ('user_has_permission','approval_actor_has_permission','evidence_submission_org_permission')
       and (not procedure_row.prosecdef or owner_role.rolname is distinct from v_owner)
  ) then
    raise exception 'enforcement permission resolvers must be security-definer functions owned by migration owner %', v_owner;
  end if;

  if exists(
    select 1
      from (values
        ('public.user_has_permission(uuid, uuid, text)'),
        ('public.approval_actor_has_permission(uuid, uuid, text)'),
        ('public.evidence_submission_org_permission(uuid, uuid, text)')
      ) required(function_identity)
      left join public.runtime_security_definer_function_policy function_policy
        on function_policy.function_identity=required.function_identity
     where function_policy.function_identity is null
  ) then
    raise exception 'enforcement permission resolvers must be registered in runtime_security_definer_function_policy';
  end if;
end;
$$;
