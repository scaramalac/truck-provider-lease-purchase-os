import '../load-env-helper';
import { createHmac } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { sha256Hex } from '@/lib/legal-workflow/signature-provider';
import { firstOrganization, firstUser, suffix } from './helpers';

type IngestResult = {
  duplicate: boolean;
  accepted: boolean;
  intake_id: string | null;
  reason: string | null;
  requires_direct_provider_reconciliation: boolean | null;
  evidence_dropped: boolean | null;
};

function anonymousDb<T>(fn: (db: PoolClient) => Promise<T>) {
  return withDbContext({ actorType: 'anonymous' }, fn);
}

async function approvedConfiguration(organizationId: string) {
  const approverId = await firstUser();
  await systemDb(async (db) => db.query(
    `update signature_provider_configurations
        set status='approved_for_sandbox',sandbox_approved_by=$1,sandbox_approved_at=now()
      where organization_id=$2 and provider='synthetic' and environment='synthetic'`,
    [approverId, organizationId]
  ));
  return systemDb(async (db) => db.query<{
    id: string;
    status: string;
    webhook_secret_ref: string;
    webhook_endpoint_identifier: string;
    environment: string;
  }>(
    `select id,status,webhook_secret_ref,webhook_endpoint_identifier,environment
       from signature_provider_configurations
      where organization_id=$1 and provider='synthetic' and environment='synthetic'`,
    [organizationId]
  ).then((result) => {
    if (!result.rows[0]) throw new Error('synthetic webhook configuration missing');
    return result.rows[0];
  }));
}

function derivedSecret(organizationId: string, endpointIdentifier: string, masterSecret = 'database-control-plane-test-master') {
  return createHmac('sha256', masterSecret).update(`${organizationId}:synthetic:${endpointIdentifier}`).digest('hex');
}

function webhookBody(input: { eventId: string; envelopeId: string; eventType?: string; occurredAt?: string }) {
  return JSON.stringify({
    eventId: input.eventId,
    envelopeId: input.envelopeId,
    eventType: input.eventType ?? 'sent',
    occurredAt: input.occurredAt ?? new Date().toISOString()
  });
}

function signatureFor(body: string, secret: string) {
  return createHmac('sha256', secret).update(body).digest('hex');
}

async function ingest(input: {
  organizationId: string;
  endpointIdentifier: string;
  body: string;
  secret: string;
  signature?: string;
  headers?: Record<string, string>;
}) {
  return anonymousDb(async (db) => {
    const result = await db.query<IngestResult>(
      `select *
         from signature_webhook_ingest($1,$2,$3,$4::jsonb,$5,$6::text[])`,
      [
        input.organizationId,
        'synthetic',
        input.endpointIdentifier,
        JSON.stringify({ 'x-synthetic-signature': input.signature ?? signatureFor(input.body, input.secret), authorization: 'Bearer must-not-persist', ...(input.headers ?? {}) }),
        input.body,
        [input.secret]
      ]
    );
    if (!result.rows[0]) throw new Error('signature_webhook_ingest returned no result row');
    return result.rows[0];
  });
}

