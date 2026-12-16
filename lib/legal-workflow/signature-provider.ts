import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export type SignatureProviderName = 'synthetic' | 'esign_provider_a' | 'esign_provider_b' | 'esign_provider_c' | 'esign_provider_d' | 'esign_provider_e' | 'esign_provider_f';

export type SignatureFieldPlacement = {
  documentKey: string;
  recipientKey: string;
  fieldType: 'signature' | 'initials' | 'date' | 'printed_name' | 'title' | 'checkbox' | 'optional_election' | 'witness_signature' | 'notary_acknowledgment';
  pageNumber: number;
  xPosition: number;
  yPosition: number;
  width: number;
  height: number;
  required: boolean;
};

export type SignatureEnvelopeInput = {
  idempotencyKey: string;
  signingMode: 'embedded' | 'remote';
  signingOrderMode: 'parallel' | 'sequential' | 'conditional';
  subject: string;
  message?: string;
  documents: { key: string; title: string; sha256: string; bytes?: Buffer }[];
  recipients: { key: string; role: string; fullName: string; email: string; signingOrder: number; authenticationLevel: 'standard' | 'enhanced' | 'high' }[];
  fields: SignatureFieldPlacement[];
  metadata: Record<string, unknown>;
};

export type ProviderEnvelope = {
  provider: SignatureProviderName;
  providerEnvelopeId: string;
  status: 'draft' | 'created' | 'sent' | 'delivered' | 'partially_signed' | 'completed' | 'declined' | 'voided' | 'expired' | 'failed' | 'cancelled';
  raw: Record<string, unknown>;
};

export type ProviderWebhookInput = {
  headers: Record<string, string | string[] | undefined>;
  rawBody: string;
  secret?: string | undefined;
};

export type ProviderWebhookEvent = {
  providerEventIdentifier: string;
  eventType: string;
  providerEnvelopeId: string;
  providerRecipientId?: string | undefined;
  occurredAt: string;
  payloadHash: string;
  raw: Record<string, unknown>;
};

export interface SignatureProviderAdapter {
  provider: SignatureProviderName;
  capabilities: {
    sandbox: boolean;
    embeddedSigning: boolean;
    remoteSigning: boolean;
    sequentialOrdering: boolean;
    webhookAuthentication: 'hmac_sha256' | 'synthetic_hmac_sha256' | 'unavailable';
    automaticRetryAssured: boolean;
  };
  createEnvelope(input: SignatureEnvelopeInput): Promise<ProviderEnvelope>;
  getEnvelope(providerEnvelopeId: string): Promise<ProviderEnvelope>;
  sendReminder(providerEnvelopeId: string, recipientKey?: string): Promise<{ accepted: boolean; raw: Record<string, unknown> }>;
  cancelEnvelope(providerEnvelopeId: string, reason: string): Promise<ProviderEnvelope>;
  retrieveSignedDocuments(providerEnvelopeId: string): Promise<{ documentKey: string; sha256: string; bytes?: Buffer }[]>;
  validateWebhook(input: ProviderWebhookInput): ProviderWebhookEvent;
  reconcile(providerEnvelopeId: string): Promise<ProviderEnvelope>;
}

export function sha256Hex(value: string | Buffer) {
  return createHash('sha256').update(value).digest('hex');
}

function headerValue(headers: ProviderWebhookInput['headers'], key: string) {
  const direct = headers[key] ?? headers[key.toLowerCase()] ?? headers[key.toUpperCase()];
  return Array.isArray(direct) ? direct[0] : direct;
}

export function verifyHmacSha256(rawBody: string, secret: string, suppliedSignature: string) {
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  const normalized = suppliedSignature.replace(/^sha256=/i, '').toLowerCase();
  const expectedBytes = Buffer.from(expected, 'utf8');
  const suppliedBytes = Buffer.from(normalized, 'utf8');
  return expectedBytes.length === suppliedBytes.length && timingSafeEqual(expectedBytes, suppliedBytes);
}

function assertEnvelopeInput(input: SignatureEnvelopeInput) {
  if (!input.idempotencyKey || input.idempotencyKey.length < 16) throw new Error('signature envelope requires a stable idempotency key');
  if (input.documents.length === 0) throw new Error('signature envelope requires at least one immutable document');
  if (input.recipients.length === 0) throw new Error('signature envelope requires at least one verified recipient');
  for (const document of input.documents) {
    if (!/^[0-9a-f]{64}$/.test(document.sha256)) throw new Error(`document ${document.key} lacks a sha256 content hash`);
  }
  const recipientKeys = new Set(input.recipients.map((recipient) => recipient.key));
  const documentKeys = new Set(input.documents.map((document) => document.key));
  for (const field of input.fields) {
    if (!recipientKeys.has(field.recipientKey)) throw new Error(`signature field references unknown recipient ${field.recipientKey}`);
    if (!documentKeys.has(field.documentKey)) throw new Error(`signature field references unknown document ${field.documentKey}`);
    if (field.width <= 0 || field.height <= 0) throw new Error('signature field dimensions must be positive');
  }
}

const syntheticEnvelopeStore = new Map<string, ProviderEnvelope>();

