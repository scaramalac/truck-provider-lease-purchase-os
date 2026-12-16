import { NextResponse } from 'next/server';
import { z } from 'zod';
import { withDbContext } from '@/lib/db';
import { sha256Hex } from '@/lib/legal-workflow/signature-provider';
import {
  resolveWebhookSecretReferences,
  SIGNATURE_WEBHOOK_MAX_BODY_BYTES
} from '@/lib/legal-workflow/signature-service';

const paramsSchema = z.object({
  provider: z.enum(['synthetic','esign_provider_a','esign_provider_b','esign_provider_c','esign_provider_d','esign_provider_e','esign_provider_f']),
  organizationId: z.string().uuid()
});

type ResolvedWebhookConfiguration = {
  id: string;
  status: string;
  webhook_secret_ref: string | null;
  webhook_endpoint_identifier: string | null;
  environment: string;
};

type GovernedWebhookIngestResult = {
  duplicate: boolean;
  accepted: boolean;
  intake_id: string | null;
  reason: string | null;
  requires_direct_provider_reconciliation: boolean;
  evidence_dropped: boolean;
};

async function readBoundedBody(request: Request) {
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(contentLength) && contentLength > SIGNATURE_WEBHOOK_MAX_BODY_BYTES) return { rawBody: null, tooLarge: true as const };
  if (!request.body) return { rawBody: '', tooLarge: false as const };
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > SIGNATURE_WEBHOOK_MAX_BODY_BYTES) return { rawBody: null, tooLarge: true as const };
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { rawBody: new TextDecoder().decode(merged), tooLarge: false as const };
}

export function signatureWebhookRateLimitKey(request: Request) {
  const forwarded = process.env.TRUST_X_FORWARDED_FOR === 'true' ? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() : null;
  return `signature-webhook:${forwarded || 'untrusted-client'}`;
}

export async function POST(request: Request, { params }: { params: Promise<{ provider: string; organizationId: string }> }) {
  const parsed = paramsSchema.safeParse(await params);
  if (!parsed.success) return NextResponse.json({ accepted: false, error: 'invalid webhook route' }, { status: 404 });
  const { provider, organizationId } = parsed.data;
  if (provider !== 'synthetic') {
    return NextResponse.json({ accepted: false, error: 'provider is not activated; sandbox credentials, management authorization and vendor/security review are required' }, { status: 403 });
  }

  const rateKeySha256 = sha256Hex(signatureWebhookRateLimitKey(request));
  const rateLimited = await withDbContext({ actorType: 'anonymous' }, async (db) => {
    const result = await db.query<{ signature_webhook_consume_rate_limit: boolean }>(
      'select public.signature_webhook_consume_rate_limit($1,$2) signature_webhook_consume_rate_limit',
      [rateKeySha256, 60]
    );
    return result.rows[0]?.signature_webhook_consume_rate_limit === true;
  });
  if (!rateLimited) return NextResponse.json({ accepted: false, error: 'webhook rate limit exceeded' }, { status: 429 });

  const body = await readBoundedBody(request);
  if (body.tooLarge || body.rawBody === null) return NextResponse.json({ accepted: false, error: 'webhook body too large' }, { status: 413 });

  const endpoint = request.headers.get('x-lpos-webhook-endpoint');
  const configuration = await withDbContext({ actorType: 'anonymous' }, async (db) => {
    const result = await db.query<ResolvedWebhookConfiguration>(
      `select id,status,webhook_secret_ref,webhook_endpoint_identifier,environment
         from public.signature_webhook_resolve_configuration($1,$2,$3)`,
      [organizationId, provider, endpoint ?? '']
    );
    return result.rows[0] ?? null;
  });
  if (!configuration || configuration.status !== 'approved_for_sandbox' || !configuration.webhook_endpoint_identifier || endpoint !== configuration.webhook_endpoint_identifier) {
    return NextResponse.json({ accepted: false, error: 'webhook endpoint is not configured' }, { status: 401 });
  }
  const secrets = resolveWebhookSecretReferences(configuration.webhook_secret_ref, { organizationId, provider, endpointIdentifier: configuration.webhook_endpoint_identifier });
  if (!secrets.length) return NextResponse.json({ accepted: false, error: 'webhook secret reference cannot be resolved server-side' }, { status: 503 });

  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => { headers[key] = value; });
  const result = await withDbContext({ actorType: 'anonymous' }, async (db) => {
    const ingested = await db.query<GovernedWebhookIngestResult>(
      `select duplicate,accepted,intake_id,reason,requires_direct_provider_reconciliation,evidence_dropped
         from public.signature_webhook_ingest($1,$2,$3,$4::jsonb,$5,$6::text[])`,
      [organizationId, provider, configuration.webhook_endpoint_identifier, JSON.stringify(headers), body.rawBody, secrets]
    );
    return ingested.rows[0] ?? null;
  });
  const status = result?.accepted ? 202 : result?.duplicate ? 200 : 401;
  return NextResponse.json({ accepted: result?.accepted === true, duplicate: result?.duplicate === true, requiresDirectProviderReconciliation: result?.requires_direct_provider_reconciliation === true }, { status });
}
