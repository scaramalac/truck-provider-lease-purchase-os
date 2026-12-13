-- Signature webhook control-plane extraction.
--
-- The synthetic provider remains the only activated provider. These governed functions keep
-- direct webhook evidence tables closed to anonymous/contractor runtime while independently
-- reproducing signature validation, timestamp validation, dedupe, quarantine, append-only,
-- and reconciliation behavior. Callers never supply a verified boolean. Derived validation
-- material is accepted only as SHA-256 hex secrets derived server-side for the configured
-- endpoint; the database recomputes the HMAC and validates the exact raw body itself. The
-- anonymous execution grant is intentional because public webhook ingestion is a pre-
-- authentication request path, while the database credential remains server-held deployment
-- defense-in-depth rather than an internet-exposed credential.

create or replace function signature_webhook_consume_rate_limit(
  p_rate_key text,
  p_limit integer default 60
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_request_count integer;
  v_hashed_rate_key text;
begin
  if p_rate_key is null or btrim(p_rate_key) = '' or length(p_rate_key) > 512 then
    return false;
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 10000 then
    return false;
  end if;

  v_hashed_rate_key := encode(digest(p_rate_key, 'sha256'), 'hex');

  delete from signature_webhook_rate_limits
   where updated_at < now() - interval '10 minutes';

  insert into signature_webhook_rate_limits(rate_key, window_started_at, request_count, updated_at)
  values(v_hashed_rate_key, now(), 1, now())
  on conflict(rate_key) do update set
    request_count = case
      when signature_webhook_rate_limits.window_started_at <= now() - interval '60 seconds' then 1
      else signature_webhook_rate_limits.request_count + 1
    end,
    window_started_at = case
      when signature_webhook_rate_limits.window_started_at <= now() - interval '60 seconds' then now()
      else signature_webhook_rate_limits.window_started_at
    end,
    updated_at = now()
  returning request_count into v_request_count;

  return v_request_count <= p_limit;
end;
$$;

create or replace function signature_webhook_resolve_configuration(
  p_organization_id uuid,
  p_provider text,
  p_endpoint_identifier text
)
returns table(
  id uuid,
  status text,
  webhook_secret_ref text,
  webhook_endpoint_identifier text,
  environment text
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
begin
  if p_organization_id is null
     or p_provider is null
     or p_provider <> 'synthetic'
     or p_endpoint_identifier is null
     or btrim(p_endpoint_identifier) = '' then
    return;
  end if;

  return query
  select configuration.id,
         configuration.status,
         configuration.webhook_secret_ref,
         configuration.webhook_endpoint_identifier,
         configuration.environment
    from signature_provider_configurations configuration
   where configuration.organization_id = p_organization_id
     and configuration.provider = p_provider
     and configuration.environment = 'synthetic'
     and configuration.status = 'approved_for_sandbox'
     and configuration.webhook_endpoint_identifier = p_endpoint_identifier
   limit 1;
end;
$$;

create or replace function signature_webhook_ingest(
  p_organization_id uuid,
  p_provider text,
  p_endpoint_identifier text,
  p_headers jsonb,
  p_raw_body text,
  p_validation_secrets text[]
)
returns table(
  duplicate boolean,
  accepted boolean,
  intake_id uuid,
  reason text,
  requires_direct_provider_reconciliation boolean,
  evidence_dropped boolean
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_configuration_id uuid;
  v_headers_input jsonb := coalesce(p_headers, '{}'::jsonb);
  v_headers_redacted jsonb;
  v_raw_body_sha256 text;
  v_raw_body_bytes integer;
  v_parsed_body jsonb;
  v_validation_error text;
  v_verification_status text := 'malformed';
  v_processing_status text;
  v_dead_letter_reason text;
  v_envelope_id uuid;
  v_envelope_status text;
  v_event_type text;
  v_provider_event_identifier text;
  v_claimed_provider_envelope_identifier text;
  v_provider_recipient_identifier text;
  v_occurred_at_text text;
  v_occurred_at timestamptz;
  v_payload_hash text;
  v_secret text;
  v_secrets text[];
  v_signature_header text;
  v_normalized_signature text;
  v_expected_signature text;
  v_signature_index integer;
  v_signature_difference integer;
  v_signature_valid boolean := false;
  v_persist_full_payload boolean := false;
  v_persisted_body jsonb;
  v_persisted_event_identifier text;
  v_persisted_envelope_identifier text;
  v_intake_id uuid;
  v_quarantine_count integer;
  v_normalized_status text;
  v_latest_event_at timestamptz;
  v_current_rank integer;
  v_candidate_rank integer;
  v_status_application text := 'not_applicable';
  v_terminal_statuses constant text[] := array['completed','declined','voided','expired','failed','cancelled'];
begin
  if p_organization_id is null
     or p_provider is null
     or p_provider <> 'synthetic'
     or p_endpoint_identifier is null
     or btrim(p_endpoint_identifier) = ''
     or p_raw_body is null then
    return query select false, false, null::uuid, 'webhook endpoint is not configured', false, false;
    return;
  end if;

  select configuration.id into v_configuration_id
    from signature_provider_configurations configuration
   where configuration.organization_id = p_organization_id
     and configuration.provider = p_provider
     and configuration.environment = 'synthetic'
     and configuration.status = 'approved_for_sandbox'
     and configuration.webhook_endpoint_identifier = p_endpoint_identifier
   limit 1;

  if v_configuration_id is null then
    return query select false, false, null::uuid, 'webhook endpoint is not configured', false, false;
    return;
  end if;

  -- Serialize the intake decision for one organization/provider so quarantine-cap counting,
  -- dedupe insertion, and postprocess evidence cannot interleave across concurrent webhooks.
  perform pg_advisory_xact_lock(hashtextextended(p_organization_id::text || ':' || p_provider, 0));

  if jsonb_typeof(v_headers_input) <> 'object' then
    v_headers_input := '{}'::jsonb;
  end if;

  select coalesce(
           jsonb_object_agg(
             lower(header_entry.key),
             case
               when jsonb_typeof(header_entry.value) = 'array'
                 then to_jsonb((select string_agg(array_element.value #>> '{}', ',') from jsonb_array_elements(header_entry.value) array_element(value)))
               else header_entry.value
             end
           ),
           '{}'::jsonb
         )
    into v_headers_redacted
    from jsonb_each(v_headers_input) header_entry(key, value)
   where header_entry.key !~* 'authorization|cookie|secret|token|api[-_]?key|signature|webhook[-_]?endpoint';

  v_raw_body_sha256 := encode(digest(p_raw_body, 'sha256'), 'hex');
  v_raw_body_bytes := octet_length(convert_to(p_raw_body, 'UTF8'));

  if v_raw_body_bytes > 65536 then
    v_validation_error := 'webhook body exceeds maximum size';
    v_verification_status := 'malformed';
  else
    begin
      v_parsed_body := p_raw_body::jsonb;
    exception
      when invalid_text_representation or syntax_error then
        v_validation_error := 'webhook body is invalid JSON';
        v_verification_status := 'malformed';
    end;
  end if;

  if v_validation_error is null then
    v_claimed_provider_envelope_identifier := case when jsonb_typeof(v_parsed_body -> 'envelopeId') = 'string' then v_parsed_body ->> 'envelopeId' else null end;
  end if;

  if v_validation_error is null then
    -- The resolver supports at most active plus previous rotation-overlap material. Larger
    -- caller-controlled arrays fail closed rather than creating anonymous work amplification.
    if cardinality(coalesce(p_validation_secrets, array[]::text[])) <= 2 then
      select array_agg(validation_secret)
        into v_secrets
        from unnest(coalesce(p_validation_secrets, array[]::text[])) validation_secret
       where validation_secret ~ '^[0-9a-f]{64}$';
    end if;

    if v_secrets is null
       or cardinality(v_secrets) = 0
       or cardinality(v_secrets) <> cardinality(coalesce(p_validation_secrets, array[]::text[])) then
      v_validation_error := 'webhook secret reference cannot be resolved server-side';
      v_verification_status := 'invalid_signature';
    else
      v_signature_header := coalesce(
        case when jsonb_typeof(v_headers_input -> 'x-synthetic-signature') = 'array' then v_headers_input -> 'x-synthetic-signature' ->> 0 else v_headers_input ->> 'x-synthetic-signature' end,
        case when jsonb_typeof(v_headers_input -> 'X-Synthetic-Signature') = 'array' then v_headers_input -> 'X-Synthetic-Signature' ->> 0 else v_headers_input ->> 'X-Synthetic-Signature' end,
        case when jsonb_typeof(v_headers_input -> 'X-SYNTHETIC-SIGNATURE') = 'array' then v_headers_input -> 'X-SYNTHETIC-SIGNATURE' ->> 0 else v_headers_input ->> 'X-SYNTHETIC-SIGNATURE' end
      );
      v_normalized_signature := lower(regexp_replace(coalesce(v_signature_header, ''), '^sha256=', '', 'i'));

      foreach v_secret in array v_secrets loop
        v_expected_signature := encode(hmac(p_raw_body, v_secret, 'sha256'), 'hex');
        if v_signature_header is not null and v_normalized_signature ~ '^[0-9a-f]{64}$' then
          -- Fixed-length XOR accumulation avoids content-dependent early exit when comparing
          -- the caller-supplied signature with the database-recomputed HMAC.
          v_signature_difference := 0;
          for v_signature_index in 1..64 loop
            v_signature_difference := v_signature_difference
              | (ascii(substring(v_expected_signature from v_signature_index for 1)) # ascii(substring(v_normalized_signature from v_signature_index for 1)));
          end loop;
          if v_signature_difference = 0 then
            v_signature_valid := true;
            exit;
          end if;
        end if;
      end loop;

      if not v_signature_valid then
        v_validation_error := 'synthetic webhook signature validation failed';
        v_verification_status := 'invalid_signature';
      end if;
    end if;
  end if;

  if v_validation_error is null then
    v_provider_event_identifier := case when jsonb_typeof(v_parsed_body -> 'eventId') = 'string' then v_parsed_body ->> 'eventId' else null end;
    v_event_type := case when jsonb_typeof(v_parsed_body -> 'eventType') = 'string' then v_parsed_body ->> 'eventType' else null end;
    v_occurred_at_text := case when jsonb_typeof(v_parsed_body -> 'occurredAt') = 'string' then v_parsed_body ->> 'occurredAt' else null end;
    v_provider_recipient_identifier := case when jsonb_typeof(v_parsed_body -> 'recipientId') = 'string' then v_parsed_body ->> 'recipientId' else null end;

    if v_occurred_at_text is not null then
      begin
        v_occurred_at := v_occurred_at_text::timestamptz;
      exception
        when invalid_datetime_format or invalid_text_representation or datetime_field_overflow then
          v_occurred_at := null;
      end;
    end if;

    if coalesce(v_provider_event_identifier, '') = ''
       or coalesce(v_claimed_provider_envelope_identifier, '') = ''
       or coalesce(v_event_type, '') = ''
       or v_occurred_at is null then
      v_validation_error := 'synthetic webhook missing required event fields';
      v_verification_status := 'malformed';
    elsif abs(extract(epoch from (now() - v_occurred_at))) > 15 * 60 then
      v_validation_error := 'synthetic webhook timestamp outside allowed freshness window';
      v_verification_status := 'malformed';
    end if;
  end if;

  if v_validation_error is null then
    v_verification_status := 'verified';
  end if;

  v_payload_hash := v_raw_body_sha256;

  if v_validation_error is null then
    select envelope.id, envelope.status
      into v_envelope_id, v_envelope_status
      from signature_envelopes envelope
     where envelope.organization_id = p_organization_id
       and envelope.provider = p_provider
       and envelope.provider_envelope_id = v_claimed_provider_envelope_identifier
     for update;
  end if;

  v_processing_status := case
    when v_verification_status <> 'verified' then 'quarantined'
    when v_envelope_id is not null then 'pending'
    else 'quarantined'
  end;
  v_dead_letter_reason := case
    when v_verification_status <> 'verified' then v_validation_error
    when v_envelope_id is null then 'unknown provider envelope'
    else null
  end;
  v_persist_full_payload := v_verification_status = 'verified' and v_envelope_id is not null;

  -- Retention cleanup stays inside the same atomic ingest lane. Existing append-only triggers
  -- permit deletion only for expired nonverified quarantined rows.
  delete from signature_webhook_intake intake
   where intake.processing_status = 'quarantined'
     and intake.verification_status <> 'verified'
     and intake.retention_expires_at is not null
     and intake.retention_expires_at < now();

  if v_processing_status = 'quarantined' then
    select count(*) into v_quarantine_count
      from signature_webhook_intake intake
     where intake.organization_id = p_organization_id
       and intake.provider = p_provider
       and intake.processing_status = 'quarantined'
       and intake.received_at > now() - interval '1 hour';

    if v_quarantine_count >= 200 then
      return query select false, false, null::uuid, 'quarantined webhook evidence limit exceeded', false, true;
      return;
    end if;
  end if;

  if v_persist_full_payload then
    v_persisted_body := v_parsed_body;
    v_persisted_event_identifier := v_provider_event_identifier;
    v_persisted_envelope_identifier := v_claimed_provider_envelope_identifier;
  else
    v_persisted_body := jsonb_build_object(
      'redacted', true,
      'retentionClass', 'quarantined_metadata_only',
      'rawBodySha256', v_raw_body_sha256,
      'rawBodyBytes', v_raw_body_bytes,
      'boundary', 'quarantined webhook payload bytes are not retained; verified matching-envelope payloads are retained for nonproduction audit evidence only'
    );
    v_persisted_event_identifier := case
      when v_validation_error is null and nullif(v_provider_event_identifier, '') is not null
        then 'sha256:' || encode(digest(v_provider_event_identifier, 'sha256'), 'hex')
      else null
    end;
    v_persisted_envelope_identifier := case
      when nullif(v_claimed_provider_envelope_identifier, '') is not null
        then 'sha256:' || encode(digest(v_claimed_provider_envelope_identifier, 'sha256'), 'hex')
      else null
    end;
  end if;

  insert into signature_webhook_intake(
    organization_id,
    provider,
    provider_event_identifier,
    signature_envelope_id,
    headers_redacted,
    raw_body,
    raw_body_sha256,
    verification_status,
    processing_status,
    dead_letter_reason,
    claimed_provider_envelope_id,
    retention_expires_at
  ) values(
    p_organization_id,
    p_provider,
    v_persisted_event_identifier,
    v_envelope_id,
    v_headers_redacted,
    v_persisted_body,
    v_raw_body_sha256,
    v_verification_status,
    v_processing_status,
    v_dead_letter_reason,
    v_persisted_envelope_identifier,
    case when v_processing_status = 'quarantined' then now() + interval '30 days' else null end
  )
  on conflict(organization_id, provider, provider_event_identifier) do nothing
  returning id into v_intake_id;

  if v_intake_id is null then
    return query select true, false, null::uuid, 'duplicate provider event identifier', false, false;
    return;
  end if;

  if v_verification_status = 'verified' and v_envelope_id is not null then
    insert into signature_events(
      organization_id,
      signature_envelope_id,
      provider,
      event_type,
      actor_type,
      provider_event_identifier,
      payload_hash,
      occurred_at,
      synthetic
    ) values(
      p_organization_id,
      v_envelope_id,
      p_provider,
      v_event_type,
      'provider',
      v_provider_event_identifier,
      v_payload_hash,
      v_occurred_at,
      true
    )
    on conflict(organization_id, provider, event_type, provider_event_identifier) do nothing;

    v_normalized_status := case
      when v_event_type in ('sent','delivered','completed','declined','voided','expired','cancelled') then v_event_type
      when v_event_type = 'signed' then 'partially_signed'
      else null
    end;

    if v_normalized_status is not null then
      select max(signature_event.occurred_at)
        into v_latest_event_at
        from signature_events signature_event
       where signature_event.organization_id = p_organization_id
         and signature_event.signature_envelope_id = v_envelope_id
         and signature_event.provider = p_provider
         and signature_event.event_type in ('sent','delivered','signed','completed','declined','voided','expired','cancelled');

      v_current_rank := case v_envelope_status
        when 'draft' then 0
        when 'created' then 1
        when 'sent' then 2
        when 'delivered' then 3
        when 'partially_signed' then 4
        when 'completed' then 5
        when 'declined' then 5
        when 'voided' then 5
        when 'expired' then 5
        when 'failed' then 5
        when 'cancelled' then 5
        else 0
      end;
      v_candidate_rank := case v_normalized_status
        when 'draft' then 0
        when 'created' then 1
        when 'sent' then 2
        when 'delivered' then 3
        when 'partially_signed' then 4
        when 'completed' then 5
        when 'declined' then 5
        when 'voided' then 5
        when 'expired' then 5
        when 'failed' then 5
        when 'cancelled' then 5
        else 0
      end;

      if v_envelope_status = any(v_terminal_statuses) then
        v_status_application := 'ignored_existing_terminal';
      elsif v_latest_event_at is not null and v_occurred_at < v_latest_event_at then
        v_status_application := 'ignored_stale_event';
      elsif v_normalized_status = any(v_terminal_statuses) then
        update signature_envelopes envelope
           set status = v_normalized_status,
               updated_at = now()
         where envelope.organization_id = p_organization_id
           and envelope.id = v_envelope_id
           and envelope.status <> all(v_terminal_statuses);
        v_status_application := 'terminal_applied';
      elsif v_candidate_rank > v_current_rank or (v_candidate_rank = v_current_rank and v_normalized_status = 'partially_signed') then
        update signature_envelopes envelope
           set status = v_normalized_status,
               updated_at = now()
         where envelope.organization_id = p_organization_id
           and envelope.id = v_envelope_id
           and envelope.status <> all(v_terminal_statuses);
        v_status_application := 'progress_applied';
      else
        v_status_application := 'ignored_nonprogressing_event';
      end if;
    end if;

    insert into signature_reconciliation_runs(
      organization_id,
      signature_envelope_id,
      run_type,
      status,
      provider_payload,
      completed_at
    ) values(
      p_organization_id,
      v_envelope_id,
      'webhook_confirmation',
      'completed',
      jsonb_build_object(
        'providerEventIdentifier', v_provider_event_identifier,
        'eventType', v_event_type,
        'statusApplication', v_status_application,
        'requiresDirectProviderReconciliation', true
      ),
      now()
    );

    update signature_webhook_intake intake
       set processing_status = 'processed',
           processed_at = now()
     where intake.organization_id = p_organization_id
       and intake.id = v_intake_id;

    insert into signature_webhook_processing_events(
      organization_id,
      signature_webhook_intake_id,
      event_type,
      status,
      details
    ) values(
      p_organization_id,
      v_intake_id,
      'verified_webhook_accepted',
      'processed',
      jsonb_build_object('eventType', v_event_type, 'requiresDirectProviderReconciliation', true)
    );

    return query select false, true, v_intake_id, null::text, true, false;
    return;
  end if;

  insert into signature_webhook_processing_events(
    organization_id,
    signature_webhook_intake_id,
    event_type,
    status,
    details
  ) values(
    p_organization_id,
    v_intake_id,
    'webhook_quarantined',
    'quarantined',
    jsonb_build_object('reason', v_dead_letter_reason)
  );

  return query select false, false, v_intake_id, v_dead_letter_reason, false, false;
end;
$$;

-- Machine-governed execution registry. Anonymous execution is required only for the public
-- pre-authentication webhook request path; management, contractor, and controlled-system
-- direct execution remain unnecessary in this migration slice.
insert into runtime_security_definer_function_policy(
  function_identity,
  allow_runtime_execute,
  allow_management_execute,
  allow_contractor_execute,
  allow_system_execute,
  allow_anonymous_execute,
  rationale,
  migration_version
) values
  ('public.signature_webhook_consume_rate_limit(text, integer)',false,false,false,false,true,'public webhook request runtime consumes a hashed fixed-window rate limit without direct table access','0227'),
  ('public.signature_webhook_resolve_configuration(uuid, text, text)',false,false,false,false,true,'public webhook request runtime resolves only approved exact-endpoint synthetic configuration metadata','0227'),
  ('public.signature_webhook_ingest(uuid, text, text, jsonb, text, text[])',false,false,false,false,true,'public webhook request runtime ingests evidence only after database-reproduced signature and timestamp validation','0227')
on conflict(function_identity) do nothing;

-- Keep webhook evidence control-plane tables out of request-actor direct access. System rows
-- intentionally retain their existing transitional direct privileges because application CUT
-- is a separate lane; this migration adds the governed replacement surface without breaking
-- the currently integrated service path. Processing-event read grants for anonymous and
-- contractor had no verified request-path consumer, so they are narrowed now.
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,select_columns,rationale,migration_version)
values
  ('signature_webhook_processing_events','anonymous','no_access',null,'anonymous webhook request runtime uses governed ingest functions and has no direct processing-event dependency','0227'),
  ('signature_webhook_processing_events','contractor','no_access',null,'contractor runtime has no direct webhook processing-event dependency','0227'),
  ('signature_webhook_processing_events','management','read_only',null,'management may review tenant-scoped webhook processing events only','0227')
on conflict(table_name,actor_class) do update set
  privilege_mode=excluded.privilege_mode,
  select_columns=excluded.select_columns,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;
