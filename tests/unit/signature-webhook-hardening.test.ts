import '../load-env-helper';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { sha256Hex } from '@/lib/legal-workflow/signature-provider';
import {
  consumeSignatureWebhookRateLimit,
  getSignatureWebhookConfiguration,
  ingestSignatureWebhook,
  resolveWebhookSecretReference,
  resolveWebhookSecretReferences,
  SIGNATURE_WEBHOOK_MAX_BODY_BYTES,
  SIGNATURE_WEBHOOK_QUARANTINE_HOURLY_LIMIT
} from '@/lib/legal-workflow/signature-service';
import type { MockProviderFixture } from '@/lib/integrations/mock-providers';
import { firstOrganization, firstUser, suffix } from './helpers';
import { createDedicatedWebhookTargetEnvelope } from './legal-signature-fixture';

const phase14IntegrationFixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;

describe('signature webhook intake hardening', () => {
  it('redacts quarantined payload bytes while preserving hash/size evidence', async () => {
    const organizationId = await firstOrganization();
    const secret = 'synthetic-webhook-route-secret';
    const sensitiveEnvelope = `sensitive-envelope-${Date.now()}`;
    const body = JSON.stringify({ eventId: `evt-redaction-${Date.now()}`, envelopeId: sensitiveEnvelope, eventType: 'completed', occurredAt: new Date().toISOString(), signerEmail: 'person@example.invalid' });
    const signature = createHmac('sha256', secret).update(body).digest('hex');
    const result = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': signature, authorization: 'Bearer should-not-persist' }, rawBody: body, secret }));
    expect(result.accepted).toBe(false);
    const stored = await systemDb(async (db) => db.query<{ raw_body: Record<string, unknown>; headers_redacted: Record<string, unknown>; dead_letter_reason: string }>(
      `select raw_body,headers_redacted,dead_letter_reason from signature_webhook_intake where organization_id=$1 and provider_event_identifier=$2`,
      [organizationId, `sha256:${sha256Hex(JSON.parse(body).eventId)}`]
    ));
    expect(stored.rows[0]!.raw_body.redacted).toBe(true);
    expect(stored.rows[0]!.raw_body.rawBodyBytes).toBe(Buffer.byteLength(body));
    expect(JSON.stringify(stored.rows[0]!.raw_body)).not.toContain(sensitiveEnvelope);
    expect(JSON.stringify(stored.rows[0]!.raw_body)).not.toContain('person@example.invalid');
    expect(stored.rows[0]!.headers_redacted.authorization).toBeUndefined();
    expect(stored.rows[0]!.headers_redacted['x-synthetic-signature']).toBeUndefined();
    expect(stored.rows[0]!.dead_letter_reason).toBe('unknown provider envelope');
    const identifiers = await systemDb(async (db) => db.query<{ provider_event_identifier: string; claimed_provider_envelope_id: string }>(
      `select provider_event_identifier,claimed_provider_envelope_id from signature_webhook_intake where organization_id=$1 and provider_event_identifier=$2`,
      [organizationId, `sha256:${sha256Hex(JSON.parse(body).eventId)}`]
    ));
    expect(identifiers.rows[0]!.provider_event_identifier).not.toContain(JSON.parse(body).eventId);
    expect(identifiers.rows[0]!.claimed_provider_envelope_id).not.toContain(sensitiveEnvelope);
  });

  it('caps service-level webhook bodies and enforces fixed-window intake rate limits', async () => {
    const organizationId = await firstOrganization();
    const eventId = `evt-oversized-${Date.now()}-${suffix()}`;
    const oversized = JSON.stringify({ eventId, padding: 'x'.repeat(SIGNATURE_WEBHOOK_MAX_BODY_BYTES) });
    const result = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: {}, rawBody: oversized, secret: 'irrelevant' }));
    expect(result.accepted).toBe(false);
    const stored = await systemDb(async (db) => db.query<{ dead_letter_reason: string; raw_body: Record<string, unknown> }>(
      `select dead_letter_reason,raw_body from signature_webhook_intake where organization_id=$1 and raw_body_sha256=$2`,
      [organizationId, sha256Hex(oversized)]
    ));
    expect(stored.rows[0]!.dead_letter_reason).toBe('webhook body exceeds maximum size');
    expect(stored.rows[0]!.raw_body.redacted).toBe(true);

    const key = `vitest-rate-${Date.now()}`;
    await systemDb(async (db) => {
      for (let index = 0; index < 60; index += 1) expect(await consumeSignatureWebhookRateLimit(db, key)).toBe(true);
      expect(await consumeSignatureWebhookRateLimit(db, key)).toBe(false);
    });
  });



  it('route requires the configured per-organization endpoint identity before writing intake evidence', async () => {
    const organizationId = await firstOrganization();
    const masterSecret = 'synthetic-route-test-master-secret';
    const prior = process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET;
    process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = masterSecret;
    const eventId = `evt-route-${Date.now()}`;
    const body = JSON.stringify({ eventId, envelopeId: `unknown-route-envelope-${Date.now()}`, eventType: 'completed', occurredAt: new Date().toISOString() });
    const configuration = await systemDb(async (db) => getSignatureWebhookConfiguration(db, { organizationId, provider: 'synthetic' }));
    const approverId = await firstUser();
    await systemDb(async (db) => db.query(`update signature_provider_configurations set status='approved_for_sandbox',sandbox_approved_by=$1,sandbox_approved_at=now() where organization_id=$2 and provider='synthetic'`, [approverId, organizationId]));
    const approvedConfiguration = await systemDb(async (db) => getSignatureWebhookConfiguration(db, { organizationId, provider: 'synthetic' }));
    const secret = resolveWebhookSecretReference(approvedConfiguration!.webhook_secret_ref, { organizationId, provider: 'synthetic', endpointIdentifier: approvedConfiguration!.webhook_endpoint_identifier! })!;
    const signature = createHmac('sha256', secret).update(body).digest('hex');
    const countIntake = async () => systemDb(async (db) => Number((await db.query<{ count: string }>(`select count(*)::text count from signature_webhook_intake where organization_id=$1 and provider_event_identifier=$2`, [organizationId, `sha256:${sha256Hex(eventId)}`])).rows[0]!.count));
    const { POST } = await import('@/app/api/webhooks/signature/[provider]/[organizationId]/route');
    const makeRequest = (endpoint?: string) => new Request('https://synthetic.local/api/webhooks/signature/test', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-synthetic-signature': signature,
        ...(endpoint ? { 'x-lpos-webhook-endpoint': endpoint } : {})
      },
      body
    });
    const params = Promise.resolve({ provider: 'synthetic', organizationId });
    expect((await POST(makeRequest(), { params })).status).toBe(401);
    expect(await countIntake()).toBe(0);
    expect((await POST(makeRequest(approvedConfiguration!.webhook_endpoint_identifier!), { params })).status).toBe(401);
    expect(await countIntake()).toBe(1);
    const oversizedRequest = new Request('https://synthetic.local/api/webhooks/signature/test', {
      method: 'POST',
      headers: { 'x-synthetic-signature': signature, 'x-lpos-webhook-endpoint': approvedConfiguration!.webhook_endpoint_identifier! },
      body: JSON.stringify({ eventId: `evt-route-large-${Date.now()}`, padding: 'x'.repeat(SIGNATURE_WEBHOOK_MAX_BODY_BYTES) })
    });
    expect((await POST(oversizedRequest, { params })).status).toBe(413);
    if (prior === undefined) delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET; else process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = prior;
  });

  it('accepts and deduplicates a verified synthetic webhook through the governed route lane', async () => {
    const organizationId = await firstOrganization();
    const masterSecret = `synthetic-route-positive-master-${suffix()}`;
    const prior = process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET;
    process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = masterSecret;
    try {
      const approverId = await firstUser();
      await systemDb(async (db) => db.query(
        `update signature_provider_configurations set status='approved_for_sandbox',sandbox_approved_by=$1,sandbox_approved_at=now() where organization_id=$2 and provider='synthetic' and environment='synthetic'`,
        [approverId, organizationId]
      ));
      const configuration = await systemDb(async (db) => db.query<{ webhook_endpoint_identifier: string }>(
        `select webhook_endpoint_identifier from signature_provider_configurations where organization_id=$1 and provider='synthetic' and environment='synthetic'`,
        [organizationId]
      ).then((result) => result.rows[0]));
      if (!configuration?.webhook_endpoint_identifier) throw new Error('approved synthetic webhook configuration missing');
      const dedicated = await createDedicatedWebhookTargetEnvelope(organizationId);
      const envelope = { id: dedicated.signatureEnvelopeId, provider_envelope_id: dedicated.providerEnvelopeId };
      if (!envelope.provider_envelope_id) throw new Error('synthetic provider envelope fixture missing');

      const endpointIdentifier = configuration.webhook_endpoint_identifier;
      const derivedSecret = createHmac('sha256', masterSecret).update(`${organizationId}:synthetic:${endpointIdentifier}`).digest('hex');
      const webhookFixture = phase14IntegrationFixture.providers.electronic_signature?.webhookFixtures?.[0];
      if (!webhookFixture) throw new Error('missing Phase 14 synthetic webhook fixture');
      const eventId = `${String(webhookFixture.event.eventId)}-route-${suffix()}`;
      const body = JSON.stringify({
        ...webhookFixture.event,
        eventId,
        envelopeId: envelope.provider_envelope_id,
        occurredAt: new Date(Date.now() + (webhookFixture.occurredAtOffsetSeconds ?? 0) * 1000).toISOString()
      });
      const signature = createHmac('sha256', derivedSecret).update(body).digest('hex');
      const { POST } = await import('@/app/api/webhooks/signature/[provider]/[organizationId]/route');
      const makeRequest = () => new Request('https://synthetic.local/api/webhooks/signature/test', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-synthetic-signature': signature,
          'x-lpos-webhook-endpoint': endpointIdentifier,
          authorization: 'Bearer must-not-persist'
        },
        body
      });
      const params = Promise.resolve({ provider: 'synthetic', organizationId });

      const acceptedResponse = await POST(makeRequest(), { params });
      expect(acceptedResponse.status).toBe(202);
      await expect(acceptedResponse.json()).resolves.toMatchObject({ accepted: true, duplicate: false, requiresDirectProviderReconciliation: true });
      const duplicateResponse = await POST(makeRequest(), { params });
      expect(duplicateResponse.status).toBe(200);
      await expect(duplicateResponse.json()).resolves.toMatchObject({ accepted: false, duplicate: true });

      const evidence = await systemDb(async (db) => db.query<{
        intake_count: string;
        signature_event_count: string;
        processing_event_count: string;
        raw_body: Record<string, unknown> | null;
        headers_redacted: Record<string, unknown> | null;
      }>(
        `select (select count(*)::text from signature_webhook_intake where organization_id=$1 and provider_event_identifier=$3) intake_count,
                (select count(*)::text from signature_events where organization_id=$1 and provider_event_identifier=$2) signature_event_count,
                (select count(*)::text from signature_webhook_processing_events processing_event join signature_webhook_intake intake on intake.id=processing_event.signature_webhook_intake_id where intake.organization_id=$1 and intake.provider_event_identifier=$3 and processing_event.event_type='verified_webhook_accepted') processing_event_count,
                (select raw_body from signature_webhook_intake where organization_id=$1 and provider_event_identifier=$3) raw_body,
                (select headers_redacted from signature_webhook_intake where organization_id=$1 and provider_event_identifier=$3) headers_redacted`,
        [organizationId, eventId, eventId]
      ));
      expect(evidence.rows[0]).toMatchObject({ intake_count: '1', signature_event_count: '1', processing_event_count: '1' });
      expect(evidence.rows[0]!.raw_body).toMatchObject({ eventId, envelopeId: envelope.provider_envelope_id, eventType: 'completed' });
      expect(evidence.rows[0]!.headers_redacted!.authorization).toBeUndefined();
      expect(evidence.rows[0]!.headers_redacted!['x-synthetic-signature']).toBeUndefined();
      expect(evidence.rows[0]!.headers_redacted!['x-lpos-webhook-endpoint']).toBeUndefined();
    } finally {
      if (prior === undefined) delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET; else process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = prior;
    }
  });

  it('keeps non-synthetic providers and malformed webhook routes closed before database work', async () => {
    const organizationId = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values($1,'equipment_lessor') returning id`, [`Synthetic Closed Webhook Route ${suffix()}`])).rows[0]!.id);
    const countIntake = async () => systemDb(async (db) => Number((await db.query<{ count: string }>(`select count(*)::text count from signature_webhook_intake where organization_id=$1`, [organizationId])).rows[0]!.count));
    const before = await countIntake();
    const { POST } = await import('@/app/api/webhooks/signature/[provider]/[organizationId]/route');
    const request = () => new Request('https://synthetic.local/api/webhooks/signature/test', { method: 'POST', body: '{}' });

    const inactive = await POST(request(), { params: Promise.resolve({ provider: 'esign_provider_a', organizationId }) });
    expect(inactive.status).toBe(403);
    await expect(inactive.json()).resolves.toMatchObject({ accepted: false });
    const malformed = await POST(request(), { params: Promise.resolve({ provider: 'not-a-provider', organizationId }) });
    expect(malformed.status).toBe(404);
    expect(await countIntake()).toBe(before);
  });

  it('fails closed with 503 and writes no intake evidence when approved webhook secrets cannot resolve server-side', async () => {
    const organizationId = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values($1,'equipment_lessor') returning id`, [`Synthetic Missing Webhook Secret ${suffix()}`])).rows[0]!.id);
    const approverId = await firstUser();
    await systemDb(async (db) => db.query(
      `update signature_provider_configurations set status='approved_for_sandbox',sandbox_approved_by=$1,sandbox_approved_at=now() where organization_id=$2 and provider='synthetic' and environment='synthetic'`,
      [approverId, organizationId]
    ));
    const endpointIdentifier = await systemDb(async (db) => db.query<{ webhook_endpoint_identifier: string }>(
      `select webhook_endpoint_identifier from signature_provider_configurations where organization_id=$1 and provider='synthetic' and environment='synthetic'`,
      [organizationId]
    ).then((result) => result.rows[0]?.webhook_endpoint_identifier));
    expect(endpointIdentifier).toBeTruthy();
    const priorActive = process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET;
    const priorPrevious = process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET_PREVIOUS;
    delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET;
    delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET_PREVIOUS;
    try {
      const { POST } = await import('@/app/api/webhooks/signature/[provider]/[organizationId]/route');
      const response = await POST(new Request('https://synthetic.local/api/webhooks/signature/test', {
        method: 'POST',
        headers: { 'x-lpos-webhook-endpoint': endpointIdentifier!, 'x-synthetic-signature': '0'.repeat(64) },
        body: JSON.stringify({ eventId: `evt-no-secret-${suffix()}`, envelopeId: 'unknown', eventType: 'sent', occurredAt: new Date().toISOString() })
      }), { params: Promise.resolve({ provider: 'synthetic', organizationId }) });
      expect(response.status).toBe(503);
      const count = await systemDb(async (db) => Number((await db.query<{ count: string }>(`select count(*)::text count from signature_webhook_intake where organization_id=$1`, [organizationId])).rows[0]!.count));
      expect(count).toBe(0);
    } finally {
      if (priorActive === undefined) delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET; else process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = priorActive;
      if (priorPrevious === undefined) delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET_PREVIOUS; else process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET_PREVIOUS = priorPrevious;
    }
  });

  it('binds synthetic webhook configuration, endpoint identity, and server-side environment secret references per organization', async () => {
    const organizationId = await firstOrganization();
    const configuration = await systemDb(async (db) => getSignatureWebhookConfiguration(db, { organizationId, provider: 'synthetic' }));
    expect(configuration).toBeTruthy();
    expect(configuration?.environment).toBe('synthetic');
    expect(configuration?.webhook_secret_ref).toBe('secret:env:SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET');
    expect(configuration?.webhook_endpoint_identifier).toMatch(/^[0-9a-f]{32}$/);
    const newOrganizationId = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values($1,'equipment_lessor') returning id`, [`Synthetic Webhook Config ${Date.now()}`])).rows[0]!.id);
    const triggeredConfiguration = await systemDb(async (db) => getSignatureWebhookConfiguration(db, { organizationId: newOrganizationId, provider: 'synthetic' }));
    expect(triggeredConfiguration?.webhook_endpoint_identifier).toMatch(/^[0-9a-f]{32}$/);
    const prior = process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET;
    process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = 'synthetic-test-master-secret';
    const resolutionContext = { organizationId, provider: 'synthetic' as const, endpointIdentifier: configuration!.webhook_endpoint_identifier! };
    const resolved = resolveWebhookSecretReference(configuration?.webhook_secret_ref, resolutionContext);
    expect(resolved).toMatch(/^[0-9a-f]{64}$/);
    expect(resolved).not.toBe('synthetic-test-master-secret');
    expect(resolveWebhookSecretReference(configuration?.webhook_secret_ref, { ...resolutionContext, organizationId: '00000000-0000-0000-0000-000000000001' })).not.toBe(resolved);
    if (prior === undefined) delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET; else process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = prior;
    expect(resolveWebhookSecretReference('secret:unsupported:reference', resolutionContext)).toBeNull();
  });

  it('fails webhook routes closed while configuration is pending management review', async () => {
    const organizationId = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values($1,'equipment_lessor') returning id`, [`Synthetic Pending Webhook ${Date.now()}`])).rows[0]!.id);
    const configuration = await systemDb(async (db) => getSignatureWebhookConfiguration(db, { organizationId, provider: 'synthetic' }));
    expect(configuration?.status).toBe('pending_management_review');
    const { POST } = await import('@/app/api/webhooks/signature/[provider]/[organizationId]/route');
    const response = await POST(new Request('https://synthetic.local/api/webhooks/signature/test', {
      method: 'POST',
      headers: { 'x-lpos-webhook-endpoint': configuration!.webhook_endpoint_identifier!, 'x-synthetic-signature': '0'.repeat(64) },
      body: JSON.stringify({ eventId: `evt-pending-${Date.now()}`, envelopeId: 'unknown', eventType: 'sent', occurredAt: new Date().toISOString() })
    }), { params: Promise.resolve({ provider: 'synthetic', organizationId }) });
    expect(response.status).toBe(401);
  });

  it('rejects stale webhook timestamps and refuses arbitrary environment variables as secret references', async () => {
    const organizationId = await firstOrganization();
    const secret = 'synthetic-webhook-route-secret';
    const staleBody = JSON.stringify({ eventId: `evt-stale-${Date.now()}`, envelopeId: 'unknown', eventType: 'sent', occurredAt: new Date(Date.now() - 20 * 60 * 1000).toISOString() });
    const signature = createHmac('sha256', secret).update(staleBody).digest('hex');
    const result = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': signature }, rawBody: staleBody, secret }));
    expect(result.accepted).toBe(false);
    expect(result.reason).toMatch(/freshness/);
    const context = { organizationId, provider: 'synthetic' as const, endpointIdentifier: 'test-endpoint' };
    process.env.UNRELATED_CROSS_PROTOCOL_SECRET = 'must-not-be-usable';
    expect(resolveWebhookSecretReference('secret:env:UNRELATED_CROSS_PROTOCOL_SECRET', context)).toBeNull();
    delete process.env.UNRELATED_CROSS_PROTOCOL_SECRET;
  });

  it('bounds quarantined evidence volume and purges expired quarantine metadata', async () => {
    const organizationId = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values($1,'equipment_lessor') returning id`, [`Synthetic Quarantine Bound ${Date.now()}`])).rows[0]!.id);
    const secret = 'synthetic-webhook-route-secret';
    await systemDb(async (db) => db.query(
      `update signature_webhook_rate_limits set request_count=0 where rate_key=$1`,
      [sha256Hex('signature-webhook:untrusted-client')]
    ));
    await systemDb(async (db) => {
      for (let index = 0; index < SIGNATURE_WEBHOOK_QUARANTINE_HOURLY_LIMIT; index += 1) {
        await db.query(
          `insert into signature_webhook_intake(organization_id,provider,provider_event_identifier,headers_redacted,raw_body,raw_body_sha256,verification_status,processing_status,dead_letter_reason,retention_expires_at)
           values($1,'synthetic',$2,'{}'::jsonb,'{}'::jsonb,repeat('a',64),'malformed','quarantined','synthetic cap fixture',now()+interval '30 days')`,
          [organizationId, `cap-fixture-${index}`]
        );
      }
      await db.query(
        `insert into signature_webhook_processing_events(organization_id,signature_webhook_intake_id,event_type,status,details)
         select organization_id,id,'webhook_quarantined','quarantined','{}'::jsonb from signature_webhook_intake where organization_id=$1 and provider_event_identifier='cap-fixture-0'`,
        [organizationId]
      );
    });
    const body = JSON.stringify({ eventId: `evt-cap-${Date.now()}`, envelopeId: 'unknown', eventType: 'sent', occurredAt: new Date().toISOString() });
    const signature = createHmac('sha256', secret).update(body).digest('hex');
    const dropped = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': signature }, rawBody: body, secret }));
    expect(dropped.accepted).toBe(false);
    expect(dropped.evidenceDropped).toBe(true);

    await systemDb(async (db) => db.query(`update signature_webhook_intake set retention_expires_at=now()-interval '1 minute' where organization_id=$1 and provider_event_identifier='cap-fixture-0'`, [organizationId]));
    const body2 = JSON.stringify({ eventId: `evt-purge-trigger-${Date.now()}`, envelopeId: 'unknown', eventType: 'sent', occurredAt: new Date().toISOString() });
    const signature2 = createHmac('sha256', secret).update(body2).digest('hex');
    await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': signature2 }, rawBody: body2, secret }));
    const remaining = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from signature_webhook_intake where organization_id=$1 and provider_event_identifier='cap-fixture-0'`, [organizationId]));
    expect(Number(remaining.rows[0]!.count)).toBe(0);
  });


  it('does not trust spoofable forwarding headers unless the trusted-proxy mode is explicit', async () => {
    const { signatureWebhookRateLimitKey } = await import('@/app/api/webhooks/signature/[provider]/[organizationId]/route');
    const makeRequest = (ip: string) => new Request('https://synthetic.local/api/webhooks/signature/test', { headers: { 'x-forwarded-for': ip, 'x-real-ip': ip } });
    const prior = process.env.TRUST_X_FORWARDED_FOR;
    delete process.env.TRUST_X_FORWARDED_FOR;
    expect(signatureWebhookRateLimitKey(makeRequest('192.0.2.1'))).toBe(signatureWebhookRateLimitKey(makeRequest('198.51.100.2')));
    process.env.TRUST_X_FORWARDED_FOR = 'true';
    expect(signatureWebhookRateLimitKey(makeRequest('192.0.2.1'))).not.toBe(signatureWebhookRateLimitKey(makeRequest('198.51.100.2')));
    if (prior === undefined) delete process.env.TRUST_X_FORWARDED_FOR; else process.env.TRUST_X_FORWARDED_FOR = prior;
  });


  it('accepts the previous derived master secret during a controlled rotation overlap', async () => {
    const organizationId = await firstOrganization();
    const configuration = await systemDb(async (db) => getSignatureWebhookConfiguration(db, { organizationId, provider: 'synthetic' }));
    const context = { organizationId, provider: 'synthetic' as const, endpointIdentifier: configuration!.webhook_endpoint_identifier! };
    const priorActive = process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET;
    const priorPrevious = process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET_PREVIOUS;
    process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = 'synthetic-active-master';
    process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET_PREVIOUS = 'synthetic-previous-master';
    const secrets = resolveWebhookSecretReferences(configuration!.webhook_secret_ref, context);
    expect(secrets).toHaveLength(2);
    expect(new Set(secrets).size).toBe(2);
    const body = JSON.stringify({ eventId: `evt-rotation-${Date.now()}`, envelopeId: 'unknown', eventType: 'sent', occurredAt: new Date().toISOString() });
    const previousDerivedSecret = createHmac('sha256', 'synthetic-previous-master').update(`${organizationId}:synthetic:${context.endpointIdentifier}`).digest('hex');
    const signature = createHmac('sha256', previousDerivedSecret).update(body).digest('hex');
    const result = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': signature }, rawBody: body, secrets }));
    expect(result.duplicate).toBe(false);
    expect(result.reason).toBe('unknown provider envelope');
    if (priorActive === undefined) delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET; else process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = priorActive;
    if (priorPrevious === undefined) delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET_PREVIOUS; else process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET_PREVIOUS = priorPrevious;
  });

});
