-- Contractor electronic-signature write isolation.
--
-- This migration consumes the 0223 role-derived actor identity contract. Contractor
-- signing ceremony writes are allowed only through narrow registered security-definer
-- functions. Those functions validate the original PostgreSQL login role through
-- runtime_actor_role_policy/session_user and then execute as the migration owner;
-- they never read or elevate the mutable app.actor_type GUC.
--
-- Organization, contractor, and user GUCs remain transaction-local consistency and
-- confused-deputy-reduction inputs only. They are not evidentiary human identity or
-- production signature attribution until server-issued context binding exists.
--
-- Contractor/anonymous evidence-table narrowing follows the reviewed write-path matrix in
-- docs/contractor-write-path-matrix.md. This migration uses only the existing append_only
-- and read_only registry modes and does not alter shared privilege-alignment functions.

create or replace function app_session_actor_type()
returns text
language sql
stable
security invoker
set search_path = pg_catalog, public
as $$
  select coalesce((
    select mapping.actor_class
      from public.runtime_actor_role_policy mapping
     where mapping.role_name = session_user
       and mapping.enabled
  ), 'anonymous')
$$;

comment on function app_session_actor_type() is 'Actor class of the original PostgreSQL login role only; not human application-session identity or evidentiary signature attribution.';

create or replace function protect_embedded_signing_session_completion_evidence()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
declare
  capture jsonb;
begin
  if TG_OP = 'INSERT' then
    if NEW.status = 'completed' or (NEW.evidence ? 'completedAt') or (NEW.evidence ? 'capture') then
      raise exception 'embedded signing completion evidence must be created through a controlled completion transition';
    end if;
    return NEW;
  end if;

  if TG_OP = 'DELETE' then
    if OLD.status = 'completed' then
      raise exception 'completed embedded signing session evidence is immutable; use correction evidence';
    end if;
    return OLD;
  end if;

  if TG_OP = 'UPDATE' and OLD.status = 'completed' and (
    NEW.organization_id is distinct from OLD.organization_id or
    NEW.signature_envelope_id is distinct from OLD.signature_envelope_id or
    NEW.signature_envelope_recipient_id is distinct from OLD.signature_envelope_recipient_id or
    NEW.signatory_id is distinct from OLD.signatory_id or
    NEW.authenticated_user_id is distinct from OLD.authenticated_user_id or
    NEW.contractor_id is distinct from OLD.contractor_id or
    NEW.provider_session_identifier is distinct from OLD.provider_session_identifier or
    NEW.provider_embedded_url_hash is distinct from OLD.provider_embedded_url_hash or
    NEW.status is distinct from OLD.status or
    NEW.expires_at is distinct from OLD.expires_at or
    NEW.generated_at is distinct from OLD.generated_at or
    NEW.first_used_at is distinct from OLD.first_used_at or
    NEW.cancelled_at is distinct from OLD.cancelled_at or
    NEW.evidence is distinct from OLD.evidence
  ) then
    raise exception 'completed embedded signing session evidence is immutable; use correction evidence';
  end if;

  if TG_OP = 'UPDATE' and OLD.status in ('created','opened') and (
    NEW.organization_id is distinct from OLD.organization_id or
    NEW.signature_envelope_id is distinct from OLD.signature_envelope_id or
    NEW.signature_envelope_recipient_id is distinct from OLD.signature_envelope_recipient_id or
    NEW.signatory_id is distinct from OLD.signatory_id or
    NEW.authenticated_user_id is distinct from OLD.authenticated_user_id or
    NEW.contractor_id is distinct from OLD.contractor_id or
    NEW.provider_session_identifier is distinct from OLD.provider_session_identifier
  ) then
    raise exception 'active embedded signing session identity cannot be rebound';
  end if;

  if TG_OP = 'UPDATE' and OLD.status in ('created','opened') and NEW.status is not distinct from OLD.status and NEW.evidence is distinct from OLD.evidence then
    raise exception 'active embedded signing session evidence cannot be mutated before completion';
  end if;

  if TG_OP = 'UPDATE' and OLD.status is distinct from 'completed' and NEW.status = 'completed' then
    capture := NEW.evidence->'capture';
    if NEW.evidence->>'completedAt' is null
      or NEW.evidence->>'completionActorType' is null
      or jsonb_typeof(capture) is distinct from 'object'
      or jsonb_typeof(capture->'ipAddressPresent') is distinct from 'boolean'
      or not (capture ? 'userAgentHash')
      or (capture->>'userAgentHash' is not null and capture->>'userAgentHash' !~ '^[0-9a-f]{64}$') then
      raise exception 'completed embedded signing session requires well-formed immutable capture evidence';
    end if;
  end if;

  return NEW;
end;
$$;

drop trigger if exists embedded_signing_sessions_completion_evidence on embedded_signing_sessions;
create trigger embedded_signing_sessions_completion_evidence
before insert or update or delete on embedded_signing_sessions
for each row execute function protect_embedded_signing_session_completion_evidence();