async function createMatchingEnvelope(organizationId: string) {
  return systemDb(async (db) => {
    const workflow = await db.query<{ id: string }>(
      `select id from legal_workflow_instances where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    );
    if (!workflow.rows[0]) throw new Error('seed legal workflow instance missing');
    const key = `webhook-control-plane-${suffix()}`;
    const request = await db.query<{ id: string }>(
      `insert into signature_requests(organization_id,workflow_instance_id,idempotency_key)
       values($1,$2,$3) returning id`,
      [organizationId, workflow.rows[0].id, key]
    );
    const providerEnvelopeId = `synthetic-envelope-${suffix()}`;
    const envelope = await db.query<{ id: string; provider_envelope_id: string; status: string }>(
      `insert into signature_envelopes(organization_id,signature_request_id,provider,provider_envelope_id,status,created_at,updated_at)
       values($1,$2,'synthetic',$3,'created','2000-01-01T00:00:00Z','2000-01-01T00:00:00Z') returning id,provider_envelope_id,status`,
      [organizationId, request.rows[0]!.id, providerEnvelopeId]
    );
    return envelope.rows[0]!;
  });
}

async function createIsolatedOrganization(label: string) {
  return systemDb(async (db) => (await db.query<{ id: string }>(
    `insert into organizations(legal_name,organization_type) values($1,'equipment_lessor') returning id`,
    [`${label} ${suffix()}`]
  )).rows[0]!.id);
}

async function intakeRow(organizationId: string, providerEventIdentifier: string | null) {
  return systemDb(async (db) => db.query<{
    verification_status: string;
    processing_status: string;
    raw_body: Record<string, unknown>;
    headers_redacted: Record<string, unknown>;
    dead_letter_reason: string | null;
    claimed_provider_envelope_id: string | null;
    signature_envelope_id: string | null;
  }>(
    `select verification_status,processing_status,raw_body,headers_redacted,dead_letter_reason,claimed_provider_envelope_id,signature_envelope_id
       from signature_webhook_intake
      where organization_id=$1 and provider_event_identifier is not distinct from $2
      order by received_at desc limit 1`,
    [organizationId, providerEventIdentifier]
  ).then((result) => result.rows[0]));
}

async function intakeRowById(intakeId: string | null) {
  expect(intakeId).toBeTruthy();
  return systemDb(async (db) => db.query<{
    verification_status: string;
    processing_status: string;
    provider_event_identifier: string | null;
    claimed_provider_envelope_id: string | null;
    raw_body: Record<string, unknown>;
    headers_redacted: Record<string, unknown>;
  }>(
    `select verification_status,processing_status,provider_event_identifier,claimed_provider_envelope_id,raw_body,headers_redacted from signature_webhook_intake where id=$1`,
    [intakeId]
  ).then((result) => result.rows[0]));
}

describe('signature webhook control-plane functions', () => {
  it('independently validates a matching synthetic webhook and atomically writes event, status, reconciliation, and intake evidence', async () => {
    const organizationId = await firstOrganization();
    const configuration = await approvedConfiguration(organizationId);
    const envelope = await createMatchingEnvelope(organizationId);
    const secret = derivedSecret(organizationId, configuration.webhook_endpoint_identifier);
    const eventId = `evt-db-valid-${suffix()}`;
    const body = webhookBody({ eventId, envelopeId: envelope.provider_envelope_id, eventType: 'completed' });

    const result = await ingest({ organizationId, endpointIdentifier: configuration.webhook_endpoint_identifier, body, secret });
    expect(result).toMatchObject({ duplicate: false, accepted: true, evidence_dropped: false, requires_direct_provider_reconciliation: true });
    expect(result.intake_id).toBeTruthy();

    const stored = await intakeRow(organizationId, eventId);
    expect(stored).toMatchObject({ verification_status: 'verified', processing_status: 'processed', signature_envelope_id: envelope.id });
    expect(stored!.raw_body).toMatchObject({ eventId, envelopeId: envelope.provider_envelope_id, eventType: 'completed' });
    expect(stored!.headers_redacted.authorization).toBeUndefined();
    expect(stored!.headers_redacted['x-synthetic-signature']).toBeUndefined();

    const evidence = await systemDb(async (db) => db.query<{
      envelope_status: string;
      signature_event_count: string;
      reconciliation_count: string;
      processing_event_count: string;
      status_application: string;
    }>(
      `select envelope.status envelope_status,
              (select count(*)::text from signature_events where organization_id=$1 and signature_envelope_id=$2 and provider_event_identifier=$3) signature_event_count,
              (select count(*)::text from signature_reconciliation_runs where organization_id=$1 and signature_envelope_id=$2 and run_type='webhook_confirmation') reconciliation_count,
              (select count(*)::text from signature_webhook_processing_events where signature_webhook_intake_id=$4 and event_type='verified_webhook_accepted') processing_event_count,
              (select provider_payload->>'statusApplication' from signature_reconciliation_runs where organization_id=$1 and signature_envelope_id=$2 and run_type='webhook_confirmation' order by created_at desc limit 1) status_application
         from signature_envelopes envelope where organization_id=$1 and envelope.id=$2`,
      [organizationId, envelope.id, eventId, result.intake_id]
    ));
    expect(evidence.rows[0]).toMatchObject({
      envelope_status: 'completed',
      signature_event_count: '1',
      reconciliation_count: '1',
      processing_event_count: '1',
      status_application: 'terminal_applied'
    });
  });

  it('rejects invalid signatures, stale timestamps, and malformed bodies without trusting caller verification state', async () => {
    const organizationId = await firstOrganization();
    const configuration = await approvedConfiguration(organizationId);
    const secret = derivedSecret(organizationId, configuration.webhook_endpoint_identifier);

    const invalidEvent = `evt-db-invalid-${suffix()}`;
    const invalidBody = webhookBody({ eventId: invalidEvent, envelopeId: `unknown-${suffix()}` });
    const invalid = await ingest({ organizationId, endpointIdentifier: configuration.webhook_endpoint_identifier, body: invalidBody, secret, signature: '0'.repeat(64) });
    expect(invalid).toMatchObject({ accepted: false, duplicate: false, reason: 'synthetic webhook signature validation failed' });
    const invalidStored = (await intakeRowById(invalid.intake_id))!;
    expect(invalidStored).toMatchObject({ verification_status: 'invalid_signature', provider_event_identifier: null });
    expect(invalidStored.raw_body).toMatchObject({ redacted: true, retentionClass: 'quarantined_metadata_only', rawBodySha256: sha256Hex(invalidBody), rawBodyBytes: Buffer.byteLength(invalidBody) });
    expect(invalidStored.headers_redacted.authorization).toBeUndefined();
    expect(invalidStored.headers_redacted['x-synthetic-signature']).toBeUndefined();
    expect(invalidStored.claimed_provider_envelope_id).toMatch(/^sha256:[0-9a-f]{64}$/);

    const staleEvent = `evt-db-stale-${suffix()}`;
    const staleBody = webhookBody({ eventId: staleEvent, envelopeId: `unknown-${suffix()}`, occurredAt: new Date(Date.now() - 20 * 60 * 1000).toISOString() });
    const stale = await ingest({ organizationId, endpointIdentifier: configuration.webhook_endpoint_identifier, body: staleBody, secret });
    expect(stale).toMatchObject({ accepted: false, reason: 'synthetic webhook timestamp outside allowed freshness window' });
    expect((await intakeRowById(stale.intake_id))!).toMatchObject({ verification_status: 'malformed', provider_event_identifier: null });

    const malformedBody = `{"eventId":"evt-db-malformed-${suffix()}","envelopeId":`;
    const malformed = await ingest({ organizationId, endpointIdentifier: configuration.webhook_endpoint_identifier, body: malformedBody, secret });
    expect(malformed).toMatchObject({ accepted: false, reason: 'webhook body is invalid JSON' });
    expect(malformed.intake_id).toBeTruthy();

    const previousSecret = derivedSecret(organizationId, configuration.webhook_endpoint_identifier, 'database-control-plane-previous-master');
    const rotationEvent = `evt-db-rotation-${suffix()}`;
    const rotationBody = webhookBody({ eventId: rotationEvent, envelopeId: `unknown-${suffix()}` });
    const rotationSignature = signatureFor(rotationBody, previousSecret);
    const rotation = await anonymousDb(async (db) => (await db.query<IngestResult>(
      `select * from signature_webhook_ingest($1,$2,$3,$4::jsonb,$5,$6::text[])`,
      [organizationId, 'synthetic', configuration.webhook_endpoint_identifier, JSON.stringify({ 'x-synthetic-signature': rotationSignature }), rotationBody, [secret, previousSecret]]
    )).rows[0]!);
    expect(rotation).toMatchObject({ accepted: false, duplicate: false, reason: 'unknown provider envelope' });

    const interfaceColumns = await systemDb(async (db) => db.query<{ argument_names: string[] }>(
      `select p.proargnames argument_names from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='signature_webhook_ingest'`
    ));
    expect(interfaceColumns.rows[0]!.argument_names).not.toContain('verified');
    expect(interfaceColumns.rows[0]!.argument_names).not.toContain('p_verified');
  });

  it('deduplicates replayed provider event identifiers without inserting duplicate evidence', async () => {
    const organizationId = await firstOrganization();
    const configuration = await approvedConfiguration(organizationId);
    const secret = derivedSecret(organizationId, configuration.webhook_endpoint_identifier);
    const eventId = `evt-db-replay-${suffix()}`;
    const body = webhookBody({ eventId, envelopeId: `unknown-${suffix()}` });

    const first = await ingest({ organizationId, endpointIdentifier: configuration.webhook_endpoint_identifier, body, secret });
    const replay = await ingest({ organizationId, endpointIdentifier: configuration.webhook_endpoint_identifier, body, secret });
    expect(first).toMatchObject({ accepted: false, duplicate: false, reason: 'unknown provider envelope' });
    expect(replay).toMatchObject({ accepted: false, duplicate: true, reason: 'duplicate provider event identifier' });

    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from signature_webhook_intake where organization_id=$1 and provider='synthetic' and provider_event_identifier=$2`,
      [organizationId, `sha256:${sha256Hex(eventId)}`]
    ));
    expect(Number(count.rows[0]!.count)).toBe(1);
  });

  it('enforces quarantine cap atomically and purges only expired nonverified quarantine rows', async () => {
    const organizationId = await createIsolatedOrganization('Webhook SQL Quarantine');
    const configuration = await approvedConfiguration(organizationId);
    const secret = derivedSecret(organizationId, configuration.webhook_endpoint_identifier);
    await systemDb(async (db) => {
      for (let index = 0; index < 200; index += 1) {
        await db.query(
          `insert into signature_webhook_intake(organization_id,provider,provider_event_identifier,headers_redacted,raw_body,raw_body_sha256,verification_status,processing_status,dead_letter_reason,retention_expires_at)
           values($1,'synthetic',$2,'{}'::jsonb,'{}'::jsonb,repeat('a',64),'malformed','quarantined','synthetic cap fixture',now()+interval '30 days')`,
          [organizationId, `sql-cap-fixture-${index}`]
        );
      }
    });

    const eventId = `evt-db-cap-${suffix()}`;
    const body = webhookBody({ eventId, envelopeId: `unknown-${suffix()}` });
    const result = await ingest({ organizationId, endpointIdentifier: configuration.webhook_endpoint_identifier, body, secret });
    expect(result).toMatchObject({ accepted: false, evidence_dropped: true, reason: 'quarantined webhook evidence limit exceeded' });
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from signature_webhook_intake where organization_id=$1`,
      [organizationId]
    ));
    expect(Number(count.rows[0]!.count)).toBe(200);

    await systemDb(async (db) => db.query(
      `update signature_webhook_intake set retention_expires_at=now()-interval '1 minute' where organization_id=$1 and provider_event_identifier='sql-cap-fixture-0'`,
      [organizationId]
    ));
    const purgeEventId = `evt-db-purge-${suffix()}`;
    const purgeBody = webhookBody({ eventId: purgeEventId, envelopeId: `unknown-${suffix()}` });
    const purgeResult = await ingest({ organizationId, endpointIdentifier: configuration.webhook_endpoint_identifier, body: purgeBody, secret });
    expect(purgeResult).toMatchObject({ accepted: false, evidence_dropped: false, reason: 'unknown provider envelope' });
    const purgeEvidence = await systemDb(async (db) => db.query<{ expired_count: string; inserted_count: string }>(
      `select count(*) filter(where provider_event_identifier='sql-cap-fixture-0')::text expired_count,
              count(*) filter(where provider_event_identifier=$2)::text inserted_count
         from signature_webhook_intake where organization_id=$1`,
      [organizationId, `sha256:${sha256Hex(purgeEventId)}`]
    ));
    expect(purgeEvidence.rows[0]).toMatchObject({ expired_count: '0', inserted_count: '1' });
  });

  it('consumes fixed-window rate limits through a prehashed key while anonymous runtime has no direct table access', async () => {
    const rateKey = `sql-rate-${suffix()}`;
    await anonymousDb(async (db) => {
      for (let index = 0; index < 60; index += 1) {
        expect((await db.query<{ signature_webhook_consume_rate_limit: boolean }>(`select signature_webhook_consume_rate_limit($1,60)`, [sha256Hex(rateKey)])).rows[0]!.signature_webhook_consume_rate_limit).toBe(true);
      }
      expect((await db.query<{ signature_webhook_consume_rate_limit: boolean }>(`select signature_webhook_consume_rate_limit($1,60)`, [sha256Hex(rateKey)])).rows[0]!.signature_webhook_consume_rate_limit).toBe(false);
      expect((await db.query<{ signature_webhook_consume_rate_limit: boolean }>(`select signature_webhook_consume_rate_limit($1,60)`, [rateKey])).rows[0]!.signature_webhook_consume_rate_limit).toBe(false);
    });

    const stored = await systemDb(async (db) => db.query<{ rate_key: string; request_count: number }>(
      `select rate_key,request_count from signature_webhook_rate_limits where rate_key=$1`,
      [sha256Hex(rateKey)]
    ));
    expect(stored.rows[0]).toMatchObject({ rate_key: sha256Hex(rateKey), request_count: 61 });
    expect(stored.rows[0]!.rate_key).not.toContain(rateKey);
    const rawKeyRows = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from signature_webhook_rate_limits where rate_key=$1`, [rateKey]));
    expect(Number(rawKeyRows.rows[0]!.count)).toBe(0);

    for (const table of ['signature_webhook_rate_limits', 'signature_provider_configurations', 'signature_webhook_intake', 'signature_webhook_processing_events', 'signature_reconciliation_runs']) {
      await expect(anonymousDb(async (db) => db.query(`select * from ${table} limit 1`))).rejects.toThrow(/permission denied/);
    }

    const functionPolicy = await systemDb(async (db) => db.query<{
      function_identity: string;
      allow_management_execute: boolean;
      allow_contractor_execute: boolean;
      allow_system_execute: boolean;
      allow_anonymous_execute: boolean;
    }>(
      `select function_identity,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute
         from runtime_security_definer_function_policy where function_identity like 'public.signature_webhook_%' order by function_identity`
    ));
    expect(functionPolicy.rows).toHaveLength(3);
    for (const row of functionPolicy.rows) {
      expect(row).toMatchObject({ allow_management_execute: false, allow_contractor_execute: false, allow_system_execute: false, allow_anonymous_execute: true });
    }
  });

  it('resolves only approved exact-endpoint synthetic configuration and fails other providers closed', async () => {
    const organizationId = await firstOrganization();
    const configuration = await approvedConfiguration(organizationId);
    const resolved = await anonymousDb(async (db) => db.query(
      `select * from signature_webhook_resolve_configuration($1,'synthetic',$2)`,
      [organizationId, configuration.webhook_endpoint_identifier]
    ));
    expect(resolved.rows).toHaveLength(1);
    expect(resolved.rows[0]).toMatchObject({
      id: configuration.id,
      status: 'approved_for_sandbox',
      webhook_secret_ref: 'secret:env:SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET',
      environment: 'synthetic'
    });

    const wrongEndpoint = await anonymousDb(async (db) => db.query(
      `select * from signature_webhook_resolve_configuration($1,'synthetic',$2)`,
      [organizationId, 'wrong-endpoint']
    ));
    expect(wrongEndpoint.rows).toHaveLength(0);

    const otherProvider = await anonymousDb(async (db) => db.query(
      `select * from signature_webhook_resolve_configuration($1,'esign_provider_a',$2)`,
      [organizationId, configuration.webhook_endpoint_identifier]
    ));
    expect(otherProvider.rows).toHaveLength(0);

    const blockedIngest = await ingest({
      organizationId,
      endpointIdentifier: 'wrong-endpoint',
      body: webhookBody({ eventId: `evt-db-wrong-endpoint-${suffix()}`, envelopeId: 'unknown' }),
      secret: derivedSecret(organizationId, configuration.webhook_endpoint_identifier)
    });
    expect(blockedIngest).toMatchObject({ accepted: false, reason: 'webhook endpoint is not configured', evidence_dropped: false });
  });

  it('registers exact migration-owned governed interfaces with anonymous-only execution policy', async () => {
    const functions = await systemDb(async (db) => db.query<{
      function_identity: string;
      security_definer: boolean;
      volatility: string;
      config: string | null;
      owner: string;
    }>(
      `select format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes)) function_identity,
              p.prosecdef security_definer,
              p.provolatile volatility,
              array_to_string(p.proconfig,'|') config,
              pg_get_userbyid(p.proowner) owner
         from pg_proc p
         join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='public'
          and p.proname in ('signature_webhook_consume_rate_limit','signature_webhook_resolve_configuration','signature_webhook_ingest')
        order by function_identity`
    ));
    const migrationOwner = new URL(process.env.MIGRATION_DATABASE_URL!).username;
    expect(functions.rows).toEqual([
      { function_identity: 'public.signature_webhook_consume_rate_limit(text, integer)', security_definer: true, volatility: 'v', config: 'search_path=pg_catalog, public', owner: migrationOwner },
      { function_identity: 'public.signature_webhook_ingest(uuid, text, text, jsonb, text, text[])', security_definer: true, volatility: 'v', config: 'search_path=pg_catalog, public', owner: migrationOwner },
      { function_identity: 'public.signature_webhook_resolve_configuration(uuid, text, text)', security_definer: true, volatility: 's', config: 'search_path=pg_catalog, public', owner: migrationOwner }
    ]);

    const policy = await systemDb(async (db) => db.query<{
      function_identity: string;
      allow_runtime_execute: boolean;
      allow_management_execute: boolean;
      allow_contractor_execute: boolean;
      allow_system_execute: boolean;
      allow_anonymous_execute: boolean;
    }>(
      `select function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute
         from runtime_security_definer_function_policy
        where function_identity like 'public.signature_webhook_%'
        order by function_identity`
    ));
    expect(policy.rows).toEqual([
      { function_identity: 'public.signature_webhook_consume_rate_limit(text, integer)', allow_runtime_execute: false, allow_management_execute: false, allow_contractor_execute: false, allow_system_execute: false, allow_anonymous_execute: true },
      { function_identity: 'public.signature_webhook_ingest(uuid, text, text, jsonb, text, text[])', allow_runtime_execute: false, allow_management_execute: false, allow_contractor_execute: false, allow_system_execute: false, allow_anonymous_execute: true },
      { function_identity: 'public.signature_webhook_resolve_configuration(uuid, text, text)', allow_runtime_execute: false, allow_management_execute: false, allow_contractor_execute: false, allow_system_execute: false, allow_anonymous_execute: true }
    ]);
  });

  it('resets expired rate windows, isolates independent keys, cleans only expired rows, and preserves atomic concurrent counting', async () => {
    const tag = suffix();
    const resetKey = sha256Hex(`rate-reset-${tag}`);
    const independentKey = sha256Hex(`rate-independent-${tag}`);
    const cleanupKey = sha256Hex(`rate-cleanup-${tag}`);
    const expiredKey = sha256Hex(`rate-expired-${tag}`);
    const retainedKey = sha256Hex(`rate-retained-${tag}`);
    const consume = (key: string) => anonymousDb(async (db) => (await db.query<{ allowed: boolean }>(
      `select public.signature_webhook_consume_rate_limit($1,60) allowed`,
      [key]
    )).rows[0]!.allowed);

    expect(await consume(resetKey)).toBe(true);
    expect(await consume(independentKey)).toBe(true);
    await systemDb(async (db) => db.query(
      `update signature_webhook_rate_limits set window_started_at=now()-interval '61 seconds',request_count=60 where rate_key=$1`,
      [resetKey]
    ));
    expect(await consume(resetKey)).toBe(true);
    expect(await consume(independentKey)).toBe(true);
    const counts = await systemDb(async (db) => db.query<{ rate_key: string; request_count: number }>(
      `select rate_key,request_count from signature_webhook_rate_limits where rate_key=any($1::text[])`,
      [[resetKey, independentKey]]
    ));
    expect(Object.fromEntries(counts.rows.map((row) => [row.rate_key, row.request_count]))).toMatchObject({ [resetKey]: 1, [independentKey]: 2 });

    await systemDb(async (db) => db.query(
      `insert into signature_webhook_rate_limits(rate_key,window_started_at,request_count,updated_at)
       values($1,now()-interval '20 minutes',1,now()-interval '11 minutes'),($2,now(),7,now())`,
      [expiredKey, retainedKey]
    ));
    expect(await consume(cleanupKey)).toBe(true);
    const cleanupRows = await systemDb(async (db) => db.query<{ rate_key: string }>(
      `select rate_key from signature_webhook_rate_limits where rate_key=any($1::text[]) order by rate_key`,
      [[expiredKey, retainedKey]]
    ));
    expect(cleanupRows.rows.map((row) => row.rate_key)).toEqual([retainedKey]);

    const concurrentKey = sha256Hex(`rate-concurrent-${tag}`);
    const concurrentResults = await Promise.all(Array.from({ length: 20 }, () => consume(concurrentKey)));
    expect(concurrentResults).toEqual(Array.from({ length: 20 }, () => true));
    const concurrentCount = await systemDb(async (db) => db.query<{ request_count: number }>(
      `select request_count from signature_webhook_rate_limits where rate_key=$1`,
      [concurrentKey]
    ));
    expect(concurrentCount.rows[0]!.request_count).toBe(20);
  });

  it('quarantines oversized webhook bodies without retaining payload bytes', async () => {
    const organizationId = await firstOrganization();
    const configuration = await approvedConfiguration(organizationId);
    const secret = derivedSecret(organizationId, configuration.webhook_endpoint_identifier);
    const body = `{"eventId":"evt-db-oversized-${suffix()}","padding":"${'x'.repeat(65536)}"}`;
    const result = await ingest({ organizationId, endpointIdentifier: configuration.webhook_endpoint_identifier, body, secret });
    expect(result).toMatchObject({ accepted: false, duplicate: false, reason: 'webhook body exceeds maximum size', evidence_dropped: false });
    const stored = (await intakeRowById(result.intake_id))!;
    expect(stored.verification_status).toBe('malformed');
    expect(stored.raw_body).toMatchObject({ redacted: true, rawBodySha256: sha256Hex(body), rawBodyBytes: Buffer.byteLength(body) });
  });

  it('prevents cross-tenant envelope use and preserves terminal/watermark status progression', async () => {
    const sourceOrganizationId = await firstOrganization();
    const sourceConfiguration = await approvedConfiguration(sourceOrganizationId);
    const foreignEnvelope = await createMatchingEnvelope(sourceOrganizationId);
    const targetOrganizationId = await createIsolatedOrganization('Webhook SQL Cross Tenant');
    const targetConfiguration = await approvedConfiguration(targetOrganizationId);
    const targetSecret = derivedSecret(targetOrganizationId, targetConfiguration.webhook_endpoint_identifier);
    const crossTenantBody = webhookBody({ eventId: `evt-db-cross-tenant-${suffix()}`, envelopeId: foreignEnvelope.provider_envelope_id });
    const crossTenant = await ingest({ organizationId: targetOrganizationId, endpointIdentifier: targetConfiguration.webhook_endpoint_identifier, body: crossTenantBody, secret: targetSecret });
    expect(crossTenant).toMatchObject({ accepted: false, reason: 'unknown provider envelope' });

    const organizationId = await firstOrganization();
    const configuration = await approvedConfiguration(organizationId);
    const secret = derivedSecret(organizationId, configuration.webhook_endpoint_identifier);
    const envelope = await createMatchingEnvelope(organizationId);
    const sentAt = new Date();
    const sent = await ingest({
      organizationId,
      endpointIdentifier: configuration.webhook_endpoint_identifier,
      body: webhookBody({ eventId: `evt-db-watermark-sent-${suffix()}`, envelopeId: envelope.provider_envelope_id, eventType: 'sent', occurredAt: sentAt.toISOString() }),
      secret
    });
    expect(sent.accepted).toBe(true);

    const staleCompleted = await ingest({
      organizationId,
      endpointIdentifier: configuration.webhook_endpoint_identifier,
      body: webhookBody({ eventId: `evt-db-watermark-stale-${suffix()}`, envelopeId: envelope.provider_envelope_id, eventType: 'completed', occurredAt: new Date(sentAt.getTime() - 60_000).toISOString() }),
      secret
    });
    expect(staleCompleted.accepted).toBe(true);
    let evidence = await systemDb(async (db) => db.query<{ status: string; status_application: string }>(
      `select envelope.status,(select provider_payload->>'statusApplication' from signature_reconciliation_runs where signature_envelope_id=$1 order by created_at desc limit 1) status_application
         from signature_envelopes envelope where id=$1`,
      [envelope.id]
    ));
    expect(evidence.rows[0]).toEqual({ status: 'sent', status_application: 'ignored_stale_event' });

    const freshCompleted = await ingest({
      organizationId,
      endpointIdentifier: configuration.webhook_endpoint_identifier,
      body: webhookBody({ eventId: `evt-db-watermark-complete-${suffix()}`, envelopeId: envelope.provider_envelope_id, eventType: 'completed' }),
      secret
    });
    expect(freshCompleted.accepted).toBe(true);

    const afterTerminal = await ingest({
      organizationId,
      endpointIdentifier: configuration.webhook_endpoint_identifier,
      body: webhookBody({ eventId: `evt-db-terminal-regression-${suffix()}`, envelopeId: envelope.provider_envelope_id, eventType: 'delivered' }),
      secret
    });
    expect(afterTerminal.accepted).toBe(true);
    evidence = await systemDb(async (db) => db.query<{ status: string; status_application: string }>(
      `select envelope.status,(select provider_payload->>'statusApplication' from signature_reconciliation_runs where signature_envelope_id=$1 order by created_at desc limit 1) status_application
         from signature_envelopes envelope where id=$1`,
      [envelope.id]
    ));
    expect(evidence.rows[0]).toEqual({ status: 'completed', status_application: 'ignored_existing_terminal' });
  });

});
