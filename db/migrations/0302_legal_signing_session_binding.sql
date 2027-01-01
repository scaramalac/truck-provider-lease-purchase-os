-- 0302 — wave-2B tranche-1e: legal signing/consent governed definer family session-binding conversion.
--
-- Exposure (CTO definer-remainder-classification 2027-01-01, binding): the statutory evidence
-- ceremony family read organization, contractor, and user identity ENTIRELY from caller-controlled
-- GUCs. The relational validation (user active for contractor/org) passes for victim users because
-- victims are genuinely active — so at injection depth a contractor-lane attacker asserts victim
-- org/contractor/user GUCs and forges ESIGN consent, withdrawal, embedded-signing, and reconciliation
-- ceremony evidence in victim tenants: statutory-evidence forgery, the highest-severity surviving
-- instance of the definer-pivot genus.
--
-- Conversion shape copies 0298..0301: organization validated against the server-side session
-- binding via app_validate_org_session_binding (binding whatever org the function establishes,
-- whether GUC-read or parameter-asserted), user identity pinned to app_session_bound_user_id().
-- All existing GUC and relational checks are retained as belt-and-suspenders exactly as the
-- tranche-1/1b/1c/1d precedents. Production-safety is by construction: portal ceremonies run
-- behind requireContractorContext inside withDbContext, which auto-resolves the session token
-- hash from the request cookie jar; the system lane passes through validation by policy.
-- Honest residual unchanged from 0298: session token hashes remain lane-readable until the
-- auth_sessions visibility-narrowing tranche.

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
  perform public.app_validate_org_session_binding(v_organization_id);
  if public.app_session_bound_user_id() is distinct from v_user_id then
    raise exception 'contractor consent user context does not match the session-bound user';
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
  perform public.app_validate_org_session_binding(v_organization_id);
  if public.app_session_bound_user_id() is distinct from v_user_id then
    raise exception 'embedded signing user context does not match the session-bound user';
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
  perform public.app_validate_org_session_binding(v_organization_id);
  if public.app_session_bound_user_id() is distinct from v_user_id then
    raise exception 'embedded signing completion user context does not match the session-bound user';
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

    -- R-1 reconciliation-gate alignment: the embedded completion IS the simulated provider
    -- confirmation in the synthetic execution environment. Production truth ordering is:
    -- signing completes, provider confirms, reconciliation matches, execution finalizes.
    -- The controlled function compresses this atomically; the matched reconciliation is
    -- therefore recorded honestly here — after envelope completion, before any document
    -- instance may cross into executed states — with the exact synthetic validation
    -- boundary disclosure. Never real provider reconciliation evidence.
    insert into signature_reconciliation_runs(organization_id, signature_envelope_id, run_type, status, provider_payload, completed_at)
    values (
      v_organization_id, v_session.signature_envelope_id,
      'webhook_confirmation', 'matched',
      jsonb_build_object(
        'syntheticSimulation', true,
        'nonbinding', true,
        'simulatedProviderConfirmation', true,
        'validationBoundary', 'deterministic internal synthetic lifecycle validation only; not real provider reconciliation evidence',
        'recordedAtControlPoint', 'legal_complete_contractor_embedded_signing pre-finalization'
      ),
      now()
    );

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
  perform public.app_validate_org_session_binding(v_organization_id);
  if public.app_session_bound_user_id() is distinct from v_user_id then
    raise exception 'embedded signing decline user context does not match the session-bound user';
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

create or replace function legal_withdraw_contractor_consent(
  p_typed_legal_name text,
  p_consent_document_version text,
  p_withdrawal_affirmation boolean,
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
    raise exception 'contractor consent withdrawal requires a contractor database actor';
  end if;
  if v_organization_id is null or v_contractor_id is null or v_user_id is null then
    raise exception 'contractor consent withdrawal requires organization, contractor, and authenticated user context';
  end if;
  perform public.app_validate_org_session_binding(v_organization_id);
  if public.app_session_bound_user_id() is distinct from v_user_id then
    raise exception 'contractor consent withdrawal user context does not match the session-bound user';
  end if;
  if not p_withdrawal_affirmation or not p_identity_assertion then
    raise exception 'withdrawal affirmation and identity assertion must be separate affirmative acts';
  end if;
  if length(btrim(coalesce(p_typed_legal_name, ''))) < 2 then
    raise exception 'typed legal name is required for withdrawal identity evidence';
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

  -- The withdrawal requires a current grant: the latest consent record — the exact read
  -- pattern every consumer uses — must be a grant. Withdrawing twice, or withdrawing consent
  -- never given, is a keyed refusal — never a silent no-op — because the ceremony record is
  -- the legal evidence of the act.
  if coalesce((
    select ecr.action
      from electronic_consent_records ecr
     where ecr.organization_id = v_organization_id
       and ecr.contractor_id = v_contractor_id
       and ecr.consent_type = 'electronic_signatures'
     order by ecr.occurred_at desc, ecr.created_at desc
     limit 1
  ), '') <> 'granted' then
    raise exception 'no current affirmative consent grant exists to withdraw';
  end if;

  v_typed_hash := encode(digest(btrim(p_typed_legal_name), 'sha256'), 'hex');
  v_evidence := jsonb_build_object(
    'separateAffirmativeActs', jsonb_build_object(
      'withdrawalAffirmation', p_withdrawal_affirmation,
      'identityAssertion', p_identity_assertion
    ),
    'typedLegalNameSha256', v_typed_hash,
    'consequencesDisclosed', 'withdrawal stops new electronic signing only; documents already signed remain executed, effective and accessible; re-consent remains available at any time through the same portal; no fee or condition is imposed on withdrawal',
    'capture', jsonb_build_object(
      'ipAddressPresent', coalesce(p_ip_address_present, false),
      'userAgentHash', p_user_agent_hash
    )
  );

  insert into electronic_consent_records(
    organization_id, contractor_id, signatory_id, consent_type, consent_document_version,
    action, consent_method, intent_confirmed, evidence, occurred_at
  ) values (
    v_organization_id, v_contractor_id, null, 'electronic_signatures', p_consent_document_version,
    'withdrawn', 'typed_name_plus_withdrawal_affirmation', false, v_evidence, now()
  ) returning id into v_consent_id;

  insert into legal_workflow_events(organization_id, workflow_instance_id, event_type, actor_type, event_payload)
  select v_organization_id, wi.id, 'electronic_consent_withdrawn', 'contractor',
    jsonb_build_object('consentRecordId', v_consent_id, 'consentVersion', p_consent_document_version)
    from legal_workflow_instances wi
   where wi.organization_id = v_organization_id
     and wi.contractor_id = v_contractor_id
   order by wi.created_at desc
   limit 1;
  return v_consent_id;
end;
$$;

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
  -- Actor-class discrimination: the system lane carries no session by construction (service
  -- mediation, not user attribution), so session binding is enforced for the management lane
  -- only. System-lane callers remain bound by the cross-tenant request-context guard below.
  if v_actor = 'management' then
    perform public.app_validate_org_session_binding(p_organization_id);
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
