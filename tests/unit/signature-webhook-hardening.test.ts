import '../load-env-helper';
import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import {
  consumeSignatureWebhookRateLimit,
  getSignatureWebhookConfiguration,
  ingestSignatureWebhook,
  resolveWebhookSecretReference,
  SIGNATURE_WEBHOOK_MAX_BODY_BYTES
} from '@/lib/legal-workflow/signature-service';
import { firstOrganization } from './helpers';

describe('signature webhook intake hardening', () => {
  it('redacts quarantined payload bytes while preserving hash/size evidence', async () => {
    const organizationId = await firstOrganization();
    const secret = 'synthetic-webhook-route-secret';
    const sensitiveEnvelope = `sensitive-envelope-${Date.now()}`;
    const body = JSON.stringify({ eventId: `evt-redaction-${Date.now()}`, envelopeId: sensitiveEnvelope, eventType: 'completed', occurredAt: '2026-12-12T10:30:00.000Z', signerEmail: 'person@example.invalid' });
    const signature = createHmac('sha256', secret).update(body).digest('hex');
    const result = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': signature, authorization: 'Bearer should-not-persist' }, rawBody: body, secret }));
    expect(result.accepted).toBe(false);
    const stored = await systemDb(async (db) => db.query<{ raw_body: Record<string, unknown>; headers_redacted: Record<string, unknown>; dead_letter_reason: string }>(
      `select raw_body,headers_redacted,dead_letter_reason from signature_webhook_intake where organization_id=$1 and provider_event_identifier=$2`,
      [organizationId, JSON.parse(body).eventId]
    ));
    expect(stored.rows[0]!.raw_body.redacted).toBe(true);
    expect(stored.rows[0]!.raw_body.rawBodyBytes).toBe(Buffer.byteLength(body));
    expect(JSON.stringify(stored.rows[0]!.raw_body)).not.toContain(sensitiveEnvelope);
    expect(JSON.stringify(stored.rows[0]!.raw_body)).not.toContain('person@example.invalid');
    expect(stored.rows[0]!.headers_redacted.authorization).toBeUndefined();
    expect(stored.rows[0]!.dead_letter_reason).toBe('unknown provider envelope');
  });

  it('caps service-level webhook bodies and enforces fixed-window intake rate limits', async () => {
    const organizationId = await firstOrganization();
    const oversized = JSON.stringify({ eventId: `evt-oversized-${Date.now()}`, padding: 'x'.repeat(SIGNATURE_WEBHOOK_MAX_BODY_BYTES) });
    const result = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: {}, rawBody: oversized, secret: 'irrelevant' }));
    expect(result.accepted).toBe(false);
    const stored = await systemDb(async (db) => db.query<{ dead_letter_reason: string; raw_body: Record<string, unknown> }>(
      `select dead_letter_reason,raw_body from signature_webhook_intake where organization_id=$1 order by created_at desc limit 1`,
      [organizationId]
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
    const body = JSON.stringify({ eventId, envelopeId: `unknown-route-envelope-${Date.now()}`, eventType: 'completed', occurredAt: '2026-12-12T10:31:00.000Z' });
    const configuration = await systemDb(async (db) => getSignatureWebhookConfiguration(db, { organizationId, provider: 'synthetic' }));
    const secret = resolveWebhookSecretReference(configuration!.webhook_secret_ref, { organizationId, provider: 'synthetic', endpointIdentifier: configuration!.webhook_endpoint_identifier! })!;
    const signature = createHmac('sha256', secret).update(body).digest('hex');
    const countIntake = async () => systemDb(async (db) => Number((await db.query<{ count: string }>(`select count(*)::text count from signature_webhook_intake where organization_id=$1 and provider_event_identifier=$2`, [organizationId, eventId])).rows[0]!.count));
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
    expect((await POST(makeRequest(configuration!.webhook_endpoint_identifier!), { params })).status).toBe(401);
    expect(await countIntake()).toBe(1);
    const oversizedRequest = new Request('https://synthetic.local/api/webhooks/signature/test', {
      method: 'POST',
      headers: { 'x-synthetic-signature': signature, 'x-lpos-webhook-endpoint': configuration!.webhook_endpoint_identifier! },
      body: JSON.stringify({ eventId: `evt-route-large-${Date.now()}`, padding: 'x'.repeat(SIGNATURE_WEBHOOK_MAX_BODY_BYTES) })
    });
    expect((await POST(oversizedRequest, { params })).status).toBe(413);
    if (prior === undefined) delete process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET; else process.env.SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET = prior;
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
});
