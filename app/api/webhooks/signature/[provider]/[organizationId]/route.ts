import { NextResponse } from 'next/server';
import { z } from 'zod';
import { systemDb } from '@/lib/db';
import {
  consumeSignatureWebhookRateLimit,
  getSignatureWebhookConfiguration,
  ingestSignatureWebhook,
  resolveWebhookSecretReference,
  SIGNATURE_WEBHOOK_MAX_BODY_BYTES
} from '@/lib/legal-workflow/signature-service';

const paramsSchema = z.object({
  provider: z.enum(['synthetic','boldsign','dropbox_sign','signnow','pandadoc','docusign','adobe_acrobat_sign']),
  organizationId: z.string().uuid()
});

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

function rateLimitKey(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return `signature-webhook:${forwarded || request.headers.get('x-real-ip') || 'unknown-client'}`;
}

export async function POST(request: Request, { params }: { params: Promise<{ provider: string; organizationId: string }> }) {
  const parsed = paramsSchema.safeParse(await params);
  if (!parsed.success) return NextResponse.json({ accepted: false, error: 'invalid webhook route' }, { status: 404 });
  const { provider, organizationId } = parsed.data;
  if (provider !== 'synthetic') {
    return NextResponse.json({ accepted: false, error: 'provider is not activated; sandbox credentials, management authorization and vendor/security review are required' }, { status: 403 });
  }

  const rateLimited = await systemDb(async (db) => consumeSignatureWebhookRateLimit(db, rateLimitKey(request)));
  if (!rateLimited) return NextResponse.json({ accepted: false, error: 'webhook rate limit exceeded' }, { status: 429 });

  const body = await readBoundedBody(request);
  if (body.tooLarge || body.rawBody === null) return NextResponse.json({ accepted: false, error: 'webhook body too large' }, { status: 413 });

  const configuration = await systemDb(async (db) => getSignatureWebhookConfiguration(db, { organizationId, provider }));
  const endpoint = request.headers.get('x-lpos-webhook-endpoint');
  if (!configuration || ['disabled','rejected'].includes(configuration.status) || !configuration.webhook_endpoint_identifier || endpoint !== configuration.webhook_endpoint_identifier) {
    return NextResponse.json({ accepted: false, error: 'webhook endpoint is not configured' }, { status: 401 });
  }
  const secret = resolveWebhookSecretReference(configuration.webhook_secret_ref, { organizationId, provider, endpointIdentifier: configuration.webhook_endpoint_identifier });
  if (!secret) return NextResponse.json({ accepted: false, error: 'webhook secret reference cannot be resolved server-side' }, { status: 503 });

  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => { headers[key] = value; });
  const result = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider, headers, rawBody: body.rawBody, secret }));
  const status = result.accepted ? 202 : result.duplicate ? 200 : 401;
  return NextResponse.json({ accepted: result.accepted, duplicate: result.duplicate, requiresDirectProviderReconciliation: 'requiresDirectProviderReconciliation' in result ? result.requiresDirectProviderReconciliation : false }, { status });
}
