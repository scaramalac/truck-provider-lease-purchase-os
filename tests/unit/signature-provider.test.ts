import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createSignatureProviderAdapter, sha256Hex, type SignatureEnvelopeInput } from '@/lib/legal-workflow/signature-provider';

function envelopeInput(overrides: Partial<SignatureEnvelopeInput> = {}): SignatureEnvelopeInput {
  return {
    idempotencyKey: 'synthetic-test-idempotency-key-0001',
    signingMode: 'embedded',
    signingOrderMode: 'parallel',
    subject: 'Synthetic signature package',
    documents: [{ key: 'document-1', title: 'Synthetic agreement', sha256: sha256Hex('unsigned-pdf') }],
    recipients: [{ key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor', email: 'contractor@example.invalid', signingOrder: 1, authenticationLevel: 'enhanced' }],
    fields: [{ documentKey: 'document-1', recipientKey: 'contractor', fieldType: 'signature', pageNumber: 1, xPosition: 72, yPosition: 72, width: 144, height: 36, required: true }],
    metadata: { synthetic: true },
    ...overrides
  };
}

describe('provider-neutral synthetic signature adapter', () => {
  it('creates deterministic nonbinding envelopes and validates document/recipient field references', async () => {
    const adapter = createSignatureProviderAdapter('synthetic');
    const first = await adapter.createEnvelope(envelopeInput());
    const second = await adapter.createEnvelope(envelopeInput());
    expect(first.provider).toBe('synthetic');
    expect(first.providerEnvelopeId).toBe(second.providerEnvelopeId);
    expect(first.status).toBe('created');
    expect(first.raw.nonbinding).toBe(true);
    await expect(adapter.createEnvelope(envelopeInput({ documents: [] }))).rejects.toThrow(/at least one immutable document/);
    await expect(adapter.createEnvelope(envelopeInput({ fields: [{ ...envelopeInput().fields[0]!, recipientKey: 'unknown' }] }))).rejects.toThrow(/unknown recipient/);
    await expect(adapter.createEnvelope(envelopeInput({ fields: [{ ...envelopeInput().fields[0]!, documentKey: 'unknown' }] }))).rejects.toThrow(/unknown document/);
  });

  it('verifies exact-body HMAC webhook evidence and rejects tampering', async () => {
    const adapter = createSignatureProviderAdapter('synthetic');
    const secret = 'synthetic-webhook-secret';
    const body = JSON.stringify({ eventId: 'evt-1', envelopeId: 'synthetic-envelope-1', eventType: 'sent', occurredAt: new Date().toISOString() });
    const signature = createHmac('sha256', secret).update(body).digest('hex');
    const event = adapter.validateWebhook({ headers: { 'x-synthetic-signature': signature }, rawBody: body, secret });
    expect(event.providerEventIdentifier).toBe('evt-1');
    expect(event.payloadHash).toBe(sha256Hex(body));
    expect(() => adapter.validateWebhook({ headers: { 'x-synthetic-signature': signature }, rawBody: `${body} `, secret })).toThrow(/signature validation failed/);
    expect(() => adapter.validateWebhook({ headers: { 'x-synthetic-signature': '0'.repeat(64) }, rawBody: body, secret })).toThrow(/signature validation failed/);
  });

  it('fails closed for real providers until authorized scoped sandbox credentials and review exist', () => {
    expect(() => createSignatureProviderAdapter('esign_provider_a')).toThrow(/not activated/);
    expect(() => createSignatureProviderAdapter('esign_provider_f')).toThrow(/not activated/);
  });
});
