-- Scoped audit native evidence fields.
--
-- AUTH-A created audit_insert_scoped before the CUT application compatibility shape was
-- reviewed. The exact 8-arg function has no integrated call sites, so this migration
-- replaces it with one expanded governed function rather than preserving an overload.
-- Actor class is still derived only from the registered request-runtime database role;
-- organization and contractor GUCs remain fail-closed transaction-scope inputs.

drop function if exists public.audit_insert_scoped(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb);

create function public.audit_insert_scoped(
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
  insert into audit_events(
    organization_id,contractor_id,actor_user_id,actor_type,action,entity_type,entity_id,
    before_hash,after_hash,before_reference,after_reference,request_id,approval_reference,
    application_version,business_config_version_id,contract_instance_id
  ) values(
    p_organization_id,p_contractor_id,p_actor_user_id,v_actor_class,p_action,p_entity_type,p_entity_id,
    p_before_hash,p_after_hash,p_before_reference,p_after_reference,
    coalesce(nullif(p_request_id,''),gen_random_uuid()::text),p_approval_reference,
    coalesce(nullif(p_application_version,''),'scoped-audit-native-fields-0226'),
    p_business_config_version_id,p_contract_instance_id
  )
  returning id into v_id;
  return v_id;
end;
$$;

comment on function public.audit_insert_scoped(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb, text, text, text, text, text, uuid, uuid)
  is 'Management/contractor scoped audit insertion. Derives actor class from the registered request-runtime database credential, validates transaction scope and native SHA-256 evidence hashes, generates request/application fallback values only when absent, and preserves explicit native audit evidence fields.';

do $$
begin
  update runtime_security_definer_function_policy
     set function_identity='public.audit_insert_scoped(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb, text, text, text, text, text, uuid, uuid)',
         allow_runtime_execute=false,
         allow_management_execute=true,
         allow_contractor_execute=true,
         allow_system_execute=false,
         allow_anonymous_execute=false,
         rationale='management/contractor caller-class audit fallback validates transaction scope and preserves native audit evidence fields',
         migration_version='0226'
   where function_identity='public.audit_insert_scoped(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb)';
  if not found then
    raise exception 'expected 0225 audit_insert_scoped runtime execution policy row is missing';
  end if;
end;
$$;