create or replace function legal_record_contractor_consent(
  p_typed_legal_name text,
  p_consent_document_version text,
  p_electronic_consent boolean,
  p_signature_intent boolean,
  p_identity_assertion boolean,
  p_ip_address_present boolean,
  p_user_agent_hash text
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor text := public.app_session_actor_type();
  v_organization_id uuid := nullif(current_setting('app.organization_id', true), '')::uuid;
  v_contractor_id uuid := nullif(current_setting('app.contractor_id', true), '')::uuid;
  v_user_id uuid := nullif(current_setting('app.user_id', true), '')::uuid;
  v_typed_hash text;
  v_evidence jsonb;
  v_consent_id uuid;
begin
  if v_actor is distinct from 'contractor' then
    raise exception 'contractor consent requires a contractor database actor';
  end if;
  if v_organization_id is null or v_contractor_id is null or v_user_id is null then
    raise exception 'contractor consent requires organization, contractor, and authenticated user context';
  end if;
  if not p_electronic_consent or not p_signature_intent or not p_identity_assertion then
    raise exception 'consent, signing intent and identity assertion must be separate affirmative acts';
  end if;
  if length(btrim(coalesce(p_typed_legal_name, ''))) < 2 then
    raise exception 'typed legal name is required for intent evidence';
  end if;
  if length(btrim(coalesce(p_consent_document_version, ''))) = 0 then
    raise exception 'consent document version is required';
  end if;
  if p_user_agent_hash is not null and p_user_agent_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'user agent evidence must be a sha256 hex digest';
  end if;

  if not exists(
    select 1
      from contractor_users cu
      join users u on u.id = cu.user_id
     where cu.organization_id = v_organization_id
       and cu.contractor_id = v_contractor_id
       and cu.user_id = v_user_id
       and cu.portal_status = 'active'
       and u.status = 'active'
       and exists(
         select 1
           from organization_memberships om
          where om.organization_id = v_organization_id
            and om.user_id = v_user_id
            and om.membership_status = 'active'
       )
       and exists(
         select 1
           from user_roles ur
          where ur.organization_id = v_organization_id
            and ur.user_id = v_user_id
            and ur.role_code = 'contractor'
            and ur.revoked_at is null
       )
  ) then
    raise exception 'authenticated user is not active for this contractor';
  end if;

  v_typed_hash := encode(digest(btrim(p_typed_legal_name), 'sha256'), 'hex');
  v_evidence := jsonb_build_object(
    'separateAffirmativeActs', jsonb_build_object(
      'electronicConsent', p_electronic_consent,
      'signingIntent', p_signature_intent,
      'identityAssertion', p_identity_assertion
    ),
    'typedLegalNameSha256', v_typed_hash,
    'capture', jsonb_build_object(
      'ipAddressPresent', coalesce(p_ip_address_present, false),
      'userAgentHash', p_user_agent_hash
    ),
    'exclusions', 'login, account creation, unrelated clicks, stored signature images, management actions and AI output are not signatures'
  );

  insert into electronic_consent_records(
    organization_id, contractor_id, signatory_id, consent_type, consent_document_version,
    action, consent_method, intent_confirmed, evidence, occurred_at
  ) values (
    v_organization_id, v_contractor_id, null, 'electronic_signatures', p_consent_document_version,
    'granted', 'typed_name_plus_separate_checkboxes', true, v_evidence, now()
  ) returning id into v_consent_id;

  insert into legal_workflow_events(organization_id, workflow_instance_id, event_type, actor_type, event_payload)
  select v_organization_id, wi.id, 'electronic_consent_recorded', 'contractor',
    jsonb_build_object('consentRecordId', v_consent_id, 'consentVersion', p_consent_document_version)
    from legal_workflow_instances wi
   where wi.organization_id = v_organization_id
     and wi.contractor_id = v_contractor_id
   order by wi.created_at desc
   limit 1;
  return v_consent_id;
end;
$$;

create or replace function legal_begin_contractor_embedded_signing(
  p_signature_envelope_recipient_id uuid,
  p_typed_legal_name text,
  p_package_intent boolean,
  p_identity_assertion boolean,
  p_ip_address_present boolean,
  p_user_agent_hash text,
  p_expires_minutes integer default 20
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor text := public.app_session_actor_type();
  v_organization_id uuid := nullif(current_setting('app.organization_id', true), '')::uuid;
  v_contractor_id uuid := nullif(current_setting('app.contractor_id', true), '')::uuid;
  v_user_id uuid := nullif(current_setting('app.user_id', true), '')::uuid;
  v_recipient record;
  v_document_ids uuid[];
  v_consent_action text;
  v_consent_intent boolean;
  v_typed_hash text;
  v_intent_evidence jsonb;
  v_intent_id uuid;
  v_session_id uuid;
  v_expires_at timestamptz;
  v_expiry_minutes integer := coalesce(p_expires_minutes, 20);
  v_provider_session_identifier text;
  v_result jsonb;
begin
  if v_actor is distinct from 'contractor' then
    raise exception 'embedded signing requires a contractor database actor';
  end if;
  if v_organization_id is null or v_contractor_id is null or v_user_id is null then
    raise exception 'embedded signing requires organization, contractor, and authenticated user context';
  end if;
  if not p_package_intent or not p_identity_assertion then
    raise exception 'package-specific intent and identity assertion must be separate affirmative acts';
  end if;
  if length(btrim(coalesce(p_typed_legal_name, ''))) < 2 then
    raise exception 'typed legal name is required for package intent';
  end if;
  if p_user_agent_hash is not null and p_user_agent_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'user agent evidence must be a sha256 hex digest';
  end if;
  if v_expiry_minutes <= 0 or v_expiry_minutes > 120 then
    raise exception 'embedded signing expiry must be between 1 and 120 minutes';
  end if;

  if not exists(
    select 1
      from contractor_users cu
      join users u on u.id = cu.user_id
     where cu.organization_id = v_organization_id
       and cu.contractor_id = v_contractor_id
       and cu.user_id = v_user_id
       and cu.portal_status = 'active'
       and u.status = 'active'
       and exists(
         select 1
           from organization_memberships om
          where om.organization_id = v_organization_id
            and om.user_id = v_user_id
            and om.membership_status = 'active'
       )
       and exists(
         select 1
           from user_roles ur
          where ur.organization_id = v_organization_id
            and ur.user_id = v_user_id
            and ur.role_code = 'contractor'
            and ur.revoked_at is null
       )
  ) then
    raise exception 'authenticated user is not active for this contractor';
  end if;

  select
    ser.id as recipient_id,
    ser.signatory_id,
    ser.recipient_role,
    ser.status as recipient_status,
    ser.signature_envelope_id,
    se.signature_request_id,
    se.workflow_instance_id,
    se.provider,
    se.status as envelope_status,
    wi.contractor_id as workflow_contractor_id,
    ls.contractor_id as signatory_contractor_id
  into v_recipient
    from signature_envelope_recipients ser
    join signature_envelopes se on se.id = ser.signature_envelope_id and se.organization_id = ser.organization_id
    join legal_workflow_instances wi on wi.id = se.workflow_instance_id and wi.organization_id = se.organization_id
    join legal_signatories ls on ls.id = ser.signatory_id and ls.organization_id = ser.organization_id
   where ser.organization_id = v_organization_id
     and ser.id = p_signature_envelope_recipient_id
   for update of se;

  if not found then
    raise exception 'signature recipient not found';
  end if;
  if v_recipient.recipient_role is distinct from 'contractor' then
    raise exception 'contractor embedded signing requires the contractor recipient';
  end if;
  if v_recipient.workflow_contractor_id is distinct from v_contractor_id or v_recipient.signatory_contractor_id is distinct from v_contractor_id then
    raise exception 'signature recipient does not belong to this contractor';
  end if;
  if v_recipient.recipient_status not in ('created','invited','viewed') then
    raise exception 'embedded signing session cannot be created for a terminal or signed recipient';
  end if;
  if v_recipient.envelope_status not in ('draft','created','sent','delivered','partially_signed') then
    raise exception 'embedded signing session cannot be created for a terminal envelope';
  end if;
  if v_recipient.provider is distinct from 'synthetic' then
    raise exception 'embedded sessions are implemented only for the nonproduction synthetic provider until a real sandbox is authorized';
  end if;

  select array_agg(sed.required_document_instance_id order by sed.required_document_instance_id)
    into v_document_ids
    from signature_envelope_documents sed
   where sed.organization_id = v_organization_id
     and sed.signature_envelope_id = v_recipient.signature_envelope_id;
  if v_document_ids is null or cardinality(v_document_ids) = 0 then
    raise exception 'package intent requires at least one document';
  end if;

  select ecr.action, ecr.intent_confirmed
    into v_consent_action, v_consent_intent
    from electronic_consent_records ecr
   where ecr.organization_id = v_organization_id
     and ecr.contractor_id = v_contractor_id
     and ecr.consent_type = 'electronic_signatures'
   order by ecr.occurred_at desc, ecr.created_at desc
   limit 1;
  if v_consent_action is distinct from 'granted' or v_consent_intent is not true then
    raise exception 'current affirmative electronic signature consent and intent are required';
  end if;

  if not exists(
    select 1
      from legal_required_document_instances rdi
     where rdi.organization_id = v_organization_id
       and rdi.workflow_instance_id = v_recipient.workflow_instance_id
       and rdi.id = any(v_document_ids)
    having count(*) = cardinality(v_document_ids)
  ) then
    raise exception 'package intent documents do not belong to the signature workflow';
  end if;

  v_typed_hash := encode(digest(btrim(p_typed_legal_name), 'sha256'), 'hex');
  v_intent_evidence := jsonb_build_object(
    'syntheticSimulationBoundary', 'package intent evidence for nonbinding synthetic lifecycle validation only',
    'typedLegalNameSha256', v_typed_hash,
    'separateAffirmativeActs', jsonb_build_object('packageIntent', p_package_intent, 'identityAssertion', p_identity_assertion),
    'capture', jsonb_build_object('ipAddressPresent', coalesce(p_ip_address_present, false), 'userAgentHash', p_user_agent_hash),
    'exclusions', 'login, account creation, unrelated clicks, stored signature images, management actions and AI output are not signatures'
  );

  insert into signature_package_intent_records(
    organization_id, workflow_instance_id, signature_request_id, signatory_id,
    document_instance_ids, intent_text_version, action, typed_name_sha256,
    authentication_method, evidence
  ) values (
    v_organization_id, v_recipient.workflow_instance_id, v_recipient.signature_request_id, v_recipient.signatory_id,
    v_document_ids, 'synthetic-package-intent-v1', 'affirmed', v_typed_hash,
    'contractor_portal_authenticated_session', v_intent_evidence
  ) returning id into v_intent_id;

  insert into legal_workflow_events(organization_id, workflow_instance_id, event_type, actor_type, event_payload)
  values (
    v_organization_id, v_recipient.workflow_instance_id, 'signature_package_intent_recorded', 'contractor',
    jsonb_build_object('packageIntentRecordId', v_intent_id, 'signatureRequestId', v_recipient.signature_request_id)
  );

  v_provider_session_identifier := 'synthetic-session-' || substring(
    encode(digest(v_recipient.signature_envelope_id::text || ':' || v_recipient.recipient_id::text || ':' || clock_timestamp()::text || ':' || gen_random_uuid()::text, 'sha256'), 'hex')
    from 1 for 24
  );

  insert into embedded_signing_sessions(
    organization_id, signature_envelope_id, signature_envelope_recipient_id, signatory_id,
    authenticated_user_id, contractor_id, provider_session_identifier, status, expires_at, evidence
  ) values (
    v_organization_id, v_recipient.signature_envelope_id, v_recipient.recipient_id, v_recipient.signatory_id,
    v_user_id, v_contractor_id, v_provider_session_identifier, 'created', now() + (v_expiry_minutes * interval '1 minute'),
    jsonb_build_object('nonbindingSynthetic', true, 'providerUrlNotPersisted', true, 'packageIntentRecordId', v_intent_id)
  ) returning id, expires_at into v_session_id, v_expires_at;

  update signature_envelope_recipients ser
     set status = 'invited', updated_at = now()
   where ser.organization_id = v_organization_id
     and ser.id = v_recipient.recipient_id
     and ser.status = 'created';

  update signature_envelopes se
     set status = 'sent', updated_at = now()
   where se.organization_id = v_organization_id
     and se.id = v_recipient.signature_envelope_id
     and se.status in ('draft','created');

  update signature_requests sr
     set status = 'sent', updated_at = now()
   where sr.organization_id = v_organization_id
     and sr.id = v_recipient.signature_request_id
     and sr.status in ('draft','pending_internal_approval','ready_to_send');

  v_result := jsonb_build_object(
    'embeddedSigningSessionId', v_session_id,
    'expiresAt', v_expires_at,
    'syntheticPath', '/portal/agreements/sign/' || v_session_id::text
  );
  return v_result;
end;
$$;

create or replace function legal_complete_contractor_embedded_signing(
  p_embedded_signing_session_id uuid,
  p_typed_legal_name text,
  p_signature_intent boolean,
  p_identity_assertion boolean,
  p_ip_address_present boolean,
  p_user_agent_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor text := public.app_session_actor_type();
  v_organization_id uuid := nullif(current_setting('app.organization_id', true), '')::uuid;
  v_contractor_id uuid := nullif(current_setting('app.contractor_id', true), '')::uuid;
  v_user_id uuid := nullif(current_setting('app.user_id', true), '')::uuid;
  v_initial_envelope_id uuid;
  v_locked_envelope_id uuid;
  v_session record;
  v_intent_hash text;
  v_prior_incomplete integer;
  v_completion_evidence jsonb;
  v_completed_session_id uuid;
  v_signed_recipient_id uuid;
  v_unsigned_count integer;
  v_updated_id uuid;
  v_signer_count integer;
  v_session_count integer;
  v_intent_count integer;
  v_signers_json jsonb;
  v_completed_session_ids_json jsonb;
  v_intent_ids_json jsonb;
  v_signed_recipient_concat text;
  v_document record;
  v_execution_evidence jsonb;
  v_executed_hash text;
  v_certificate_hash text;
  v_executed_id uuid;
  v_result jsonb;
begin
  if v_actor is distinct from 'contractor' then
    raise exception 'embedded signing completion requires a contractor database actor';
  end if;
  if v_organization_id is null or v_contractor_id is null or v_user_id is null then
    raise exception 'embedded signing completion requires organization, contractor, and authenticated user context';
  end if;
  if not p_signature_intent or not p_identity_assertion then
    raise exception 'signature intent and identity assertion must be separate affirmative acts at completion';
  end if;
  if length(btrim(coalesce(p_typed_legal_name, ''))) < 2 then
    raise exception 'typed legal name is required for completion';
  end if;
  if p_user_agent_hash is not null and p_user_agent_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'user agent evidence must be a sha256 hex digest';
  end if;

  if not exists(
    select 1
      from contractor_users cu
      join users u on u.id = cu.user_id
     where cu.organization_id = v_organization_id
       and cu.contractor_id = v_contractor_id
       and cu.user_id = v_user_id
       and cu.portal_status = 'active'
       and u.status = 'active'
       and exists(
         select 1
           from organization_memberships om
          where om.organization_id = v_organization_id
            and om.user_id = v_user_id
            and om.membership_status = 'active'
       )
       and exists(
         select 1
           from user_roles ur
          where ur.organization_id = v_organization_id
            and ur.user_id = v_user_id
            and ur.role_code = 'contractor'
            and ur.revoked_at is null
       )
  ) then
    raise exception 'authenticated user is not active for this contractor';
  end if;

  select ess.signature_envelope_id
    into v_initial_envelope_id
    from embedded_signing_sessions ess
   where ess.organization_id = v_organization_id
     and ess.id = p_embedded_signing_session_id;
  if not found then
    raise exception 'embedded signing session not found';
  end if;

  select se.id
    into v_locked_envelope_id
    from signature_envelopes se
   where se.organization_id = v_organization_id
     and se.id = v_initial_envelope_id
   for update;
  if not found then
    raise exception 'signature envelope not found for embedded signing session';
  end if;

  select
    ess.id,
    ess.status,
    ess.expires_at,
    ess.signatory_id,
    ess.contractor_id,
    ess.authenticated_user_id,
    ess.signature_envelope_recipient_id,
    ess.signature_envelope_id,
    ess.evidence,
    se.signature_request_id,
    se.workflow_instance_id,
    se.provider_envelope_id,
    se.provider,
    se.status as envelope_status,
    se.signing_order_mode,
    ser.status as recipient_status,
    ser.recipient_role,
    ser.signing_order as recipient_signing_order,
    ls.contractor_id as signatory_contractor_id,
    wi.contractor_id as workflow_contractor_id
  into v_session
    from embedded_signing_sessions ess
    join signature_envelopes se on se.id = ess.signature_envelope_id and se.organization_id = ess.organization_id
    join signature_envelope_recipients ser on ser.id = ess.signature_envelope_recipient_id and ser.organization_id = ess.organization_id
    join legal_signatories ls on ls.id = ess.signatory_id and ls.organization_id = ess.organization_id
    join legal_workflow_instances wi on wi.id = se.workflow_instance_id and wi.organization_id = se.organization_id
   where ess.organization_id = v_organization_id
     and ess.id = p_embedded_signing_session_id;
  if not found then
    raise exception 'embedded signing session not found';
  end if;

  if v_session.recipient_role is distinct from 'contractor' then
    raise exception 'contractor completion requires the contractor recipient';
  end if;
  if v_session.contractor_id is distinct from v_contractor_id or v_session.signatory_contractor_id is distinct from v_contractor_id or v_session.workflow_contractor_id is distinct from v_contractor_id then
    raise exception 'embedded signing session does not belong to this contractor';
  end if;
  if v_session.authenticated_user_id is distinct from v_user_id then
    raise exception 'embedded signing session does not belong to this authenticated user';
  end if;
  if v_session.status not in ('created','opened') then
    raise exception 'embedded signing session is not active';
  end if;
  if v_session.recipient_status not in ('created','invited','viewed') then
    raise exception 'embedded signing session cannot be completed for a terminal or signed recipient';
  end if;
  if v_session.envelope_status not in ('draft','created','sent','delivered','partially_signed') then
    raise exception 'embedded signing session cannot be completed for a terminal envelope';
  end if;
  if v_session.provider is distinct from 'synthetic' then
    raise exception 'embedded sessions are implemented only for the nonproduction synthetic provider until a real sandbox is authorized';
  end if;
  if v_session.expires_at <= now() then
    raise exception 'embedded signing session expired';
  end if;
  if coalesce(v_session.evidence->>'packageIntentRecordId', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    raise exception 'embedded signing session lacks package-specific intent evidence';
  end if;

  select spir.typed_name_sha256
    into v_intent_hash
    from signature_package_intent_records spir
   where spir.organization_id = v_organization_id
     and spir.id = (v_session.evidence->>'packageIntentRecordId')::uuid
     and spir.action = 'affirmed';
  if v_intent_hash is null or v_intent_hash is distinct from encode(digest(btrim(p_typed_legal_name), 'sha256'), 'hex') then
    raise exception 'typed legal name does not match the package-specific intent evidence';
  end if;

  if v_session.signing_order_mode = 'sequential' then
    select count(*)::integer
      into v_prior_incomplete
      from signature_envelope_recipients ser
     where ser.organization_id = v_organization_id
       and ser.signature_envelope_id = v_session.signature_envelope_id
       and ser.signing_order < v_session.recipient_signing_order
       and ser.status <> 'signed';
    if v_prior_incomplete > 0 then
      raise exception 'sequential signing order requires prior recipients to sign first';
    end if;
  end if;

  v_completion_evidence := jsonb_build_object(
    'completedAt', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'completionActorType', 'contractor',
    'capture', jsonb_build_object('ipAddressPresent', coalesce(p_ip_address_present, false), 'userAgentHash', p_user_agent_hash)
  );

  update embedded_signing_sessions ess
     set status = 'completed',
         first_used_at = coalesce(ess.first_used_at, now()),
         evidence = ess.evidence || v_completion_evidence
   where ess.organization_id = v_organization_id
     and ess.id = p_embedded_signing_session_id
     and ess.status in ('created','opened')
  returning ess.id into v_completed_session_id;
  if v_completed_session_id is null then
    raise exception 'embedded signing session is no longer active';
  end if;

  update signature_envelope_recipients ser
     set status = 'signed', updated_at = now()
   where ser.organization_id = v_organization_id
     and ser.id = v_session.signature_envelope_recipient_id
     and ser.status in ('created','invited','viewed')
  returning ser.id into v_signed_recipient_id;
  if v_signed_recipient_id is null then
    raise exception 'signature recipient is already terminal or signed';
  end if;

  insert into signature_events(
    organization_id, signature_envelope_id, signature_envelope_recipient_id, provider,
    event_type, actor_type, actor_identifier, provider_event_identifier,
    payload_hash, occurred_at, synthetic
  ) values (
    v_organization_id, v_session.signature_envelope_id, v_session.signature_envelope_recipient_id, 'synthetic',
    'signed', 'contractor', v_user_id::text, 'synthetic-signed-' || v_session.signature_envelope_recipient_id::text,
    encode(digest('{"session":"' || p_embedded_signing_session_id::text || '","recipient":"' || v_session.signature_envelope_recipient_id::text || '"}', 'sha256'), 'hex'),
    now(), true
  ) on conflict(organization_id, provider, event_type, provider_event_identifier) do nothing;

  select count(*)::integer
    into v_unsigned_count
    from signature_envelope_recipients ser
   where ser.organization_id = v_organization_id
     and ser.signature_envelope_id = v_session.signature_envelope_id
     and ser.status <> 'signed';

  if v_unsigned_count > 0 then
    update signature_envelopes se
       set status = 'partially_signed', updated_at = now()
     where se.organization_id = v_organization_id
       and se.id = v_session.signature_envelope_id
       and se.status in ('draft','created','sent','delivered','partially_signed')
    returning se.id into v_updated_id;
    if v_updated_id is null then
      raise exception 'signature envelope became terminal during completion';
    end if;
    v_result := jsonb_build_object(
      'completed', false,
      'signatureEnvelopeId', v_session.signature_envelope_id,
      'providerEnvelopeId', v_session.provider_envelope_id
    );
  else
    select count(*)::integer
      into v_signer_count
      from signature_envelope_recipients ser
     where ser.organization_id = v_organization_id
       and ser.signature_envelope_id = v_session.signature_envelope_id
       and ser.status = 'signed';

    select count(*)::integer
      into v_session_count
      from embedded_signing_sessions ess
     where ess.organization_id = v_organization_id
       and ess.signature_envelope_id = v_session.signature_envelope_id
       and ess.status = 'completed';

    select count(*)::integer
      into v_intent_count
      from signature_package_intent_records spir
     where spir.organization_id = v_organization_id
       and spir.signature_request_id = v_session.signature_request_id
       and spir.action = 'affirmed';

    if v_signer_count = 0 or v_session_count < v_signer_count or v_intent_count < v_signer_count or exists(
      select 1
        from signature_envelope_recipients ser
       where ser.organization_id = v_organization_id
         and ser.signature_envelope_id = v_session.signature_envelope_id
         and ser.status = 'signed'
         and (
           not exists(
             select 1 from embedded_signing_sessions ess
              where ess.organization_id = v_organization_id
                and ess.signature_envelope_id = v_session.signature_envelope_id
                and ess.signature_envelope_recipient_id = ser.id
                and ess.status = 'completed'
           ) or not exists(
             select 1 from signature_package_intent_records spir
              where spir.organization_id = v_organization_id
                and spir.signature_request_id = v_session.signature_request_id
                and spir.signatory_id = ser.signatory_id
                and spir.action = 'affirmed'
           )
         )
    ) then
      raise exception 'synthetic execution evidence is incomplete';
    end if;

    update signature_envelopes se
       set status = 'completed', updated_at = now()
     where se.organization_id = v_organization_id
       and se.id = v_session.signature_envelope_id
       and se.status in ('draft','created','sent','delivered','partially_signed')
    returning se.id into v_updated_id;
    if v_updated_id is null then
      raise exception 'signature envelope became terminal during completion';
    end if;

    select coalesce(jsonb_agg(jsonb_build_object(
      'id', ser.id,
      'signatory_id', ser.signatory_id,
      'recipient_role', ser.recipient_role,
      'email', ser.email
    ) order by ser.id), '[]'::jsonb)
      into v_signers_json
      from signature_envelope_recipients ser
     where ser.organization_id = v_organization_id
       and ser.signature_envelope_id = v_session.signature_envelope_id
       and ser.status = 'signed';

    select coalesce(jsonb_agg(ess.id order by ess.id), '[]'::jsonb)
      into v_completed_session_ids_json
      from embedded_signing_sessions ess
     where ess.organization_id = v_organization_id
       and ess.signature_envelope_id = v_session.signature_envelope_id
       and ess.status = 'completed';

    select coalesce(jsonb_agg(spir.id order by spir.id), '[]'::jsonb)
      into v_intent_ids_json
      from signature_package_intent_records spir
     where spir.organization_id = v_organization_id
       and spir.signature_request_id = v_session.signature_request_id
       and spir.action = 'affirmed';

    select coalesce(string_agg('"' || ser.id::text || '"', ',' order by ser.id::text), '')
      into v_signed_recipient_concat
      from signature_envelope_recipients ser
     where ser.organization_id = v_organization_id
       and ser.signature_envelope_id = v_session.signature_envelope_id
       and ser.status = 'signed';

    for v_document in
      select sed.id, sed.required_document_instance_id, sed.document_hash, me.document_identifier
        from signature_envelope_documents sed
        join legal_required_document_instances rdi on rdi.id = sed.required_document_instance_id and rdi.organization_id = sed.organization_id
        join legal_document_manifest_entries me on me.id = rdi.manifest_entry_id and me.organization_id = rdi.organization_id
       where sed.organization_id = v_organization_id
         and sed.signature_envelope_id = v_session.signature_envelope_id
       order by sed.id
    loop
      v_execution_evidence := jsonb_build_object(
        'syntheticSimulation', true,
        'nonbinding', true,
        'validationBoundary', 'deterministic internal synthetic lifecycle validation only; not provider execution evidence, attorney approval, production signature validity, or external independent validation',
        'originalGeneratedDocumentSha256', v_document.document_hash,
        'providerEnvelopeId', v_session.provider_envelope_id,
        'recipients', v_signers_json,
        'completedSessionIds', v_completed_session_ids_json,
        'packageIntentRecordIds', v_intent_ids_json,
        'artifactBytesBoundary', 'no real signed PDF bytes exist in synthetic simulation'
      );
      v_executed_hash := encode(digest(
        '{"type":"synthetic-executed-document","document":"' || v_document.document_hash || '","envelope":"' || v_session.provider_envelope_id || '","recipients":[' || v_signed_recipient_concat || ']}',
        'sha256'
      ), 'hex');
      v_certificate_hash := encode(digest(
        'synthetic-completion-certificate:' || v_document.document_hash || ':' || v_execution_evidence::text,
        'sha256'
      ), 'hex');
      v_executed_id := null;

      insert into executed_legal_documents(
        organization_id, workflow_instance_id, required_document_instance_id, signature_envelope_document_id,
        execution_method, executed_pdf_sha256, completion_certificate_sha256, execution_evidence,
        fully_executed_at, nonbinding_synthetic, independent_validation_status
      ) values (
        v_organization_id, v_session.workflow_instance_id, v_document.required_document_instance_id, v_document.id,
        'synthetic_simulation', v_executed_hash, v_certificate_hash, v_execution_evidence,
        now(), true, 'validated'
      ) on conflict(organization_id, required_document_instance_id, executed_pdf_sha256) do nothing
      returning id into v_executed_id;

      if v_executed_id is null then
        select eld.id
          into v_executed_id
          from executed_legal_documents eld
         where eld.organization_id = v_organization_id
           and eld.required_document_instance_id = v_document.required_document_instance_id
           and eld.executed_pdf_sha256 = v_executed_hash;
      end if;

      insert into legal_document_delivery_records(
        organization_id, executed_legal_document_id, recipient_type, recipient_identifier,
        delivery_method, status, delivered_at, evidence
      ) values
        (v_organization_id, v_executed_id, 'contractor', 'contractor_portal', 'synthetic_portal_record', 'delivered', now(), jsonb_build_object('syntheticSimulation', true, 'nonbinding', true)),
        (v_organization_id, v_executed_id, 'carrier_internal', 'legal_command_center', 'synthetic_portal_record', 'delivered', now(), jsonb_build_object('syntheticSimulation', true, 'nonbinding', true));

      update legal_required_document_instances rdi
         set state = 'executed_copy_delivered', updated_at = now()
       where rdi.organization_id = v_organization_id
         and rdi.id = v_document.required_document_instance_id;
    end loop;

    insert into legal_workflow_events(organization_id, workflow_instance_id, event_type, actor_type, event_payload)
    values (
      v_organization_id, v_session.workflow_instance_id, 'synthetic_signature_package_completed', 'contractor',
      jsonb_build_object('signatureEnvelopeId', v_session.signature_envelope_id, 'nonbindingSynthetic', true)
    );

    v_result := jsonb_build_object(
      'completed', true,
      'signatureEnvelopeId', v_session.signature_envelope_id,
      'providerEnvelopeId', v_session.provider_envelope_id
    );
  end if;
  return v_result;
end;
$$;

create or replace function legal_decline_contractor_embedded_signing(
  p_embedded_signing_session_id uuid,
  p_decline_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor text := public.app_session_actor_type();
  v_organization_id uuid := nullif(current_setting('app.organization_id', true), '')::uuid;
  v_contractor_id uuid := nullif(current_setting('app.contractor_id', true), '')::uuid;
  v_user_id uuid := nullif(current_setting('app.user_id', true), '')::uuid;
  v_session record;
  v_declined_recipient_id uuid;
  v_transitioned_envelope_id uuid;
  v_payload jsonb;
  v_payload_hash text;
begin
  if v_actor is distinct from 'contractor' then
    raise exception 'embedded signing decline requires a contractor database actor';
  end if;
  if v_organization_id is null or v_contractor_id is null or v_user_id is null then
    raise exception 'embedded signing decline requires organization, contractor, and authenticated user context';
  end if;
  if length(btrim(coalesce(p_decline_reason, ''))) < 5 then
    raise exception 'decline reason is required';
  end if;

  if not exists(
    select 1
      from contractor_users cu
      join users u on u.id = cu.user_id
     where cu.organization_id = v_organization_id
       and cu.contractor_id = v_contractor_id
       and cu.user_id = v_user_id
       and cu.portal_status = 'active'
       and u.status = 'active'
       and exists(
         select 1
           from organization_memberships om
          where om.organization_id = v_organization_id
            and om.user_id = v_user_id
            and om.membership_status = 'active'
       )
       and exists(
         select 1
           from user_roles ur
          where ur.organization_id = v_organization_id
            and ur.user_id = v_user_id
            and ur.role_code = 'contractor'
            and ur.revoked_at is null
       )
  ) then
    raise exception 'authenticated user is not active for this contractor';
  end if;

  select
    ess.id,
    ess.contractor_id,
    ess.authenticated_user_id,
    ess.signature_envelope_id,
    ess.signature_envelope_recipient_id,
    se.signature_request_id,
    se.workflow_instance_id,
    se.status as envelope_status,
    ser.status as recipient_status,
    ser.recipient_role,
    ser.email as recipient_email,
    wi.contractor_id as workflow_contractor_id
  into v_session
    from embedded_signing_sessions ess
    join signature_envelopes se on se.id = ess.signature_envelope_id and se.organization_id = ess.organization_id
    join signature_envelope_recipients ser on ser.id = ess.signature_envelope_recipient_id and ser.organization_id = ess.organization_id
    join legal_workflow_instances wi on wi.id = se.workflow_instance_id and wi.organization_id = se.organization_id
   where ess.organization_id = v_organization_id
     and ess.id = p_embedded_signing_session_id
   for update of se;

  if not found then
    raise exception 'signing session not found for contractor';
  end if;
  if v_session.recipient_role is distinct from 'contractor' or v_session.workflow_contractor_id is distinct from v_contractor_id or v_session.contractor_id is distinct from v_contractor_id then
    raise exception 'contractor can decline only their own package';
  end if;
  if v_session.authenticated_user_id is distinct from v_user_id then
    raise exception 'embedded signing session does not belong to this authenticated user';
  end if;
  if v_session.envelope_status in ('completed','declined','voided','expired','failed','cancelled') then
    raise exception 'signature envelope is already terminal';
  end if;
  if v_session.recipient_status = 'signed' then
    raise exception 'signed recipient cannot be declined; use correction workflow';
  end if;

  update signature_envelope_recipients ser
     set status = 'declined', updated_at = now()
   where ser.organization_id = v_organization_id
     and ser.id = v_session.signature_envelope_recipient_id
     and ser.status in ('created','invited','viewed')
  returning ser.id into v_declined_recipient_id;
  if v_declined_recipient_id is null then
    raise exception 'recipient is already terminal or signed';
  end if;

  update embedded_signing_sessions ess
     set status = 'cancelled', cancelled_at = now()
   where ess.organization_id = v_organization_id
     and ess.signature_envelope_recipient_id = v_session.signature_envelope_recipient_id
     and ess.status in ('created','opened');

  v_payload := jsonb_build_object('reason', p_decline_reason, 'nonbindingSynthetic', true);
  v_payload_hash := encode(digest('{"reason":' || to_jsonb(p_decline_reason)::text || ',"nonbindingSynthetic":true}', 'sha256'), 'hex');

  insert into signature_events(
    organization_id, signature_envelope_id, signature_envelope_recipient_id, provider,
    event_type, actor_type, actor_identifier, provider_event_identifier,
    payload_hash, occurred_at, synthetic
  ) values (
    v_organization_id, v_session.signature_envelope_id, v_session.signature_envelope_recipient_id, 'synthetic',
    'declined', 'contractor', v_user_id::text,
    'synthetic-declined-' || v_session.signature_envelope_recipient_id::text || '-' || substring(v_payload_hash from 1 for 16),
    v_payload_hash, now(), true
  ) on conflict(organization_id, provider, event_type, provider_event_identifier) do nothing;

  update signature_envelopes se
     set status = 'declined', updated_at = now()
   where se.organization_id = v_organization_id
     and se.id = v_session.signature_envelope_id
     and se.status not in ('completed','declined','voided','expired','failed','cancelled')
  returning se.id into v_transitioned_envelope_id;

  if v_transitioned_envelope_id is not null then
    update signature_requests sr
       set status = 'declined', updated_at = now()
     where sr.organization_id = v_organization_id
       and sr.id = v_session.signature_request_id;

    update embedded_signing_sessions ess
       set status = 'cancelled', cancelled_at = now()
     where ess.organization_id = v_organization_id
       and ess.signature_envelope_id = v_session.signature_envelope_id
       and ess.status in ('created','opened');

    update legal_required_document_instances rdi
        set state = 'declined', updated_at = now()
       from signature_envelope_documents sed
      where sed.organization_id = v_organization_id
        and sed.signature_envelope_id = v_session.signature_envelope_id
        and rdi.organization_id = v_organization_id
        and rdi.id = sed.required_document_instance_id
        and rdi.state <> all(array['fully_executed','executed_copy_delivered','active','superseded','archived']::text[]);

    insert into legal_workflow_events(organization_id, workflow_instance_id, event_type, actor_type, event_payload)
    values (
      v_organization_id, v_session.workflow_instance_id, 'signature_envelope_declined', 'contractor',
      jsonb_build_object('signatureEnvelopeId', v_session.signature_envelope_id, 'reason', p_decline_reason, 'nonbindingSynthetic', true)
    );
  end if;
  return jsonb_build_object('declined', true);
end;
$$;



-- PostgreSQL has no negative RLS policy primitive. These security-invoker guards are
-- defense in depth against privilege drift: request actors must use controlled functions,
-- while migration-owner/system execution inside those functions remains permitted.
create or replace function public.reject_request_actor_direct_signing_writes()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  if public.app_actor_type() in ('contractor','anonymous') then
    raise exception 'request actors cannot write signing tables directly; use controlled signing functions';
  end if;
  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end;
$$;

do $$
declare
  controlled_table text;
begin
  foreach controlled_table in array array[
    'electronic_consent_records',
    'signature_package_intent_records',
    'embedded_signing_sessions',
    'signature_envelope_recipients',
    'signature_envelopes',
    'signature_requests',
    'signature_events',
    'executed_legal_documents',
    'legal_document_delivery_records',
    'legal_required_document_instances',
    'signature_envelope_documents',
    'signature_fields',
    'legal_document_manifest_entries',
    'legal_workflow_instances',
    'legal_workflow_stage_instances',
    'legal_signatories',
    'legal_workflow_events'
  ] loop
    execute format('drop trigger if exists reject_request_actor_direct_write on public.%I', controlled_table);
    execute format('create trigger reject_request_actor_direct_write before insert or update or delete on public.%I for each row execute function public.reject_request_actor_direct_signing_writes()', controlled_table);
  end loop;
end;
$$;

insert into public.runtime_security_definer_function_policy(
  function_identity, allow_runtime_execute,
  allow_management_execute, allow_contractor_execute, allow_system_execute, allow_anonymous_execute,
  rationale, migration_version
) values
  ('public.legal_record_contractor_consent(text, text, boolean, boolean, boolean, boolean, text)', false, false, true, false, false, 'contractor electronic consent enters only through controlled contractor signing function', '0224'),
  ('public.legal_begin_contractor_embedded_signing(uuid, text, boolean, boolean, boolean, text, integer)', false, false, true, false, false, 'contractor embedded signing begin enters only through controlled contractor signing function', '0224'),
  ('public.legal_complete_contractor_embedded_signing(uuid, text, boolean, boolean, boolean, text)', false, false, true, false, false, 'contractor embedded signing completion enters only through controlled contractor signing function', '0224'),
  ('public.legal_decline_contractor_embedded_signing(uuid, text)', false, false, true, false, false, 'contractor embedded signing decline enters only through controlled contractor signing function', '0224')
on conflict(function_identity) do update set
  allow_runtime_execute=excluded.allow_runtime_execute,
  allow_management_execute=excluded.allow_management_execute,
  allow_contractor_execute=excluded.allow_contractor_execute,
  allow_system_execute=excluded.allow_system_execute,
  allow_anonymous_execute=excluded.allow_anonymous_execute,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;


-- 0223 created transitional append-only copies for every actor class. The reviewed
-- contractor write-path matrix in docs/contractor-write-path-matrix.md identifies only
-- audit_events, evidence_references, and performance_access_logs as legitimate direct
-- contractor insert paths. All other trigger-protected evidence tables are read-only for
-- contractor request actors; signing ceremony evidence is produced only inside controlled
-- functions. No legitimate direct anonymous insert path exists in this inventory.
update public.runtime_table_privilege_policy
   set privilege_mode='read_only',
       rationale=rationale||'; narrowed by 0224 after contractor write-path matrix review',
       migration_version='0224'
 where table_name in (
   'ancillary_charge_ledger_links',
   'ancillary_service_financial_events',
   'approval_events',
   'contract_template_version_snapshots',
   'contractor_lifecycle_events',
   'document_scan_events',
   'electronic_consent_records',
   'equipment_history_events',
   'escrow_daily_balances',
   'escrow_interest_postings',
   'escrow_transactions',
   'executed_legal_documents',
   'financial_migration_evidence',
   'financial_scenario_events',
   'governance_control_events',
   'legal_document_approvals',
   'legal_workflow_events',
   'management_decision_events',
   'performance_metric_results',
   'performance_score_snapshots',
   'purchase_payment_events',
   'signature_events',
   'signature_package_intent_records',
   'signature_webhook_processing_events',
   'workflow_events'
 )
   and actor_class in ('contractor','anonymous');

-- The anonymous lane has no direct insert path in the contractor-facing application
-- inventory. Narrow the three compatibility exceptions for anonymous as well while
-- preserving contractor append-only inserts required by current atomic self-service flows.
update public.runtime_table_privilege_policy
   set privilege_mode='read_only',
       rationale=rationale||'; narrowed by 0224 because anonymous request actors have no direct evidence insert path',
       migration_version='0224'
 where table_name in ('audit_events','evidence_references','performance_access_logs')
   and actor_class='anonymous';

-- Mutable signing-ceremony projection tables are read-only for request actors. Management
-- and system lanes are not narrowed by this migration and retain their existing 0223
-- transitional privileges; no new shared-registry privilege mode is introduced.
insert into public.runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version)
select table_name,actor_class,'read_only','contractor signing projection is read-only for request actors; ceremony writes use controlled functions','0224'
  from (
    values
      ('embedded_signing_sessions'),
      ('signature_envelope_recipients'),
      ('signature_envelopes'),
      ('signature_requests'),
      ('legal_document_delivery_records'),
      ('legal_required_document_instances'),
      ('signature_envelope_documents'),
      ('signature_fields'),
      ('legal_document_manifest_entries'),
      ('legal_workflow_instances'),
      ('legal_workflow_stage_instances'),
      ('legal_signatories')
  ) tables(table_name)
  cross join (values ('contractor'),('anonymous')) actors(actor_class)
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

revoke all on function public.legal_record_contractor_consent(text, text, boolean, boolean, boolean, boolean, text) from public;
revoke all on function public.legal_begin_contractor_embedded_signing(uuid, text, boolean, boolean, boolean, text, integer) from public;
revoke all on function public.legal_complete_contractor_embedded_signing(uuid, text, boolean, boolean, boolean, text) from public;
revoke all on function public.legal_decline_contractor_embedded_signing(uuid, text) from public;