export class SyntheticSignatureProviderAdapter implements SignatureProviderAdapter {
  provider = 'synthetic' as const;
  capabilities = {
    sandbox: true,
    embeddedSigning: true,
    remoteSigning: true,
    sequentialOrdering: true,
    webhookAuthentication: 'synthetic_hmac_sha256' as const,
    automaticRetryAssured: false
  };

  private envelopes = new Map<string, ProviderEnvelope>();

  async createEnvelope(input: SignatureEnvelopeInput): Promise<ProviderEnvelope> {
    assertEnvelopeInput(input);
    const providerEnvelopeId = `synthetic-${sha256Hex(input.idempotencyKey).slice(0, 24)}`;
    const envelope: ProviderEnvelope = {
      provider: 'synthetic',
      providerEnvelopeId,
      status: 'created',
      raw: {
        synthetic: true,
        nonbinding: true,
        idempotencyKey: input.idempotencyKey,
        signingMode: input.signingMode,
        signingOrderMode: input.signingOrderMode,
        documentHashes: input.documents.map((document) => ({ key: document.key, sha256: document.sha256 })),
        recipients: input.recipients.map(({ key, role, signingOrder }) => ({ key, role, signingOrder })),
        fieldCount: input.fields.length,
        metadata: input.metadata
      }
    };
    syntheticEnvelopeStore.set(providerEnvelopeId, envelope);
    return envelope;
  }

  async getEnvelope(providerEnvelopeId: string): Promise<ProviderEnvelope> {
    const envelope = syntheticEnvelopeStore.get(providerEnvelopeId);
    if (!envelope) throw new Error('synthetic envelope not found');
    return envelope;
  }

  async sendReminder(providerEnvelopeId: string, recipientKey?: string) {
    await this.getEnvelope(providerEnvelopeId);
    return { accepted: true, raw: { synthetic: true, recipientKey: recipientKey ?? null } };
  }

  async cancelEnvelope(providerEnvelopeId: string, reason: string) {
    const envelope = await this.getEnvelope(providerEnvelopeId);
    const cancelled = { ...envelope, status: 'cancelled' as const, raw: { ...envelope.raw, cancellationReason: reason } };
    syntheticEnvelopeStore.set(providerEnvelopeId, cancelled);
    return cancelled;
  }

  markSyntheticEnvelopeCompleted(providerEnvelopeId: string) {
    const envelope = syntheticEnvelopeStore.get(providerEnvelopeId);
    if (!envelope) throw new Error('synthetic envelope not found');
    const completed = { ...envelope, status: 'completed' as const, raw: { ...envelope.raw, syntheticCompletion: true } };
    syntheticEnvelopeStore.set(providerEnvelopeId, completed);
    return completed;
  }

  async retrieveSignedDocuments(providerEnvelopeId: string) {
    const envelope = await this.getEnvelope(providerEnvelopeId);
    if (envelope.status !== 'completed') throw new Error('synthetic signed documents are unavailable until completion');
    const documentHashes = Array.isArray(envelope.raw.documentHashes) ? envelope.raw.documentHashes as { key: string; sha256: string }[] : [];
    return documentHashes.map((document) => ({
      documentKey: document.key,
      sha256: sha256Hex(JSON.stringify({ syntheticSignedDocument: true, providerEnvelopeId, documentKey: document.key, sourceSha256: document.sha256 }))
    }));
  }

  validateWebhook(input: ProviderWebhookInput): ProviderWebhookEvent {
    const signature = headerValue(input.headers, 'x-synthetic-signature');
    if (!input.secret || !signature || !verifyHmacSha256(input.rawBody, input.secret, signature)) throw new Error('synthetic webhook signature validation failed');
    let parsed: Record<string, unknown>;
    try { parsed = JSON.parse(input.rawBody) as Record<string, unknown>; } catch { throw new Error('synthetic webhook body is invalid JSON'); }
    const providerEventIdentifier = typeof parsed.eventId === 'string' ? parsed.eventId : '';
    const providerEnvelopeId = typeof parsed.envelopeId === 'string' ? parsed.envelopeId : '';
    const eventType = typeof parsed.eventType === 'string' ? parsed.eventType : '';
    const occurredAt = typeof parsed.occurredAt === 'string' ? parsed.occurredAt : '';
    const occurredAtMs = Date.parse(occurredAt);
    if (!providerEventIdentifier || !providerEnvelopeId || !eventType || Number.isNaN(occurredAtMs)) throw new Error('synthetic webhook missing required event fields');
    if (Math.abs(Date.now() - occurredAtMs) > 15 * 60 * 1000) throw new Error('synthetic webhook timestamp outside allowed freshness window');
    return {
      providerEventIdentifier,
      eventType,
      providerEnvelopeId,
      providerRecipientId: typeof parsed.recipientId === 'string' ? parsed.recipientId : undefined,
      occurredAt,
      payloadHash: sha256Hex(input.rawBody),
      raw: parsed
    };
  }

  async reconcile(providerEnvelopeId: string) {
    return this.getEnvelope(providerEnvelopeId);
  }
}

export function createSignatureProviderAdapter(provider: SignatureProviderName): SignatureProviderAdapter {
  if (provider === 'synthetic') return new SyntheticSignatureProviderAdapter();
  throw new Error(`${provider} is not activated. Sandbox adapters fail closed until management authorizes a provider, supplies scoped sandbox credentials, and counsel/vendor review is recorded.`);
}
